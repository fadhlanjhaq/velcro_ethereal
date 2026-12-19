{{--
    Alamat pengiriman + kurir, versi plain text. Data sama dengan
    emails/partials/shipping.blade.php. $showService (opsional, default
    false): layanan di baris tersendiri (email admin).
--}}@php($showService = $showService ?? false)
@include('emails.partials.text.section-title', ['text' => __('emails.common.shipping_address')])
{!! $recipientName !!}
@if ($phone)
{!! $phone !!}
@endif
@foreach ($addressLines as $line)
{!! $line !!}
@endforeach
@if ($postalCode)
{!! $postalCode !!}
@endif

@include('emails.partials.text.section-title', ['text' => __('emails.common.courier')])
@if ($showService)
{!! $courierName ?? __('emails.common.not_available') !!}
{!! __('emails.admin_paid.service') !!}: {!! $serviceName ?? __('emails.common.not_available') !!}
@else
{!! trim(($courierName ?? '').' '.($serviceName ?? '')) ?: __('emails.common.not_available') !!}
@endif
@if ($etd)
{!! __('emails.common.etd', ['etd' => $etd]) !!}
@endif
