<?php

/*
| Pesan validasi untuk endpoint publik (Bahasa Indonesia). Hanya rule yang
| dipakai di app/Http/Requests dan controller API; rule lain jatuh ke bahasa
| Inggris bawaan Laravel. Panel admin tidak memakai file ini.
*/

return [

    'array' => ':Attribute tidak valid.',
    'boolean' => ':Attribute harus bernilai ya atau tidak.',
    'email' => ':Attribute harus berupa alamat email yang valid.',
    'exists' => ':Attribute yang dipilih tidak valid.',
    'in' => ':Attribute yang dipilih tidak valid.',
    'integer' => ':Attribute harus berupa bilangan bulat.',
    'max' => [
        'array' => ':Attribute maksimal berisi :max item.',
        'numeric' => ':Attribute maksimal :max.',
        'string' => ':Attribute maksimal :max karakter.',
    ],
    'min' => [
        'array' => ':Attribute minimal berisi :min item.',
        'numeric' => ':Attribute minimal :min.',
        'string' => ':Attribute minimal :min karakter.',
    ],
    'required' => ':Attribute wajib diisi.',
    'required_if' => ':Attribute wajib diisi.',
    'string' => ':Attribute harus berupa teks.',

    'custom' => [
        'items' => [
            'required' => 'Keranjang Anda kosong.',
            'min' => 'Keranjang Anda kosong.',
        ],
        'items.*.product_variant_id' => [
            'exists' => 'Produk di keranjang sudah tidak tersedia.',
        ],
    ],

    'attributes' => [
        'q' => 'kata kunci area',
        'category' => 'kategori',
        'idempotency_key' => 'kode percobaan checkout',
        'locale' => 'bahasa',
        'guest_name' => 'nama',
        'guest_email' => 'email',
        'phone' => 'nomor telepon',
        'address_detail' => 'alamat detail',
        'courier_note' => 'catatan untuk kurir',
        'destination_area_id' => 'area tujuan',
        'area_label' => 'area tujuan',
        'postal_code' => 'kode pos',
        'courier_code' => 'kurir',
        'service_code' => 'layanan pengiriman',
        'expected_shipping_cost' => 'ongkir',
        'expected_total' => 'total pembayaran',
        'with_insurance' => 'asuransi pengiriman',
        'expected_insurance_fee' => 'biaya asuransi',
        'items' => 'keranjang',
        'items.*.product_variant_id' => 'produk',
        'items.*.quantity' => 'jumlah produk',
    ],

];
