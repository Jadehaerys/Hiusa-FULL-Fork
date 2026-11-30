<?php

namespace App\Console\Commands;

use App\Models\Budget;
use App\Models\FinancialReport;
use App\Models\Transaction;
use App\Services\FinancialReportStatement;
use Illuminate\Console\Command;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Proves the ledger and the records that feed it agree. It reads only: nothing is written or repaired,
 * and it runs against whichever connection is configured, so it can be pointed at a restored backup.
 * Each check lists the ids it failed, and any failure makes the exit code 1.
 */
class ReconcileLedger extends Command
{
    protected $signature = 'ledger:reconcile
        {--organization=* : Check only these organization ids}
        {--json= : Also write the result to this file as JSON}';

    protected $description = 'Check that every approved payment, receipt, report and budget agrees with the ledger; exits 1 when any check fails';

    /** @var array<int, array{key: string, label: string, pass: int, fail: int, not_stored: bool, failures: list<array{id: int, reason: string}>}> */
    private array $results = [];

    /** @var list<int> */
    private array $organizationIds = [];

    public function handle(): int
    {
        $this->results = [];
        $this->organizationIds = array_values(array_filter(array_map('intval', (array) $this->option('organization'))));

        $this->checkOrderReceipts();
        $this->checkDuplicateReceiptReferences();
        $this->checkInvoicePaymentEntries();
        $this->checkReportTotals();
        $this->checkBudgetRemaining();

        $pass = array_sum(array_column($this->results, 'pass'));
        $fail = array_sum(array_column($this->results, 'fail'));

        foreach ($this->results as $result) {
            $status = $result['not_stored'] ? 'NOT STORED' : ($result['fail'] > 0 ? 'FAIL' : 'PASS');
            $this->line(sprintf('%-10s %s: %d passed, %d failed', $status, $result['label'], $result['pass'], $result['fail']));
            foreach ($result['failures'] as $failure) {
                $this->line('           #'.$failure['id'].' '.$failure['reason']);
            }
        }

        $this->line("Pooled: {$pass} passed, {$fail} failed across ".count($this->results).' checks.');

        if ($path = $this->option('json')) {
            file_put_contents($path, json_encode(['pass' => $pass, 'fail' => $fail, 'checks' => $this->results], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
        }

        return $fail > 0 ? self::FAILURE : self::SUCCESS;
    }

    /** @param  list<array{id: int, reason: string}>  $failures */
    private function record(string $key, string $label, int $pass, array $failures, bool $notStored = false): void
    {
        $this->results[] = ['key' => $key, 'label' => $label, 'pass' => $pass, 'fail' => count($failures), 'not_stored' => $notStored, 'failures' => $failures];
    }

    private function cents(mixed $amount): string
    {
        return number_format((float) $amount, 2, '.', '');
    }

    private function scoped($query, string $column = 'organization_id')
    {
        return $query->when($this->organizationIds !== [], fn ($scoped) => $scoped->whereIn($column, $this->organizationIds));
    }

    /** An approved order is one ledger entry for its full price: its own receipt, or the invoice payment that settled it. */
    private function checkOrderReceipts(): void
    {
        $pass = 0;
        $failures = [];

        $this->scoped(DB::table('orders')->whereIn('status', ['paid', 'claimed']))
            ->orderBy('id')
            ->chunkById(500, function ($orders) use (&$pass, &$failures) {
                $receipts = $this->merchandiseEntriesFor($orders);
                $invoiceEntries = DB::table('invoice_payments')
                    ->join('invoices', 'invoices.id', '=', 'invoice_payments.invoice_id')
                    ->whereIn('invoices.order_id', $orders->pluck('id'))
                    ->where('invoice_payments.status', 'approved')
                    ->whereNotNull('invoice_payments.ledger_transaction_id')
                    ->get(['invoices.order_id', 'invoices.amount_due', 'invoice_payments.ledger_transaction_id']);
                $invoicePaid = $invoiceEntries->groupBy('order_id');
                $linked = DB::table('transactions')->whereIn('id', $orders->pluck('transaction_id')->filter())->get()->keyBy('id');

                foreach ($orders as $order) {
                    $reason = $this->orderRefusal($order, $receipts[$order->organization_id.'|'.$order->id] ?? [], $invoicePaid->get($order->id), $linked->get($order->transaction_id));
                    if ($reason === null) {
                        $pass++;
                    } else {
                        $failures[] = ['id' => (int) $order->id, 'reason' => $reason];
                    }
                }
            });

        $this->record('order_receipts', 'Approved orders link to one ledger entry for the full price', $pass, $failures);
    }

    /** @param  Collection<int, \stdClass>|null  $invoiceEntries */
    private function orderRefusal(object $order, array $receiptIds, $invoiceEntries, ?object $entry): ?string
    {
        if (! $order->transaction_id || ! $entry) {
            return 'has no ledger entry linked';
        }
        if ($entry->archived_at !== null) {
            return "links archived ledger entry #{$entry->id}";
        }

        $settledByInvoice = $invoiceEntries?->contains('ledger_transaction_id', $order->transaction_id) ?? false;

        if ($settledByInvoice) {
            if ($receiptIds !== []) {
                return 'is paid through an invoice and also has its own receipt entry #'.implode(', #', $receiptIds);
            }
            $paid = DB::table('transactions')->whereIn('id', $invoiceEntries->pluck('ledger_transaction_id'))->sum('amount');
            if ($this->cents($paid) !== $this->cents($invoiceEntries->first()->amount_due)) {
                return 'invoice payments of '.$this->cents($paid).' do not equal the invoice amount of '.$this->cents($invoiceEntries->first()->amount_due);
            }

            return null;
        }

        $others = array_values(array_diff($receiptIds, [(int) $order->transaction_id]));
        if ($others !== []) {
            return 'has more than one ledger entry: #'.implode(', #', array_merge([(int) $order->transaction_id], $others));
        }
        if ($entry->type !== 'income' || $this->cents($entry->amount) !== $this->cents($order->total_price)) {
            return "ledger entry #{$entry->id} is {$entry->type} of ".$this->cents($entry->amount).' but the order total is '.$this->cents($order->total_price);
        }

        return null;
    }

    /**
     * The ledger entries written for each order by its own receipt, found by reference or by description,
     * archived ones included, keyed by "organization|order".
     *
     * @return array<string, list<int>>
     */
    private function merchandiseEntriesFor($orders): array
    {
        $found = [];
        $references = $orders->map(fn ($order) => 'MERCH-ORD-'.$order->id)->all();
        $descriptions = $orders->map(fn ($order) => 'Merchandise order ORD-'.$order->id)->all();

        $rows = DB::table('transactions')
            ->whereIn('organization_id', $orders->pluck('organization_id')->unique())
            ->where(fn ($query) => $query->whereIn('receipt_reference', $references)
                ->orWhere(fn ($described) => $described->where('category', 'Merchandise')->whereIn('description', $descriptions)))
            ->get(['id', 'organization_id', 'receipt_reference', 'description']);

        foreach ($rows as $row) {
            if (preg_match('/^MERCH-ORD-(\d+)$/', (string) $row->receipt_reference, $match) || preg_match('/^Merchandise order ORD-(\d+)$/', (string) $row->description, $match)) {
                $found[$row->organization_id.'|'.$match[1]][] = (int) $row->id;
            }
        }

        return $found;
    }

    private function checkDuplicateReceiptReferences(): void
    {
        $groups = $this->scoped(DB::table('transactions')->whereNotNull('receipt_reference'))
            ->groupBy('organization_id', 'receipt_reference')
            ->havingRaw('COUNT(*) > 1')
            ->get(['organization_id', 'receipt_reference']);

        $failures = [];
        foreach ($groups as $group) {
            $ids = DB::table('transactions')->where('organization_id', $group->organization_id)->where('receipt_reference', $group->receipt_reference)->orderBy('id')->pluck('id');
            foreach ($ids as $id) {
                $failures[] = ['id' => (int) $id, 'reason' => "shares receipt reference {$group->receipt_reference} with another entry"];
            }
        }

        $distinct = DB::query()->fromSub(
            $this->scoped(DB::table('transactions')->whereNotNull('receipt_reference'))->select('organization_id', 'receipt_reference')->groupBy('organization_id', 'receipt_reference'),
            'pairs'
        )->count();

        $this->record('duplicate_receipts', 'No two ledger entries share a receipt reference', max(0, $distinct - $groups->count()), $failures);
    }

    private function checkInvoicePaymentEntries(): void
    {
        $shared = DB::table('invoice_payments')->whereNotNull('ledger_transaction_id')
            ->groupBy('ledger_transaction_id')->havingRaw('COUNT(*) > 1')->pluck('ledger_transaction_id')->all();
        $pass = 0;
        $failures = [];

        $query = DB::table('invoice_payments')
            ->join('invoices', 'invoices.id', '=', 'invoice_payments.invoice_id')
            ->where('invoice_payments.status', 'approved');

        $this->scoped($query, 'invoices.organization_id')
            ->orderBy('invoice_payments.id')
            ->select('invoice_payments.id', 'invoice_payments.ledger_transaction_id')
            ->chunkById(500, function ($payments) use (&$pass, &$failures, $shared) {
                $present = DB::table('transactions')->whereIn('id', $payments->pluck('ledger_transaction_id')->filter())->pluck('id')->flip();

                foreach ($payments as $payment) {
                    $reason = match (true) {
                        $payment->ledger_transaction_id === null => 'is approved but has no ledger entry',
                        ! $present->has($payment->ledger_transaction_id) => "points at missing ledger entry #{$payment->ledger_transaction_id}",
                        in_array($payment->ledger_transaction_id, $shared) => "shares ledger entry #{$payment->ledger_transaction_id} with another payment",
                        default => null,
                    };
                    if ($reason === null) {
                        $pass++;
                    } else {
                        $failures[] = ['id' => (int) $payment->id, 'reason' => $reason];
                    }
                }
            }, 'invoice_payments.id', 'id');

        $this->record('invoice_payments', 'Approved invoice payments each own one existing ledger entry', $pass, $failures);
    }

    /** A report keeps the entries it listed; those entries must still add up to what the ledger holds for its period. */
    private function checkReportTotals(): void
    {
        $pass = 0;
        $failures = [];
        $stored = 0;

        $this->scoped(FinancialReport::query()->whereIn('submission_status', ['pending_department_head', 'pending_sao', 'approved']))
            ->orderBy('id')
            ->each(function (FinancialReport $report) use (&$pass, &$failures, &$stored) {
                if ($report->transactions_snapshot === null) {
                    return;
                }
                $stored++;

                $saved = FinancialReportStatement::from($report->transactions_snapshot)['totals'];
                $live = Transaction::where('organization_id', $report->organization_id)
                    ->when($report->event_id, fn ($query) => $query->where('event_id', $report->event_id))
                    ->when(! $report->event_id, fn ($query) => $query
                        ->whereDate('transaction_date', '>=', $report->period_start)
                        ->whereDate('transaction_date', '<=', $report->period_end))
                    ->get();
                $kinds = Transaction::cashAdvanceKinds($live->pluck('id'));
                $live->each(fn (Transaction $entry) => $entry->setAttribute('cash_advance', $kinds[$entry->id] ?? null));
                $recomputed = FinancialReportStatement::from($live)['totals'];

                if ($this->cents($saved['income']) === $this->cents($recomputed['income']) && $this->cents($saved['expense']) === $this->cents($recomputed['expense'])) {
                    $pass++;

                    return;
                }
                $failures[] = ['id' => (int) $report->id, 'reason' => "stores income {$this->cents($saved['income'])} and expense {$this->cents($saved['expense'])} but the ledger now adds to income {$this->cents($recomputed['income'])} and expense {$this->cents($recomputed['expense'])}"];
            });

        $this->record('report_totals', 'Submitted and approved reports match the ledger for their period', $pass, $failures, $stored === 0);
    }

    private function checkBudgetRemaining(): void
    {
        $pass = 0;
        $failures = [];

        $this->scoped(Budget::query()->where('submission_status', 'approved'))
            ->orderBy('id')
            ->each(function (Budget $budget) use (&$pass, &$failures) {
                $recomputed = $budget->recomputedRemaining();

                if ($this->cents($budget->remaining_amount) === $this->cents($recomputed)) {
                    $pass++;

                    return;
                }
                $failures[] = ['id' => (int) $budget->id, 'reason' => "stores remaining {$this->cents($budget->remaining_amount)} but the ledger gives {$this->cents($recomputed)}"];
            });

        $this->record('budget_remaining', 'Approved budgets store the remaining amount the ledger gives', $pass, $failures);
    }
}
