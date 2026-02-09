<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('materials', function (Blueprint $table) {
            // add current_qty if it doesn't exist
            if (!Schema::hasColumn('materials', 'current_qty')) {
                $table->decimal('current_qty', 12, 2)->default(0)->after('opening_stock');
            }

            // optional: add min_qty for low-stock alerts
            if (!Schema::hasColumn('materials', 'min_qty')) {
                $table->decimal('min_qty', 12, 2)->nullable()->after('current_qty');
            }
        });
    }

    public function down(): void
    {
        Schema::table('materials', function (Blueprint $table) {
            if (Schema::hasColumn('materials', 'min_qty')) {
                $table->dropColumn('min_qty');
            }
            if (Schema::hasColumn('materials', 'current_qty')) {
                $table->dropColumn('current_qty');
            }
        });
    }
};
