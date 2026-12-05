<?php

namespace App\Http\Controllers;

use App\Models\AcademicSemester;
use App\Models\AccountProfile;
use App\Models\ApprovalRequest;
use App\Models\AuditLog;
use App\Models\Budget;
use App\Models\College;
use App\Models\ComplianceRequirementType;
use App\Models\Event;
use App\Models\FinancialReport;
use App\Models\FinancialReportDeadline;
use App\Models\Organization;
use App\Models\OrganizationApplication;
use App\Models\OrganizationComplianceSubmission;
use App\Models\User;
use App\Support\AwaitingApprovals;
use App\Support\MonthWindow;
use App\Support\SemesterScope;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * A Department Head's view of their own college: its student organizations, read only, and the
 * college office staff. New organizations no longer start here: the head allows a student to apply
 * (ApplicantGrantController) and the application goes through OrganizationApplicationReviewController.
 * The college always comes from the head's account, never from input.
 */
class CollegeOrganizationController extends Controller
{
    private const WAITING_KINDS = ['event', 'budget', 'election', 'announcement', 'payment', 'financial_report'];

    public function index(Request $request)
    {
        $filters = $request->validate([
            'lifecycle_status' => ['nullable', 'in:pending,returned,active,archived,all'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);
        $college = $this->college($request->user());

        $page = $this->query($college)
            ->when(($filters['lifecycle_status'] ?? 'all') !== 'all', fn ($query) => $query->where('lifecycle_status', $filters['lifecycle_status']))
            ->orderBy('name')
            ->paginate($filters['per_page'] ?? 50);

        $checklists = $this->checklists($page->getCollection());
        $scoped = array_values(array_intersect($page->getCollection()->pluck('id')->all(), $request->user()->scopedOrganizationIds()));
        $roleCounts = $this->roleCounts($scoped);
        $leadership = $this->leadership($scoped);
        $page->getCollection()->transform(fn (Organization $organization) => $this->row($organization, $checklists, [
            'role_counts' => [
                'admin' => (int) ($roleCounts[$organization->id]['ADMIN'] ?? 0),
                'sbo_officer' => (int) ($roleCounts[$organization->id]['SBO_OFFICER'] ?? 0),
                'student' => (int) ($roleCounts[$organization->id]['STUDENT'] ?? 0),
            ],
            'leadership' => $leadership->get($organization->id, []),
        ]));

        return response()->json($page);
    }

    public function overview(Request $request)
    {
        $college = $this->college($request->user());
        $home = Organization::where('college_id', $college->id)->where('organization_type', 'COLLEGE')->firstOrFail();
        $head = User::query()
            ->where(fn ($query) => $query
                ->whereIn('school_id', AccountProfile::where('organization_id', $home->id)->where('role', 'DEPARTMENT_HEAD')->where('account_status', 'active')->select('user_school_id'))
                ->orWhere(fn ($primary) => $primary->where('organization_id', $home->id)->where('role', 'DEPARTMENT_HEAD')))
            ->where('account_status', 'active')
            ->orderBy('school_id')
            ->first();

        return response()->json([
            'college' => $college->only(['id', 'name', 'code', 'logo_url', 'color']),
            'head' => ['name' => $head ? trim("{$head->first_name} {$head->last_name}") : ''],
        ]);
    }

    /**
     * What the college home page shows: each organization with its problems and approved money, and this week's events.
     * Only approved budgets count as money, and the reach is the same one every other college read uses.
     */
    public function dashboard(Request $request)
    {
        $request->validate(['graphs' => ['sometimes', 'boolean']]);
        $college = $this->college($request->user());
        $ids = $this->readableOrganizationIds($request);
        $organizations = Organization::student()->whereIn('id', $ids)->withCount(['accountProfiles as administrators_count' => fn ($query) => $query->activeAdministrators()])
            ->orderBy('name')->get(['id', 'name', 'acronym', 'lifecycle_status', 'is_active']);
        $organizationIds = $organizations->pluck('id');

        $deadline = FinancialReportDeadline::orderByDesc('id')->first();
        $owing = collect();
        if ($deadline && $deadline->deadline_at->isPast()) {
            $filed = FinancialReport::whereIn('organization_id', $organizationIds)->where('deadline_id', $deadline->id)
                ->whereIn('submission_status', ['pending_department_head', 'pending_sao', 'approved'])->pluck('organization_id');
            $owing = $organizations->where('lifecycle_status', 'active')->pluck('id')->diff($filed)->flip();
        }

        $returnedReports = FinancialReport::whereIn('organization_id', $organizationIds)->where('submission_status', 'rejected')
            ->selectRaw('organization_id, count(*) as total')->groupBy('organization_id')->pluck('total', 'organization_id');
        $returnedBudgets = Budget::whereIn('organization_id', $organizationIds)->where('submission_status', 'rejected')
            ->selectRaw('organization_id, count(*) as total')->groupBy('organization_id')->pluck('total', 'organization_id');
        $approved = SemesterScope::budgets(
            Budget::whereIn('organization_id', $organizationIds)->where('submission_status', 'approved'),
            AcademicSemester::selected($request),
        );
        $allocated = (clone $approved)->selectRaw('organization_id, sum(allocated_amount) as total')->groupBy('organization_id')->pluck('total', 'organization_id');
        $spent = DB::table('transactions')->join('budgets', 'budgets.id', '=', 'transactions.budget_id')
            ->whereNull('transactions.archived_at')->whereIn('transactions.budget_id', (clone $approved)->select('budgets.id'))
            ->where('transactions.type', 'expense')
            ->selectRaw('budgets.organization_id as organization_id, sum(transactions.amount) as total')->groupBy('budgets.organization_id')->pluck('total', 'organization_id');

        $weekStart = now()->startOfWeek();
        $weekEnd = now()->endOfWeek();
        $thisWeek = Event::whereIn('organization_id', $organizationIds)->whereIn('status', ['approved', 'ongoing'])
            ->where('start_time', '<=', $weekEnd)->whereRaw('coalesce(end_time, start_time) >= ?', [$weekStart]);

        $payload = [
            'organizations' => $organizations->map(fn (Organization $organization) => [
                'id' => $organization->id,
                'name' => $organization->name,
                'acronym' => $organization->acronym,
                'lifecycle_status' => $organization->lifecycle_status,
                'is_active' => (bool) $organization->is_active,
                'report_overdue' => $owing->has($organization->id),
                'needs_administrator' => $organization->lifecycle_status === 'active' && (int) $organization->administrators_count === 0,
                'returned_items' => (int) ($returnedReports[$organization->id] ?? 0) + (int) ($returnedBudgets[$organization->id] ?? 0) + ($organization->lifecycle_status === 'returned' ? 1 : 0),
                'budget_allocated' => round((float) ($allocated[$organization->id] ?? 0), 2),
                'budget_spent' => round((float) ($spent[$organization->id] ?? 0), 2),
            ])->values(),
            'events_this_week' => [
                'total' => (clone $thisWeek)->count(),
                'next' => (clone $thisWeek)->orderBy('start_time')->limit(3)->get(['id', 'title', 'start_time', 'end_time', 'location']),
            ],
        ];

        if ($request->boolean('graphs')) {
            $payload['graphs'] = $this->graphs($request, $college, $organizationIds, $ids);
        }

        return response()->json($payload);
    }

    /**
     * The extra series the college graphs draw: approved events held each month, and what waits on this reviewer by kind.
     * The waiting count uses the approvals list's own scope, so it adds up to what that list and the applications list hold.
     */
    private function graphs(Request $request, College $college, Collection $organizationIds, array $readableIds): array
    {
        $events = Event::whereIn('organization_id', $organizationIds)->whereIn('status', ['approved', 'ongoing', 'completed'])
            ->whereBetween('start_time', [MonthWindow::start(), MonthWindow::end()])
            ->selectRaw('SUBSTR(start_time, 1, 7) as period, count(*) as events')->groupBy('period')->get()->toArray();

        $pending = ApprovalRequest::where('status', 'pending')->selectRaw('entity_type, count(*) as total')->groupBy('entity_type');
        AwaitingApprovals::forCollegeReviewer($pending, $request->user(), $readableIds);
        $byKind = $pending->pluck('total', 'entity_type');

        $waiting = [];
        foreach (self::WAITING_KINDS as $kind) {
            $waiting[$kind] = (int) ($byKind[$kind] ?? 0);
        }
        $waiting['organization_application'] = $request->filled('organization_id') ? 0
            : OrganizationApplication::where('college_id', $college->id)->where('status', 'pending_dean')->count();

        return [
            'events_by_month' => MonthWindow::fill($events, ['events'], 6, null, counts: true),
            'waiting_by_kind' => $waiting,
        ];
    }

    public function staff(Request $request)
    {
        $college = $this->college($request->user());
        $home = Organization::where('college_id', $college->id)->where('organization_type', 'COLLEGE')->firstOrFail();

        $primaryStaff = User::where('organization_id', $home->id)
            ->whereIn('role', ['DEPARTMENT_HEAD', 'ADMIN'])
            ->where('account_status', 'active')
            ->get();

        $secondaryProfiles = AccountProfile::where('organization_id', $home->id)
            ->whereIn('role', ['DEPARTMENT_HEAD', 'ADMIN'])
            ->where('account_status', 'active')
            ->with('user')
            ->get();

        $allStaff = collect();

        foreach ($primaryStaff as $user) {
            $allStaff->put($user->school_id, [
                'school_id' => $user->school_id,
                'name' => trim("{$user->first_name} {$user->last_name}"),
                'first_name' => $user->first_name,
                'last_name' => $user->last_name,
                'email' => $user->email,
                'role' => $user->role,
                'position_title' => $user->position_title ?? ($user->role === 'DEPARTMENT_HEAD' ? 'Department Head / Dean' : 'College Secretary'),
                'account_status' => $user->account_status,
                'is_lead_head' => $user->role === 'DEPARTMENT_HEAD',
            ]);
        }

        foreach ($secondaryProfiles as $profile) {
            if ($profile->user && ! $allStaff->has($profile->user->school_id)) {
                $allStaff->put($profile->user->school_id, [
                    'school_id' => $profile->user->school_id,
                    'name' => trim("{$profile->user->first_name} {$profile->user->last_name}"),
                    'first_name' => $profile->user->first_name,
                    'last_name' => $profile->user->last_name,
                    'email' => $profile->user->email,
                    'role' => $profile->role,
                    'position_title' => $profile->position_title ?? 'College Secretary',
                    'account_status' => $profile->account_status,
                    'is_lead_head' => false,
                ]);
            }
        }

        return response()->json($allStaff->values());
    }

    public function destroyStaff(Request $request, $schoolId)
    {
        $college = $this->college($request->user());
        $home = Organization::where('college_id', $college->id)->where('organization_type', 'COLLEGE')->firstOrFail();

        if ((int) $schoolId === (int) $request->user()->school_id) {
            return response()->json(['message' => 'You cannot remove yourself from the college office.'], 422);
        }

        $user = User::whereKey($schoolId)->first();
        if (! $user || ! $this->isOnStaff($user, $home)) {
            return response()->json(['message' => 'Staff member not found.'], 404);
        }

        // A Department Head leaves the college office through the SAO (system/department-heads), never through this route, for the dean and staff alike.
        if ($this->isDepartmentHead($user, $home)) {
            return response()->json(['message' => 'Only the SAO can remove a Department Head.'], 422);
        }

        DB::transaction(function () use ($request, $user, $home, $college) {
            $profile = AccountProfile::where('organization_id', $home->id)
                ->where('user_school_id', $user->school_id)
                ->first();

            if ($profile) {
                $remaining = AccountProfile::where('user_school_id', $user->school_id)->where('id', '!=', $profile->id)->exists();
                $profile->delete();
                $user->tokens()->where('account_profile_id', $profile->id)->delete();
                if (! $remaining && (int) $user->getRawOriginal('organization_id') === (int) $home->id) {
                    $user->update(['account_status' => 'disabled']);
                    $user->tokens()->delete();
                }
            } elseif ((int) $user->organization_id === (int) $home->id) {
                $user->update(['account_status' => 'disabled']);
                $user->tokens()->delete();
            }

            AuditLog::create([
                'organization_id' => $home->id,
                'user_id' => $request->user()->school_id,
                'actor_role' => $request->user()->profileRole(),
                'module' => 'users',
                'action' => 'college_staff_removed',
                'record_type' => User::class,
                'record_id' => $user->school_id,
                'description' => "Removed {$user->first_name} {$user->last_name} from {$college->name} office staff.",
                'ip_address' => $request->ip(),
                'created_at' => now(),
            ]);
        });

        return response()->json(['message' => 'Staff member removed successfully.']);
    }

    /** Only an active home-org ADMIN or DEPARTMENT_HEAD profile, or a primary account with one of those roles, is staff; a student of the college is not. */
    private function isOnStaff(User $user, Organization $home): bool
    {
        $roles = ['ADMIN', 'DEPARTMENT_HEAD'];

        return $user->accountProfiles()->where('organization_id', $home->id)->where('account_status', 'active')->whereIn('role', $roles)->exists()
            || ((int) $user->getRawOriginal('organization_id') === (int) $home->id && $user->getRawOriginal('account_status') === 'active' && in_array($user->getRawOriginal('role'), $roles, true));
    }

    private function isDepartmentHead(User $user, Organization $home): bool
    {
        return $user->accountProfiles()->where('organization_id', $home->id)->where('role', 'DEPARTMENT_HEAD')->exists()
            || ((int) $user->getRawOriginal('organization_id') === (int) $home->id && $user->getRawOriginal('role') === 'DEPARTMENT_HEAD');
    }

    private function college(User $user): College
    {
        $home = Organization::whereKey($user->organization_id)->first(['id', 'organization_type', 'college_id']);
        $college = $home && $home->organization_type === 'COLLEGE' && $home->college_id ? College::find($home->college_id) : null;
        abort_if(! $college, 403, 'Your account is not assigned to a college.');

        return $college;
    }

    private function query(College $college)
    {
        return Organization::student()->where('college_id', $college->id)->withCount([
            'accountProfiles as members_count' => fn ($query) => $query->where('account_status', 'active'),
            'accountProfiles as administrators_count' => fn ($query) => $query->activeAdministrators(),
        ]);
    }

    private function roleCounts(array $organizationIds): Collection
    {
        if ($organizationIds === []) {
            return collect();
        }

        return AccountProfile::query()
            ->join('users', 'users.school_id', '=', 'account_profiles.user_school_id')
            ->whereIn('account_profiles.organization_id', $organizationIds)
            ->where('account_profiles.account_status', 'active')
            ->where('users.account_status', 'active')
            ->whereIn('account_profiles.role', ['ADMIN', 'SBO_OFFICER', 'STUDENT'])
            ->selectRaw('account_profiles.organization_id, account_profiles.role, count(*) as total')
            ->groupBy('account_profiles.organization_id', 'account_profiles.role')
            ->get()
            ->groupBy('organization_id')
            ->map(fn (Collection $rows) => $rows->pluck('total', 'role'));
    }

    private function leadership(array $organizationIds): Collection
    {
        if ($organizationIds === []) {
            return collect();
        }

        return AccountProfile::query()
            ->join('users', 'users.school_id', '=', 'account_profiles.user_school_id')
            ->whereIn('account_profiles.organization_id', $organizationIds)
            ->where('account_profiles.account_status', 'active')
            ->whereIn('account_profiles.role', ['ADMIN', 'SBO_OFFICER'])
            ->orderBy('account_profiles.role')
            ->orderBy('users.last_name')
            ->orderBy('users.first_name')
            ->get(['account_profiles.organization_id', 'account_profiles.role', 'account_profiles.position_title', 'users.first_name', 'users.last_name'])
            ->groupBy('organization_id')
            ->map(fn (Collection $rows) => $rows->map(fn ($row) => [
                'name' => trim("{$row->first_name} {$row->last_name}"),
                'role' => $row->role,
                'position_title' => $row->position_title,
            ])->values()->all());
    }

    private function row(Organization $organization, Collection $checklists, array $extra = []): array
    {
        return [
            ...$organization->only(['id', 'name', 'acronym', 'slug', 'description', 'color', 'logo_url', 'college', 'college_id', 'lifecycle_status', 'is_active', 'review_remarks', 'submitted_at', 'reviewed_at', 'archived_at']),
            'admin_payload' => $organization->admin_payload,
            'members_count' => $organization->members_count,
            'administrators_count' => $organization->administrators_count,
            'registration_requirements' => $checklists->get($organization->id),
            ...$extra,
        ];
    }

    /**
     * One checklist per organization id. A pending or returned organization lists every requirement it was asked for,
     * with the file it submitted or null. An active or archived one lists the registration files it was approved with.
     */
    private function checklists(Collection $organizations): Collection
    {
        if ($organizations->isEmpty()) {
            return collect();
        }
        $open = $organizations->whereIn('lifecycle_status', ['pending', 'returned'])->pluck('id');
        $submissions = OrganizationComplianceSubmission::whereIn('organization_id', $organizations->pluck('id'))
            ->where(fn ($query) => $query->whereIn('organization_id', $open)->orWhere('is_registration_document', true))
            ->get()->groupBy('organization_id');
        [, $current] = $this->registrationRequirements();
        $types = ComplianceRequirementType::whereIn('id', $current->pluck('id')->merge($submissions->flatten(1)->pluck('requirement_type_id')))->orderBy('id')->get();

        return $organizations->pluck('id')->mapWithKeys(function ($organizationId) use ($submissions, $types, $open) {
            $byType = ($submissions->get($organizationId) ?? collect())->keyBy('requirement_type_id');
            $listed = $open->contains($organizationId) ? $types : $types->filter(fn (ComplianceRequirementType $type) => $byType->has($type->id));

            return [$organizationId => $listed->map(function (ComplianceRequirementType $type) use ($byType) {
                $sub = $byType->get($type->id);
                $row = [
                    'requirement_type_id' => $type->id,
                    'requirement_name' => $type->name,
                    'allowed_extensions' => $type->acceptedExtensions(),
                    'template_original_name' => $type->template_original_name,
                    'template_url' => $type->template_url,
                    'file_name' => $sub?->file_original_name,
                    'status' => $sub?->status ?? 'not_submitted',
                    'submission_id' => $sub?->id,
                ];
                if ($sub?->remarks) {
                    $row['remarks'] = $sub->remarks;
                }

                return $row;
            })->values()];
        });
    }

    /** The registration set is every active requirement attached to the current semester. */
    private function registrationRequirements(): array
    {
        $semester = AcademicSemester::active();
        $types = $semester
            ? ComplianceRequirementType::where('academic_semester_id', $semester->id)->where('is_active', true)->where('category', 'organization')->orderBy('id')->get()
            : collect();

        return [$semester, $types];
    }
}
