<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Email transaksional (lihat docs/decisions/email-transactional.md).
     *
     * - redirect_url: tautan halaman pembayaran Snap dari
     *   Snap::createTransaction(), dipakai tombol "Bayar Sekarang" di email
     *   instruksi bayar. Order lama tidak punya nilai ini (token lama dibuat
     *   lewat getSnapToken) dan sengaja TIDAK di-backfill.
     * - *_sent_at / admin_notified_at: penanda per email. Diisi HANYA setelah
     *   email berhasil dikirim; kalau sudah terisi, email itu tidak dikirim
     *   lagi. Null = belum pernah terkirim (termasuk gagal kirim), jadi juga
     *   jejak untuk kirim ulang manual.
     *
     * ADDITIVE ONLY: semua nullable, tanpa backfill, tanpa mengubah kolom lama.
     */
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->text('redirect_url')->nullable()->after('snap_token');
            $table->timestamp('instruction_email_sent_at')->nullable()->after('expiry_time');
            $table->timestamp('paid_email_sent_at')->nullable()->after('instruction_email_sent_at');
            $table->timestamp('admin_notified_at')->nullable()->after('paid_email_sent_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn([
                'redirect_url',
                'instruction_email_sent_at',
                'paid_email_sent_at',
                'admin_notified_at',
            ]);
        });
    }
};
