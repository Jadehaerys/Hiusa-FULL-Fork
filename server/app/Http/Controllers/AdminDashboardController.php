<?php

namespace App\Http\Controllers;

use App\Models\AcademicSemester;
use App\Models\Budget;
use App\Models\Order;
use App\Models\Transaction;
use App\Services\Finance\BudgetAllocationPreview;
use App\Services\Records\TermDigest;
use App\Support\LedgerScope;
use App\Support\MonthWindow;
use App\Support\SemesterScope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    private const LIST_LIMIT = 5;

    private const CATEGORY_LIMIT = 5;

    // Matches the briefing's "due soon" window, so the home and the briefing name the same tasks.
    private const DUE_SOON_DAYS = 3;

    /** What the organization head opens the home for: the money, what waits on someone, and what is coming up. */
    public function index(Request $request)
    {
        $request->validate(['graphs' => ['sometimes', 'boolean']]);
        $organizationId = (int) $request->user()->organization_id;
        $tasks = TermDigest::taskCounts($organizationId);

        return response()->json([
            'organization_name' => $request->user()->organization?->name,
            'balance' => $this->balance($request, $organizationId),
            'budget' => $this->approvedBudget($request, $organizationId),
            'forecast' => $this->safeToSpend($request, $organizationId),
            'payments_to_verify' => $this->paymentsToVerify($organizationId, awaitingAdmin: true),
            'tasks' => ['open' => $tasks['open'] + $tasks['overdue'], 'overdue' => $tasks['overdue']],
            'events' => $this->upcomingEvents($organizationId),
            ...($request->boolean('graphs') ? ['graphs' => ['finance' => $this->financeGraphs($request, $organizationId)]] : []),
        ]);
    }

    /**
     * An officer's own work. A block the officer's position or ticked areas do not reach comes back null, so the
     * page never shows (and this never reveals) a number the officer could not open the page for.
     */
    public function officer(Request $request)
    {
        $request->validate(['graphs' => ['sometimes', 'boolean']]);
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
            ...($request->boolean('graphs') ? ['graphs' => [
                'tasks' => $allows('tasks') ? $this->taskGraphs($organizationId, $user->id) : null,
                'events' => $allows('events') ? $this->eventGraphs($organizationId, $user->school_id) : null,
                'finance' => $user->canHandleFinance() && $allows('finance') ? $this->financeGraphs($request, $organizationId) : null,
            ]] : []),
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
        $approved = $this->approvedBudgetQuery($request, $organizationId);
        $totals = (clone $approved)->selectRaw('COALESCE(SUM(allocated_amount), 0) as allocated, COALESCE(SUM(remaining_amount), 0) as remaining')->first();
        $spent = TermDigest::expenseByBudget((clone $approved)->select('id'))->sum();

        return ['allocated' => round((float) $totals->allocated, 2), 'spent' => round((float) $spent, 2), 'remaining' => round((float) $totals->remaining, 2)];
    }

    /** The one query the budget tile and the budget graph both read, so the total and the list can never disagree. */
    private function approvedBudgetQuery(Request $request, int $organizationId): Builder
    {
        return SemesterScope::budgets(
            Budget::query()->where('organization_id', $organizationId)->where('submission_status', 'approved'),
            AcademicSemester::selected($request),
        );
    }

    /**
     * The money charts: six months of income and expense, where income comes from, and the biggest approved budgets with
     * what each has spent. The window crosses semesters on purpose; the budgets follow the selected semester as the tile does.
     *
     * @return array{by_month: list<array<string, mixed>>, income_by_category: list<array{category: string, total: float}>, budgets: list<array<string, mixed>>}
     */
    private function financeGraphs(Request $request, int $organizationId): array
    {
        $window = [MonthWindow::start(), MonthWindow::end()];
        $ledger = fn () => Transaction::query()->where('organization_id', $organizationId)->whereBetween('transaction_date', $window);

        $byMonth = $ledger()->selectRaw("SUBSTR(transaction_date, 1, 7) as period, SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income, SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense")
            ->groupBy('period')->toBase()->get();

        $categories = $ledger()->where('type', 'income')->selectRaw('category, SUM(amount) as total')->groupBy('category')
            ->orderByDesc('total')->orderBy('category')->get()
            ->map(fn ($row) => ['category' => (string) $row->category, 'total' => round((float) $row->total, 2)]);
        $incomeByCategory = $categories->take(self::CATEGORY_LIMIT)->values();
        $rest = round((float) $categories->slice(self::CATEGORY_LIMIT)->sum('total'), 2);
        if ($rest > 0) {
            $other = $incomeByCategory->search(fn ($entry) => $entry['category'] === 'Other');
            $other === false
                ? $incomeByCategory->push(['category' => 'Other', 'total' => $rest])
                : $incomeByCategory->put($other, ['category' => 'Other', 'total' => round($incomeByCategory[$other]['total'] + $rest, 2)]);
        }

        $budgets = $this->approvedBudgetQuery($request, $organizationId)->orderByDesc('allocated_amount')->orderBy('id')->limit(self::LIST_LIMIT)->get(['id', 'title', 'allocated_amount']);
        $spent = TermDigest::expenseByBudget($budgets->pluck('id')->all());

        return [
            'by_month' => MonthWindow::fill($byMonth, ['income', 'expense']),
            'income_by_category' => $incomeByCategory->all(),
            'budgets' => $budgets->map(fn ($budget) => ['id' => $budget->id, 'title' => $budget->title, 'allocated' => round((float) $budget->allocated_amount, 2), 'spent' => round((float) ($spent[$budget->id] ?? 0), 2)])->all(),
        ];
    }

    /** @return array{by_status: array<string, int>, completed_by_month: list<array<string, mixed>>} */
    private function taskGraphs(int $organizationId, int $assignedTo): array
    {
        $own = fn () => DB::table('tasks')->where('organization_id', $organizationId)->where('assigned_to', $assignedTo);
        $counts = $own()->select('status')->selectRaw('COUNT(*) as total')->groupBy('status')->pluck('total', 'status');
        $completed = $own()->where('status', 'completed')->whereBetween('completed_at', [MonthWindow::start(), MonthWindow::end()])
            ->selectRaw('SUBSTR(completed_at, 1, 7) as period, COUNT(*) as completed')->groupBy('period')->get();

        return [
            'by_status' => ['pending' => (int) ($counts['pending'] ?? 0), 'in_progress' => (int) ($counts['in_progress'] ?? 0), 'completed' => (int) ($counts['completed'] ?? 0), 'overdue' => (int) ($counts['overdue'] ?? 0)],
            'completed_by_month' => MonthWindow::fill($completed, ['completed'], counts: true),
        ];
    }

    /** @return array{by_month: list<array<string, mixed>>} */
    private function eventGraphs(int $organizationId, int $handledBy): array
    {
        $events = $this->handledBy(DB::table('events')->where('organization_id', $organizationId), $handledBy)
            ->whereIn('status', ['approved', 'ongoing', 'completed'])->whereBetween('start_time', [MonthWindow::start(), MonthWindow::end()])
            ->selectRaw('SUBSTR(start_time, 1, 7) as period, COUNT(*) as events')->groupBy('period')->get();

        return ['by_month' => MonthWindow::fill($events, ['events'], counts: true)];
    }

    /** An officer handles an event when named on its personnel or holding an unfinished task for it. */
    private function handledBy(QueryBuilder $query, int $schoolId): QueryBuilder
    {
        return $query->where(fn ($handled) => $handled
            ->whereIn('id', DB::table('event_personnel')->where('user_school_id', $schoolId)->select('event_id'))
            ->orWhereIn('id', DB::table('tasks')->where('assigned_to', $schoolId)->whereNotNull('event_id')->where('status', '!=', 'completed')->select('event_id')));
    }

    /**
     * The same forecast, risk and safe limit the Propose Budget allocation panel shows: the preview subtracts what approved
     * budgets still hold and what is pending approval from the ledger, so the raw forecast limit would contradict it.
     */
    private function safeToSpend(Request $request, int $organizationId): ?array
    {
        $preview = BudgetAllocationPreview::for($request, $organizationId, 0);

        return $preview['forecast_status'] === 'missing' ? null : [
            'period' => $preview['forecast_period'],
            'risk' => $preview['forecast_risk'],
            'safe_spending_limit' => $preview['safe_spending_limit'],
        ];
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

        if ($handledBy !== null) {
            $this->handledBy($query, $handledBy);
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
