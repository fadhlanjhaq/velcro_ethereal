<?php

namespace App\Mail;

use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Mail\Mailable;

/**
 * Dasar bersama tiga email order: menyiapkan data tampilan (item, rincian
 * biaya, alamat, kurir) dalam bentuk siap pakai, supaya template Blade tidak
 * berisi logika format.
 *
 * SENGAJA tidak implements ShouldQueue: production belum punya worker queue,
 * jadi email yang di-queue tidak akan pernah terkirim. Dikirim sinkron oleh
 * App\Services\OrderMailService setelah transaksi DB commit.
 *
 * Teks tampilan TIDAK disusun di sini — template memanggil __('emails.…').
 * Relasi items / payment / shipment di-eager-load oleh OrderMailService.
 */
abstract class OrderMailable extends Mailable
{
    public function __construct(public Order $order) {}

    /**
     * Format Rupiah Indonesia: 850000 → "Rp 850.000".
     */
    public static function rupiah(int|float|string|null $amount): string
    {
        return 'Rp '.number_format((float) ($amount ?? 0), 0, ',', '.');
    }

    /**
     * Estimasi Biteship ("1 - 2 days", "1 days") → bahasa email: "1–2 hari" /
     * "1–2 days" / "1 day". Aturan sama dengan formatEtd() di halaman checkout;
     * format yang tidak dikenali (mis. satuan jam) ditampilkan apa adanya.
     */
    private function formatEtd(?string $etd): ?string
    {
        if (! preg_match('/^(\d+)(?:\s*-\s*(\d+))?\s*(?:days?|hari)$/i', trim((string) $etd), $match)) {
            return $etd;
        }

        $from = (int) $match[1];
        $to = (int) ($match[2] ?? $from);
        $min = min($from, $to);
        $max = max($from, $to);

        return trans_choice('emails.common.etd_days', $max, [
            'days' => $min === $max ? (string) $min : "{$min}–{$max}",
        ]);
    }

    /**
     * Baris alamat siap tampil. Alamat gabungan disimpan berlabel Indonesia
     * ("Catatan kurir: …", lihat OrderController::composeDisplayAddress) karena
     * juga dibaca admin; di email, labelnya mengikuti bahasa email.
     *
     * @param  array<string, mixed>  $address
     * @return array<int, string>
     */
    private function addressLines(array $address): array
    {
        $lines = array_values(array_filter(
            array_map('trim', explode("\n", (string) ($address['address'] ?? ''))),
            fn (string $line): bool => $line !== '',
        ));

        if (trim((string) ($address['courier_note'] ?? '')) === '') {
            return $lines;
        }

        $storedLabel = 'Catatan kurir: ';

        return array_map(
            fn (string $line): string => str_starts_with($line, $storedLabel)
                ? __('emails.common.courier_note', ['note' => substr($line, strlen($storedLabel))])
                : $line,
            $lines,
        );
    }

    /**
     * Data bersama untuk semua template order. Dipanggil dari content(), yang
     * dijalankan Laravel di dalam locale email.
     *
     * @return array<string, mixed>
     */
    protected function orderViewData(): array
    {
        $order = $this->order;
        $address = is_array($order->shipping_address) ? $order->shipping_address : [];
        $shipment = $order->shipment;

        $items = $order->items->map(fn (OrderItem $item): array => [
            'name' => $item->product_name,
            'size' => $item->size !== '' ? $item->size : null,
            'quantity' => $item->quantity,
            'price' => self::rupiah($item->price),
            'line_total' => self::rupiah((float) $item->price * $item->quantity),
        ])->all();

        // Baris rincian biaya: label = key terjemahan. Biaya layanan & asuransi
        // hanya tampil kalau > 0 (sama seperti item_details Midtrans).
        $costs = [
            ['label' => 'emails.common.subtotal', 'amount' => self::rupiah($order->subtotal)],
            ['label' => 'emails.common.shipping_cost', 'amount' => self::rupiah($order->shipping_cost)],
        ];

        if ((float) $order->service_fee > 0) {
            $costs[] = ['label' => 'emails.common.service_fee', 'amount' => self::rupiah($order->service_fee)];
        }

        if ((float) $order->insurance_fee > 0) {
            $costs[] = ['label' => 'emails.common.insurance_fee', 'amount' => self::rupiah($order->insurance_fee)];
        }

        $courierName = trim((string) ($shipment?->courier_name ?: $shipment?->courier));

        return [
            'order' => $order,
            'orderNumber' => $order->order_number,
            'customerName' => $order->guest_name ?: ($address['name'] ?? ''),
            'items' => $items,
            'costs' => $costs,
            'total' => self::rupiah($order->total),
            'recipientName' => $address['name'] ?? $order->guest_name,
            'phone' => $address['phone'] ?? null,
            // `address` = alamat gabungan siap tampil (multi-baris), ada di
            // order lama maupun baru.
            'addressLines' => $this->addressLines($address),
            'postalCode' => $address['postal_code'] ?? null,
            'courierName' => $courierName !== '' ? $courierName : null,
            'serviceName' => $shipment?->service_name,
            'etd' => $this->formatEtd($shipment?->etd),
            'siteUrl' => rtrim((string) config('app.url'), '/'),
        ];
    }
}
