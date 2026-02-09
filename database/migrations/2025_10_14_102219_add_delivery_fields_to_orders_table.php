<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('contact_number')->nullable()->after('customer_id');
            $table->text('delivery_address')->nullable()->after('contact_number');
            $table->string('city')->nullable()->after('delivery_address');
            $table->string('state')->nullable()->after('city');
            $table->string('postal_code')->nullable()->after('state');
            $table->string('contact_name')->nullable()->after('postal_code'); // Added from your request
            $table->text('delivery_notes')->nullable()->after('contact_name'); // Added from your request
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn([
                'contact_number', 
                'delivery_address', 
                'city', 
                'state', 
                'postal_code',
                'contact_name',
                'delivery_notes'
            ]);
        });
    }
};