{{-- Kotak nomor pesanan. Parameter: $orderNumber. --}}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px 0; background-color:#F3EDE1;">
    <tr>
        <td style="padding:14px 18px; font-family:Arial, Helvetica, sans-serif;">
            <span style="display:block; font-size:11px; line-height:16px; letter-spacing:2px; text-transform:uppercase; color:#44543A;">
                {{ __('emails.common.order_number') }}
            </span>
            <span style="display:block; font-size:18px; line-height:26px; font-weight:bold; letter-spacing:1px; color:#1C1712;">
                {{ $orderNumber }}
            </span>
        </td>
    </tr>
</table>
