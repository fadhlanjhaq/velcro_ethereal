<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Bahasa storefront saat order dibuat ("id" / "en"), dipakai email pembeli
     * dan item_details Midtrans. null (order lama) dianggap "id" — lihat
     * App\Support\BuyerLocale. HANYA menambah kolom, tanpa backfill.
     */
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('locale', 5)->nullable()->after('guest_name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['locale']);
        });
    }
};
