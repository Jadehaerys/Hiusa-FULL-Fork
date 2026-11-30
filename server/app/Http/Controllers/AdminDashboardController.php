<?php

namespace App\Http\Controllers;

use App\Models\AcademicSemester;
use App\Models\Budget;
use App\Models\FinancialForecast;
use App\Models\Order;
use App\Services\Records\TermDigest;
use App\Support\LedgerScope;
use App\Support\SemesterScope;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    private const LIST_LIMIT = 5;

    // Matches the briefing's "due soon" window, so the home and the briefing name the same tasks.
    private const DUE_SOON_DAYS = 3;

    /** What the organization head opens the home for: the money, what waits on someone, and what is coming up. */
    public function index(Request $request)
    {
        $organizationId = (int) $request->user()->organization_id;
        $tasks = TermDigest::taskCounts($organizationId);

        return response()->json([
            'organization_name' => $request->user()->organization?->name,
            'balance' => $this->balance($request, $organizationId),
            'budget' => $this->approvedBudget($request, $organizationId),
            'forecast' => $this->nextMonthForecast($organizationId),
            'payments_to_verify' => $this->paymentsToVerify($organizationId, awaitingAdmin: true),
            'tasks' => ['open' => $tasks['open'] + $tasks['overdue'], 'overdue' => $tasks['overdue']],
            'events' => $this->upcomingEvents($organizationId),
        ]);
    }

    /**
     * An officer's own work. A block the officer's position or ticked areas do not reach comes back null, so the
     * page never shows (and this never reveals) a number the officer could not open the page for.
     */
    public function officer(Request $request)
    {
        $user = $request->user();
        $profile = $user->activeProfile();
        $allows = fn (string $module) => $profile === null || $profile->allowsModule($module);
        $organizationId = (int) $user->organization_id;

        return response()->json([
            'tasks' => $allows('tasks') ? $this->officerTasks($organizationId, $user->id) : null,
            'events' => $allows('events') ? $this->upcomingEvents($organizationId, $user->school_id) : null,
            'finance' => $user->canHandleFinance() ? [
                'balance' => $allows('finance') ? $this->balance($request, $organizationId) : null,
                'payments_to_verify' => $allows('merchandise') ? $this->paymentsToVerify($organizationId, awaitingAdmin: false) : null,
            ] : null,
        ]);
    }

    /** The ledger's net balance for the semester picked in the top bar, read through the same scope the Ledger screen uses. */
    private function balance(Request $request, int $organizationId): float
    {
        return round(LedgerScope::totals(LedgerScope::query($request, [$organizationId]))['net_balance'], 2);
    }

    /** Only approved budgets of the selected semester are money the organization can use, as on the Budgets page; spending is summed per budget so income never hides it. */
    private function approvedBudget(Request $request, int $organizationId): array
    {
        $approved = SemesterScope::budgets(
            Budget::query()->where('organization_id', $organizationId)->where('submission_status', 'approved'),
            AcademicSemester::selected($request),
        );
        $totals = (clone $approved)->selectRaw('COALESCE(SUM(allocated_amount), 0) as allocated, COALESCE(SUM(remaining_amount), 0) as remaining')->first();
        $spent = TermDigest::expenseByBudget((clone $approved)->select('id'))->sum();

        return ['allocated' => round((float) $totals->allocated, 2), 'spent' => round((float) $spent, 2), 'remaining' => round((float) $totals->remaining, 2)];
    }

    /** Only a generated forecast for next month counts; a manual row or another period never stands in for it. */
    private function nextMonthForecast(int $organizationId): ?array
    {
        $period = now('Asia/Manila')->startOfMonth()->addMonth()->format('Y-m');
        $forecast = FinancialForecast::where('organization_id', $organizationId)->where('forecast_period', $period)
            ->orderByDesc('updated_at')->orderByDesc('id')->get()
            ->first(fn (FinancialForecast $row) => in_array($row->model_details['engine'] ?? null, ['python-fastapi', 'php-fallback'], true));

        return $forecast ? [
            'period' => $period,
            'risk' => $forecast->model_details['risk'] ?? null,
            'safe_spending_limit' => (float) $forecast->safe_spending_limit,
        ] : null;
    }

    /**
     * Orders whose payment waits on a person. The officer's step is the proof (or cash) to review; the Admin's also
     * holds what an officer already passed up, which sits under a pending payment approval until the Admin decides it.
     */
    private function paymentsToVerify(int $organizationId, bool $awaitingAdmin): int
    {
        return Order::where('organization_id', $organizationId)->where('status', 'pending')
            ->where(function ($query) use ($awaitingAdmin) {
                $query->where(fn ($officer) => $officer->where('officer_review_status', 'pending')
                    ->where(fn ($ready) => $ready->whereNotNull('payment_proof_url')->orWhereNull('payment_method')->orWhere('payment_method', '!=', 'gcash')));
                if ($awaitingAdmin) {
                    $query->orWhere('officer_review_status', 'approved');
                }
            })->count();
    }

    /** @return array{total: int, items: list<array<string, mixed>>} */
    private function upcomingEvents(int $organizationId, ?int $handledBy = null): array
    {
        $query = DB::table('events')->where('organization_id', $organizationId)
            ->whereIn('status', ['approved', 'ongoing'])->where('end_time', '>=', now());

        // An officer handles an event when named on its personnel or holding an unfinished task for it.
        if ($handledBy !== null) {
            $query->where(fn ($handled) => $handled
                ->whereIn('id', DB::table('event_personnel')->where('user_school_id', $handledBy)->select('event_id'))
                ->orWhereIn('id', DB::table('tasks')->where('assigned_to', $handledBy)->whereNotNull('event_id')->where('status', '!=', 'completed')->select('event_id')));
        }

        return [
            'total' => (clone $query)->count(),
            'items' => $query->orderBy('start_time')->orderBy('id')->limit(self::LIST_LIMIT)->get(['id', 'title', 'start_time', 'location'])
                ->map(fn ($row) => ['id' => $row->id, 'title' => $row->title, 'starts_at' => Carbon::parse($row->start_time)->toIso8601String(), 'location' => $row->location])->all(),
        ];
    }

    /** @return array{open: int, overdue: int, due_soon: list<array{id: int, title: string, deadline: string, overdue: bool}>} */
    private function officerTasks(int $organizationId, int $assignedTo): array
    {
        $counts = TermDigest::taskCounts($organizationId, $assignedTo);
        $urgent = DB::table('tasks')->where('organization_id', $organizationId)->where('assigned_to', $assignedTo)
            ->where('status', '!=', 'completed')->whereNotNull('deadline')->where('deadline', '<=', now()->addDays(self::DUE_SOON_DAYS))
            ->orderBy('deadline')->orderBy('id');

        return [
            'open' => $counts['open'] + $counts['overdue'],
            'overdue' => $counts['overdue'],
            'due_soon' => $urgent->limit(self::LIST_LIMIT)->get(['id', 'title', 'status', 'deadline'])
                ->map(fn ($row) => ['id' => $row->id, 'title' => $row->title, 'deadline' => Carbon::parse($row->deadline)->toIso8601String(), 'overdue' => $row->status === 'overdue' || Carbon::parse($row->deadline)->isPast()])->all(),
        ];
    }
}
