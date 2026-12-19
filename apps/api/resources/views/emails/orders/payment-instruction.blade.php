{{-- Instruksi bayar ke pembeli (App\Mail\PaymentInstructionMail). --}}
@extends('emails.layout')

@section('title', __('emails.payment_instruction.subject', ['order' => $orderNumber]))
@section('preheader', __('emails.payment_instruction.intro'))

@section('content')
    @include('emails.partials.heading', ['text' => __('emails.payment_instruction.heading')])

    <p style="margin:0 0 12px 0;">{{ __('emails.common.greeting', ['name' => $customerName]) }}</p>
    <p style="margin:0 0 20px 0;">{{ __('emails.payment_instruction.intro') }}</p>

    @include('emails.partials.order-number', ['orderNumber' => $orderNumber])

    @if ($paymentUrl)
        @include('emails.partials.button', ['url' => $paymentUrl, 'text' => __('emails.payment_instruction.pay_now')])
        <p style="margin:0 0 8px 0; font-size:13px; line-height:20px; color:#6B6455;">
            {{ __('emails.payment_instruction.deadline') }}
        </p>
    @else
        <p style="margin:20px 0 8px 0;">{{ __('emails.payment_instruction.no_link') }}</p>
        <p style="margin:0 0 8px 0; font-size:13px; line-height:20px; color:#6B6455;">
            {{ __('emails.payment_instruction.deadline') }}
        </p>
    @endif

    @include('emails.partials.items')

    <p style="margin:28px 0 0 0; font-size:13px; line-height:20px; color:#6B6455;">
        {{ __('emails.payment_instruction.ignore') }}
    </p>
@endsection
