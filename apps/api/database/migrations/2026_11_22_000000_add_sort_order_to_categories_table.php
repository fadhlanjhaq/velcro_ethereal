<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Urutan tampil kategori (menu Collections + filter di /shop), diatur admin
     * lewat drag-and-drop di tabel kategori Filament.
     *
     * HANYA menambah kolom, tanpa backfill: semua kategori lama mulai dari 0 dan
     * jatuh ke urutan sekunder `id` (lihat CategoryController) sampai admin
     * mengurutkannya. Kategori baru otomatis ditaruh paling bawah (Category::booted).
     */
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->unsignedInteger('sort_order')->default(0)->after('is_active');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->dropColumn('sort_order');
        });
    }
};
