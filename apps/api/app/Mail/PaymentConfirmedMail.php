<?php

namespace App\Mail;

use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/**
 * Konfirmasi pembayaran ke pembeli, dikirim saat payment pertama kali lunas
 * (transisi pertama ke settlement/capture di MidtransWebhookController).
 *
 * Tidak ShouldQueue — lihat OrderMailable.
 */
class PaymentConfirmedMail extends OrderMailable
{
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: __('emails.payment_confirmed.subject', ['order' => $this->order->order_number]),
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.orders.payment-confirmed',
            // Versi plain text (multipart/alternative) — mengurangi sinyal spam.
            text: 'emails.orders.payment-confirmed-text',
            with: $this->orderViewData(),
        );
    }
}
