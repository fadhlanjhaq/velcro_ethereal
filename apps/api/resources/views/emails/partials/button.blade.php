{{-- Tombol CTA (bulletproof, berbasis table). Parameter: $url, $text. --}}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;">
    <tr>
        <td align="center" bgcolor="#1C1712" style="background-color:#1C1712; border:1px solid #B8935A;">
            <a href="{{ $url }}" target="_blank" rel="noopener" style="display:inline-block; padding:14px 34px; font-family:Arial, Helvetica, sans-serif; font-size:14px; font-weight:bold; letter-spacing:2px; text-transform:uppercase; color:#F3EDE1; text-decoration:none;">
                {{ $text }}
            </a>
        </td>
    </tr>
</table>
