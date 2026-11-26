<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Carousel produk cutout di beranda (section "koleksi"), diatur admin lewat
     * form produk + halaman Filament "Carousel Beranda":
     *  - featured_on_home: produk ikut tampil di carousel beranda.
     *  - home_sort_order: urutan drag-and-drop di halaman Carousel Beranda.
     *  - home_scale: skala foto di carousel dalam persen (50–100), supaya produk
     *    kecil (topi, sandal) tidak tampil sebesar jaket.
     *  - cutout_image_path: foto PNG/WebP transparan, path di disk 'public'.
     *
     * HANYA menambah kolom, tanpa backfill: semua produk lama mulai dari tidak
     * tampil di beranda. Produk yang diaktifkan ke beranda otomatis ditaruh di
     * urutan paling akhir (Product::booted).
     */
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->boolean('featured_on_home')->default(false)->after('is_active');
            $table->unsignedInteger('home_sort_order')->default(0)->after('featured_on_home');
            $table->unsignedTinyInteger('home_scale')->default(100)->after('home_sort_order');
            $table->string('cutout_image_path')->nullable()->after('home_scale');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn([
                'featured_on_home',
                'home_sort_order',
                'home_scale',
                'cutout_image_path',
            ]);
        });
    }
};
