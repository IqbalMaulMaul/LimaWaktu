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
        Schema::table('transactions', function (Blueprint $table) {
            // Menambahkan kolom payment_proof dengan tipe longText 
            // (longText dibutuhkan karena string Base64 gambar sangat panjang)
            $table->longText('payment_proof')->nullable()->after('change');
            
            // Opsional: Pastikan kolom ini juga ada karena dipakai di Frontend
            // $table->string('customer_name')->nullable()->after('user_id');
            // $table->string('payment_method')->default('CASH')->after('customer_name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropColumn('payment_proof');
        });
    }
};
