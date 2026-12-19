<?php

namespace App\Mail;

use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/**
 * Instruksi bayar ke pembeli, dikirim saat order baru dibuat (status pending).
 *
 * Info VA / QRIS belum ada pada saat ini (baru muncul setelah pembeli memilih
 * metode di Snap), jadi email berisi tombol "Bayar Sekarang" ke redirect_url
 * Snap. Masa bayar mengikuti default Midtrans — email hanya menyebut bahwa
 * batas waktu tertera di halaman pembayaran.
 *
 * Tidak ShouldQueue — lihat OrderMailable.
 */
class PaymentInstructionMail extends OrderMailable
{
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: __('emails.payment_instruction.subject', ['order' => $this->order->order_number]),
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.orders.payment-instruction',
            // Versi plain text (multipart/alternative) — mengurangi sinyal spam.
            text: 'emails.orders.payment-instruction-text',
            with: $this->orderViewData() + [
                // null (mis. Midtrans tidak mengembalikan redirect_url) → tombol
                // disembunyikan, diganti kalimat alternatif.
                'paymentUrl' => $this->order->payment?->redirect_url,
            ],
        );
    }
}
