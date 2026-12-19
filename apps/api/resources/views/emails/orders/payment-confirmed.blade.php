{{-- Konfirmasi pembayaran ke pembeli (App\Mail\PaymentConfirmedMail). --}}
@extends('emails.layout')

@section('title', __('emails.payment_confirmed.subject', ['order' => $orderNumber]))
@section('preheader', __('emails.payment_confirmed.intro'))

@section('content')
    @include('emails.partials.heading', ['text' => __('emails.payment_confirmed.heading')])

    <p style="margin:0 0 12px 0;">{{ __('emails.common.greeting', ['name' => $customerName]) }}</p>
    <p style="margin:0 0 20px 0;">{{ __('emails.payment_confirmed.intro') }}</p>

    @include('emails.partials.order-number', ['orderNumber' => $orderNumber])

    @include('emails.partials.items')

    @include('emails.partials.shipping')

    <p style="margin:28px 0 0 0; padding:14px 18px; background-color:#F3EDE1; border-left:3px solid #44543A; font-size:14px; line-height:22px; color:#1C1712;">
        {{ __('emails.payment_confirmed.next_steps') }}
    </p>
@endsection
