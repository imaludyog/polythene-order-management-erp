<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        //Schema::create('materials', function (Blueprint $table) {
        //    $table->id();
         //   $table->timestamps();

        Schema::create('materials', function (Blueprint $table) {
        $table->id();
        $table->string('name');
        $table->string('code')->unique();
        $table->string('unit')->nullable();       // kg, m, pcs…
        $table->decimal('opening_stock', 12, 2)->default(0);
        $table->text('remarks')->nullable();
        $table->timestamps();
    });
         
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('materials');
    }
};
