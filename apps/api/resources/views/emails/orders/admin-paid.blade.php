{{-- Notifikasi order lunas ke admin toko (App\Mail\NewPaidOrderAdminMail). --}}
@extends('emails.layout')

@section('title', __('emails.admin_paid.subject', ['order' => $orderNumber]))
@section('preheader', __('emails.admin_paid.intro'))

@section('content')
    @include('emails.partials.heading', ['text' => __('emails.admin_paid.heading')])

    <p style="margin:0 0 20px 0;">{{ __('emails.admin_paid.intro') }}</p>

    @include('emails.partials.order-number', ['orderNumber' => $orderNumber])

    <p style="margin:12px 0 0 0; font-size:14px; line-height:22px;">
        <span style="color:#6B6455;">{{ __('emails.admin_paid.paid_at') }}:</span>
        {{ $paidAt ?? __('emails.common.not_available') }}
    </p>

    @if ($adminUrl)
        @include('emails.partials.button', ['url' => $adminUrl, 'text' => __('emails.admin_paid.open_admin')])
    @endif

    @include('emails.partials.section-title', ['text' => __('emails.admin_paid.customer')])

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px;">
        <tr>
            <td style="padding:2px 12px 2px 0; width:90px; color:#6B6455;">{{ __('emails.admin_paid.name') }}</td>
            <td style="padding:2px 0; color:#1C1712;">{{ $customerName ?: __('emails.common.not_available') }}</td>
        </tr>
        <tr>
            <td style="padding:2px 12px 2px 0; color:#6B6455;">{{ __('emails.admin_paid.email') }}</td>
            <td style="padding:2px 0; color:#1C1712;">{{ $customerEmail ?: __('emails.common.not_available') }}</td>
        </tr>
        <tr>
            <td style="padding:2px 12px 2px 0; color:#6B6455;">{{ __('emails.admin_paid.phone') }}</td>
            <td style="padding:2px 0; color:#1C1712;">{{ $phone ?: __('emails.common.not_available') }}</td>
        </tr>
    </table>

    @include('emails.partials.items')

    @include('emails.partials.shipping', ['showService' => true])
@endsection
