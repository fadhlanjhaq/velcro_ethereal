{{--
    Alamat pengiriman + kurir.
    Parameter: $recipientName, $phone, $addressLines, $postalCode,
    $courierName, $serviceName, $etd — dari OrderMailable.
    $showService (opsional, default false): tampilkan layanan di baris
    tersendiri (email admin); kalau false, layanan digabung dengan nama kurir.
--}}
@php($showService = $showService ?? false)

@include('emails.partials.section-title', ['text' => __('emails.common.shipping_address')])

<p style="margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#1C1712;">
    <strong>{{ $recipientName }}</strong>
    @if ($phone)
        <br>{{ $phone }}
    @endif
    @foreach ($addressLines as $line)
        <br>{{ $line }}
    @endforeach
    @if ($postalCode)
        <br>{{ $postalCode }}
    @endif
</p>

@include('emails.partials.section-title', ['text' => __('emails.common.courier')])

<p style="margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#1C1712;">
    @if ($showService)
        {{ $courierName ?? __('emails.common.not_available') }}
        <br><span style="color:#6B6455;">{{ __('emails.admin_paid.service') }}:</span> {{ $serviceName ?? __('emails.common.not_available') }}
    @else
        {{ trim(($courierName ?? '').' '.($serviceName ?? '')) ?: __('emails.common.not_available') }}
    @endif
    @if ($etd)
        <br><span style="color:#6B6455;">{{ __('emails.common.etd', ['etd' => $etd]) }}</span>
    @endif
</p>
