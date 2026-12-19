<?php

namespace App\Mail;

use App\Filament\Resources\Orders\OrderResource;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Notifikasi "order baru lunas" ke admin toko (config
 * services.order_mail.notify_email / env ORDER_NOTIFY_EMAIL), dikirim saat
 * payment pertama kali lunas.
 *
 * Tidak ShouldQueue — lihat OrderMailable.
 */
class NewPaidOrderAdminMail extends OrderMailable
{
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: __('emails.admin_paid.subject', ['order' => $this->order->order_number]),
        );
    }

    public function content(): Content
    {
        $paidAt = $this->order->payment?->paid_at;

        return new Content(
            view: 'emails.orders.admin-paid',
            // Versi plain text (multipart/alternative) — mengurangi sinyal spam.
            text: 'emails.orders.admin-paid-text',
            with: $this->orderViewData() + [
                'customerEmail' => $this->order->guest_email,
                // Ditampilkan dalam WIB apa pun timezone aplikasi.
                'paidAt' => $paidAt?->copy()->timezone('Asia/Jakarta')->format('d-m-Y H:i \W\I\B'),
                'adminUrl' => $this->adminOrderUrl(),
            ],
        );
    }

    /**
     * URL halaman detail order di panel Filament (panel id 'admin'), dari
     * route Filament — bukan domain hardcode. Panel disebut eksplisit karena
     * email dikirim dari request webhook, di luar konteks panel.
     */
    private function adminOrderUrl(): ?string
    {
        try {
            return OrderResource::getUrl('view', ['record' => $this->order], panel: 'admin');
        } catch (Throwable $e) {
            // Tautan gagal dibuat tidak boleh menggagalkan email admin.
            Log::warning('Email admin: gagal membuat URL order di panel Filament.', [
                'order_number' => $this->order->order_number,
                'error' => $e->getMessage(),
            ]);

            return null;
        }
    }
}
