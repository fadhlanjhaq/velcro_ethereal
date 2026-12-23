<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Versi Inggris opsional untuk teks site content. Kosong = storefront
     * memakai `value` (Indonesia). HANYA menambah kolom, tanpa backfill.
     *
     * site_content_items tidak perlu kolom baru: versi Inggrisnya disimpan di
     * dalam JSON `data` (title_en, body_en, label_en).
     */
    public function up(): void
    {
        Schema::table('site_contents', function (Blueprint $table) {
            $table->text('value_en')->nullable()->after('value');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('site_contents', function (Blueprint $table) {
            $table->dropColumn(['value_en']);
        });
    }
};
