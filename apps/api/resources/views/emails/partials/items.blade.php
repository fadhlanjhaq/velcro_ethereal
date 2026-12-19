{{--
    Ringkasan item + rincian biaya + total.
    Parameter: $items (name, size, quantity, price, line_total), $costs
    (label = key terjemahan, amount), $total — semua dari OrderMailable.
--}}
@include('emails.partials.section-title', ['text' => __('emails.common.order_summary')])

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial, Helvetica, sans-serif;">
    @foreach ($items as $item)
        <tr>
            <td valign="top" style="padding:10px 0; border-bottom:1px solid #F0EADF; font-size:14px; line-height:20px; color:#1C1712;">
                <span style="font-weight:bold;">{{ $item['name'] }}</span><br>
                <span style="font-size:13px; color:#6B6455;">
                    @if ($item['size'])
                        {{ __('emails.common.size', ['size' => $item['size']]) }} &middot;
                    @endif
                    {{ __('emails.common.qty', ['qty' => $item['quantity']]) }} &times; {{ $item['price'] }}
                </span>
            </td>
            <td valign="top" align="right" style="padding:10px 0 10px 12px; border-bottom:1px solid #F0EADF; font-size:14px; line-height:20px; color:#1C1712; white-space:nowrap;">
                {{ $item['line_total'] }}
            </td>
        </tr>
    @endforeach
</table>

@include('emails.partials.section-title', ['text' => __('emails.common.cost_breakdown')])

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial, Helvetica, sans-serif;">
    @foreach ($costs as $cost)
        <tr>
            <td style="padding:4px 0; font-size:14px; line-height:20px; color:#6B6455;">{{ __($cost['label']) }}</td>
            <td align="right" style="padding:4px 0; font-size:14px; line-height:20px; color:#1C1712; white-space:nowrap;">{{ $cost['amount'] }}</td>
        </tr>
    @endforeach
    <tr>
        <td style="padding:12px 0 0 0; border-top:1px solid #B8935A; font-size:16px; line-height:22px; font-weight:bold; color:#1C1712;">
            {{ __('emails.common.total') }}
        </td>
        <td align="right" style="padding:12px 0 0 0; border-top:1px solid #B8935A; font-size:16px; line-height:22px; font-weight:bold; color:#1C1712; white-space:nowrap;">
            {{ $total }}
        </td>
    </tr>
</table>
