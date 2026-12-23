<?php

/*
| Nama atribut + pesan khusus endpoint publik (Bahasa Inggris).
|
| Teks rule (required, email, max, ...) SENGAJA tidak disalin ke sini: Laravel
| menggabungkan file ini dengan pesan Inggris bawaannya. Menimpanya di sini
| juga akan mengubah pesan validasi panel admin, yang memakai locale "en".
*/

return [

    'custom' => [
        'items' => [
            'required' => 'Your cart is empty.',
            'min' => 'Your cart is empty.',
        ],
        'items.*.product_variant_id' => [
            'exists' => 'An item in your cart is no longer available.',
        ],
    ],

    'attributes' => [
        'q' => 'area keyword',
        'category' => 'category',
        'idempotency_key' => 'checkout attempt key',
        'locale' => 'language',
        'guest_name' => 'name',
        'guest_email' => 'email',
        'phone' => 'phone number',
        'address_detail' => 'street address',
        'courier_note' => 'note for the courier',
        'destination_area_id' => 'destination area',
        'area_label' => 'destination area',
        'postal_code' => 'postal code',
        'courier_code' => 'courier',
        'service_code' => 'shipping service',
        'expected_shipping_cost' => 'shipping cost',
        'expected_total' => 'order total',
        'with_insurance' => 'shipping insurance',
        'expected_insurance_fee' => 'insurance fee',
        'items' => 'cart',
        'items.*.product_variant_id' => 'product',
        'items.*.quantity' => 'quantity',
    ],

];
