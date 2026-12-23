<?php

/*
|--------------------------------------------------------------------------
| Teks email transaksional (Bahasa Indonesia)
|--------------------------------------------------------------------------
|
| Semua teks email order ada di sini, dipanggil lewat __('emails.…').
| Template di resources/views/emails tidak boleh berisi teks hardcode.
| Versi Inggris: lang/en/emails.php, dengan key yang sama (lihat docs/decisions/email-transactional.md).
|
*/

return [

    'brand' => 'VELCRO ETHEREAL',

    'common' => [
        'greeting' => 'Halo :name,',
        'order_number' => 'Nomor Pesanan',
        'order_summary' => 'Ringkasan Pesanan',
        'item' => 'Produk',
        'size' => 'Ukuran: :size',
        'qty' => 'Jumlah: :qty',
        'cost_breakdown' => 'Rincian Biaya',
        'subtotal' => 'Subtotal',
        'shipping_cost' => 'Ongkos Kirim',
        'service_fee' => 'Biaya Layanan',
        'insurance_fee' => 'Asuransi Pengiriman',
        'total' => 'Total',
        'shipping_address' => 'Alamat Pengiriman',
        'courier_note' => 'Catatan kurir: :note',
        'courier' => 'Kurir',
        'etd' => 'Estimasi: :etd',
        // Pilihan jamak trans_choice (dipakai Bahasa Inggris: 1 day / 2 days).
        'etd_days' => ':days hari',
        'not_available' => '-',
    ],

    'footer' => [
        'reply' => 'Balas email ini bila ada pertanyaan.',
        'visit' => 'Kunjungi website kami',
        // Versi plain text: label di atas URL mentah.
        'visit_label' => 'Kunjungi website kami:',
        'rights' => '© :year Velcro Ethereal',
    ],

    'payment_instruction' => [
        'subject' => 'Selesaikan pembayaran pesanan :order',
        'heading' => 'Pesanan Anda telah kami terima',
        'intro' => 'Terima kasih telah berbelanja di Velcro Ethereal. Pesanan Anda sudah tercatat dan menunggu pembayaran.',
        'pay_now' => 'Bayar Sekarang',
        // Versi plain text: label di atas URL halaman pembayaran.
        'pay_now_label' => 'Bayar sekarang:',
        'deadline' => 'Batas waktu pembayaran tertera di halaman pembayaran. Pesanan akan dibatalkan otomatis bila pembayaran tidak diselesaikan sebelum batas waktu tersebut.',
        'no_link' => 'Silakan selesaikan pembayaran melalui halaman checkout di website kami.',
        'ignore' => 'Bila Anda sudah menyelesaikan pembayaran, abaikan email ini. Konfirmasi akan kami kirim setelah pembayaran diterima.',
    ],

    'payment_confirmed' => [
        'subject' => 'Pembayaran diterima, pesanan :order',
        'heading' => 'Terima kasih, pembayaran Anda telah kami terima',
        'intro' => 'Pembayaran untuk pesanan Anda telah berhasil kami terima.',
        'next_steps' => 'Pesanan Anda akan segera kami proses. Nomor resi pengiriman akan kami kirimkan setelah paket diserahkan ke kurir.',
    ],

    'admin_paid' => [
        'subject' => 'Order baru lunas: :order',
        'heading' => 'Order baru telah lunas',
        'intro' => 'Pembayaran untuk order berikut sudah diterima dan siap diproses.',
        'paid_at' => 'Waktu Bayar',
        'customer' => 'Data Pembeli',
        'name' => 'Nama',
        'email' => 'Email',
        'phone' => 'Telepon',
        'service' => 'Layanan',
        'open_admin' => 'Buka Order di Panel Admin',
        // Versi plain text: label di atas URL order di panel admin.
        'open_admin_label' => 'Buka order di panel admin:',
    ],

];
