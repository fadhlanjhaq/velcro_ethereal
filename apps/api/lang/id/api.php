<?php

/*
| Pesan API yang sampai ke pembeli (Bahasa Indonesia). Bahasa dipilih
| App\Http\Middleware\SetApiLocale dari header X-Locale. Key harus sama dengan
| lang/en/api.php. Kode error (`code`) tidak diterjemahkan — ada di exception.
*/

return [

    'shipping' => [
        'areas_failed' => 'Gagal mencari area, coba lagi.',
        'rates_failed' => 'Gagal mengambil ongkir, coba lagi.',
        'cart_item_unavailable' => 'Produk di keranjang sudah tidak tersedia.',
        'weight_missing' => 'Berat produk :product belum diatur.',
    ],

    'order' => [
        'payment_gateway_failed' => 'Gagal menghubungi payment gateway, coba lagi.',
        'processing' => 'Order ini sedang diproses, coba beberapa saat lagi.',
        'product_unavailable' => 'Produk :product ukuran :size sudah tidak tersedia.',
        'insufficient_stock' => 'Stok tidak mencukupi untuk :product ukuran :size (tersedia :available, diminta :requested).',
        'total_not_positive' => 'Total order harus lebih dari 0.',
        'total_inconsistent' => 'Rincian item tidak konsisten dengan total order.',
    ],

    'quote' => [
        'shipping_unavailable' => 'Layanan pengiriman ini sudah tidak tersedia. Silakan pilih layanan lain.',
        'shipping_cost_changed' => 'Ongkir berubah menjadi :amount. Silakan periksa kembali pilihan pengiriman.',
        'insurance_unavailable' => 'Asuransi tidak tersedia untuk layanan pengiriman ini. Silakan pilih layanan lain atau lanjutkan tanpa asuransi.',
        'insurance_changed' => 'Biaya asuransi berubah menjadi :amount. Silakan periksa kembali pesanan Anda.',
        'total_changed' => 'Total pembayaran berubah menjadi :amount. Silakan periksa kembali pesanan Anda.',
    ],

    // Nama baris item_details Midtrans (maksimal 50 karakter, dipotong di
    // OrderController). Bahasanya mengikuti orders.locale, bukan X-Locale.
    'midtrans' => [
        'shipping' => 'Ongkir :service',
        'service_fee' => 'Biaya layanan',
        'insurance' => 'Asuransi pengiriman',
    ],

];
