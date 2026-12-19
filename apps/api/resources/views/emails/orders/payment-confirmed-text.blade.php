{{-- Versi plain text App\Mail\PaymentConfirmedMail. Urutan & isi sama dengan payment-confirmed.blade.php. --}}@include('emails.partials.text.header')

{!! __('emails.payment_confirmed.heading') !!}

{!! __('emails.common.greeting', ['name' => $customerName]) !!}

{!! __('emails.payment_confirmed.intro') !!}

@include('emails.partials.text.order-number')

@include('emails.partials.text.items')

@include('emails.partials.text.shipping')

{!! __('emails.payment_confirmed.next_steps') !!}

@include('emails.partials.text.footer')
