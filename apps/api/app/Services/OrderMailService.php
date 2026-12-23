<?php

namespace App\Services;

use App\Mail\NewPaidOrderAdminMail;
use App\Mail\PaymentConfirmedMail;
use App\Mail\PaymentInstructionMail;
use App\Models\Order;
use App\Models\Payment;
use App\Support\BuyerLocale;
use Illuminate\Mail\Mailable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * Pengiriman email transaksional order (lihat
 * docs/decisions/email-transactional.md).
 *
 * Aturan yang dipegang setiap method:
 * - Dipanggil SETELAH DB::transaction commit (oleh OrderController /
 *   MidtransWebhookController), SINKRON — production belum punya worker
 *   queue, jadi Mailable di app/Mail sengaja tidak ShouldQueue.
 * - Marker kosong → kirim → isi marker. Marker (kolom *_sent_at /
 *   admin_notified_at di payments) diisi HANYA setelah kirim berhasil; kalau
 *   sudah terisi, email tidak dikirim lagi.
 * - TIDAK PERNAH melempar exception: semua dibungkus try/catch(Throwable) +
 *   Log::error. Email gagal tidak boleh menggagalkan response checkout (201)
 *   maupun response webhook ke Midtrans. Ketiga email independen.
 * - Bukan dipicu observer / perubahan status: admin bisa mengubah status order
 *   manual di Filament, dan itu tidak boleh mengirim email.
 */
class OrderMailService
{
    /**
     * Bahasa email admin — selalu Indonesia. Email pembeli memakai
     * orders.locale. Teks ada di lang/{locale}/emails.php; locale dipasang
     * eksplisit per email supaya tidak bergantung pada APP_LOCALE maupun locale
     * request (mis. webhook Midtrans).
     */
    private const ADMIN_LOCALE = 'id';

    /**
     * Email instruksi bayar ke pembeli, saat order baru dibuat (pending).
     */
    public function sendPaymentInstruction(Order $order): void
    {
        $this->sendOnce(
            $order,
            'instruction_email_sent_at',
            'instruksi bayar',
            BuyerLocale::normalize($order->locale),
            fn (Order $o): ?string => $o->guest_email,
            fn (Order $o): Mailable => new PaymentInstructionMail($o),
        );
    }

    /**
     * Email konfirmasi pembayaran ke pembeli, saat payment pertama kali lunas.
     */
    public function sendPaymentConfirmed(Order $order): void
    {
        $this->sendOnce(
            $order,
            'paid_email_sent_at',
            'konfirmasi lunas',
            BuyerLocale::normalize($order->locale),
            fn (Order $o): ?string => $o->guest_email,
            fn (Order $o): Mailable => new PaymentConfirmedMail($o),
        );
    }

    /**
     * Notifikasi "order baru lunas" ke admin toko (ORDER_NOTIFY_EMAIL), saat
     * payment pertama kali lunas. Env kosong = dilewati dengan warning.
     */
    public function sendAdminPaidNotification(Order $order): void
    {
        $this->sendOnce(
            $order,
            'admin_notified_at',
            'notifikasi admin',
            self::ADMIN_LOCALE,
            fn (): ?string => config('services.order_mail.notify_email'),
            fn (Order $o): Mailable => new NewPaidOrderAdminMail($o),
        );
    }

    /**
     * @param  string  $marker  kolom penanda di payments
     * @param  string  $label  nama email untuk log
     * @param  string  $locale  bahasa email (id|en)
     * @param  callable(Order): ?string  $recipient
     * @param  callable(Order): Mailable  $makeMail
     */
    private function sendOnce(
        Order $order,
        string $marker,
        string $label,
        string $locale,
        callable $recipient,
        callable $makeMail,
    ): void {
        try {
            // Eager load semua yang dipakai template, sekali, tanpa N+1.
            $order->loadMissing(['items', 'payment', 'shipment']);

            /** @var Payment|null $payment */
            $payment = $order->payment;

            if ($payment === null) {
                Log::error("Email {$label} tidak dikirim: order tidak punya payment.", [
                    'order_number' => $order->order_number,
                ]);

                return;
            }

            if ($payment->{$marker} !== null) {
                Log::info("Email {$label} dilewati: sudah pernah terkirim.", [
                    'order_number' => $order->order_number,
                    $marker => $payment->{$marker}->toIso8601String(),
                ]);

                return;
            }

            $to = trim((string) $recipient($order));

            if ($to === '') {
                Log::warning("Email {$label} dilewati: alamat penerima kosong.", [
                    'order_number' => $order->order_number,
                ]);

                return;
            }

            Mail::to($to)->locale($locale)->send($makeMail($order));
            $sent = true;

            // Hanya sampai sini kalau send() tidak melempar exception.
            $payment->forceFill([$marker => now()])->save();
        } catch (Throwable $e) {
            // Bedakan "gagal kirim" dari "terkirim tapi marker gagal disimpan"
            // — yang kedua berarti email SUDAH sampai; jangan kirim ulang manual.
            Log::error(
                isset($sent)
                    ? "Email {$label} TERKIRIM, tapi marker {$marker} gagal disimpan."
                    : "Email {$label} gagal dikirim.",
                [
                    'order_number' => $order->order_number,
                    'error' => $e->getMessage(),
                ],
            );
        }
    }
}
