<?php

/*
|--------------------------------------------------------------------------
| Teks email transaksional (Bahasa Inggris)
|--------------------------------------------------------------------------
|
| Key harus sama dengan lang/id/emails.php. Dipakai untuk email pembeli kalau
| orders.locale = "en". Email admin selalu "id"; bagian admin_paid di sini hanya
| supaya kedua file tetap setara.
|
*/

return [

    'brand' => 'VELCRO ETHEREAL',

    'common' => [
        'greeting' => 'Hello :name,',
        'order_number' => 'Order Number',
        'order_summary' => 'Order Summary',
        'item' => 'Product',
        'size' => 'Size: :size',
        'qty' => 'Qty: :qty',
        'cost_breakdown' => 'Cost Breakdown',
        'subtotal' => 'Subtotal',
        'shipping_cost' => 'Shipping',
        'service_fee' => 'Service Fee',
        'insurance_fee' => 'Shipping Insurance',
        'total' => 'Total',
        'shipping_address' => 'Shipping Address',
        'courier_note' => 'Note for the courier: :note',
        'courier' => 'Courier',
        'etd' => 'Estimated delivery: :etd',
        'etd_days' => '{1} :days day|[2,*] :days days',
        'not_available' => '-',
    ],

    'footer' => [
        'reply' => 'Questions? Simply reply to this email.',
        'visit' => 'Visit our website',
        'visit_label' => 'Visit our website:',
        'rights' => '© :year Velcro Ethereal',
    ],

    'payment_instruction' => [
        'subject' => 'Complete your payment for order :order',
        'heading' => 'We have received your order',
        'intro' => 'Thank you for shopping with Velcro Ethereal. Your order has been placed and is awaiting payment.',
        'pay_now' => 'Pay Now',
        'pay_now_label' => 'Pay now:',
        'deadline' => 'The payment deadline is shown on the payment page. Your order will be cancelled automatically if payment is not completed by then.',
        'no_link' => 'Please complete your payment through the checkout page on our website.',
        'ignore' => 'If you have already paid, please disregard this email. We will send a confirmation once your payment is received.',
    ],

    'payment_confirmed' => [
        'subject' => 'Payment received for order :order',
        'heading' => 'Thank you, we have received your payment',
        'intro' => 'The payment for your order has been received.',
        'next_steps' => 'We will begin preparing your order shortly. Your tracking number will be sent once the parcel has been handed to the courier.',
    ],

    'admin_paid' => [
        'subject' => 'New paid order: :order',
        'heading' => 'A new order has been paid',
        'intro' => 'Payment for the following order has been received and it is ready to be processed.',
        'paid_at' => 'Paid At',
        'customer' => 'Customer Details',
        'name' => 'Name',
        'email' => 'Email',
        'phone' => 'Phone',
        'service' => 'Service',
        'open_admin' => 'Open Order in Admin Panel',
        'open_admin_label' => 'Open order in the admin panel:',
    ],

];
