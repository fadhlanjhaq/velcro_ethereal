<?php

/*
| Pesan API yang sampai ke pembeli (Bahasa Inggris). Key harus sama dengan
| lang/id/api.php.
*/

return [

    'shipping' => [
        'areas_failed' => "We couldn't search areas. Please try again.",
        'rates_failed' => "We couldn't load shipping rates. Please try again.",
        'cart_item_unavailable' => 'An item in your cart is no longer available.',
        'weight_missing' => "Shipping can't be calculated for :product yet because its weight hasn't been set.",
    ],

    'order' => [
        'payment_gateway_failed' => "We couldn't reach the payment provider. Please try again.",
        'processing' => 'This order is still being processed. Please try again in a moment.',
        'product_unavailable' => ':product in size :size is no longer available.',
        'insufficient_stock' => 'Not enough stock for :product in size :size (:available available, :requested requested).',
        'total_not_positive' => 'The order total must be greater than 0.',
        'total_inconsistent' => "The item details don't match the order total.",
    ],

    'quote' => [
        'shipping_unavailable' => 'This shipping service is no longer available. Please choose another one.',
        'shipping_cost_changed' => 'The shipping cost has changed to :amount. Please review your shipping option.',
        'insurance_unavailable' => 'Insurance is not available for this shipping service. Please choose another service or continue without insurance.',
        'insurance_changed' => 'The insurance fee has changed to :amount. Please review your order.',
        'total_changed' => 'The order total has changed to :amount. Please review your order.',
    ],

    'midtrans' => [
        'shipping' => 'Shipping :service',
        'service_fee' => 'Service fee',
        'insurance' => 'Shipping insurance',
    ],

];
