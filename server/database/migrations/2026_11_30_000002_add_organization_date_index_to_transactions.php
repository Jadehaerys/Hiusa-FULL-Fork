<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Every ledger total reads one organization's live entries inside a semester's dates and sums type and amount.
     * Without the date in the index the read walks every entry the organization ever recorded; with type and amount
     * in it the sum never touches the table rows.
     */
    public function up(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->index(['organization_id', 'archived_at', 'transaction_date', 'type', 'amount'], 'transactions_ledger_read_index');
        });
    }

    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropIndex('transactions_ledger_read_index');
        });
    }
};
