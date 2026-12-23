<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Versi Inggris opsional untuk teks produk. Kosong = storefront memakai
     * versi Indonesia. HANYA menambah kolom, tanpa backfill.
     */
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->text('description_en')->nullable()->after('description');
            $table->text('story_en')->nullable()->after('story');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn(['description_en', 'story_en']);
        });
    }
};
