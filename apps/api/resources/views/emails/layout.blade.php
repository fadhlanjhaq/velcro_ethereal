{{--
    Layout dasar email order (dipakai ketiga email di emails/orders).
    Table-based + CSS inline supaya konsisten di Gmail/Outlook/Apple Mail.
    Lebar maks 600px; di layar kecil tabel mengecil sendiri (width 100%).
    Semua teks lewat __('emails.…') — jangan menulis teks hardcode di sini.

    Warna brand: #1C1712 espresso-black, #B8935A gold, #44543A deep green,
    #F3EDE1 cream.
--}}
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" xmlns="http://www.w3.org/1999/xhtml">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="x-apple-disable-message-reformatting">
    <meta name="color-scheme" content="light">
    <title>@yield('title')</title>
</head>
<body style="margin:0; padding:0; background-color:#F3EDE1; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%;">
    {{-- Preheader: teks pratinjau di daftar inbox, tidak tampil di badan email. --}}
    <div style="display:none; max-height:0; overflow:hidden; mso-hide:all; font-size:1px; line-height:1px; color:#F3EDE1;">
        @yield('preheader')
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F3EDE1;">
        <tr>
            <td align="center" style="padding:32px 12px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px; width:100%;">

                    {{-- Header: wordmark teks --}}
                    <tr>
                        <td align="center" style="background-color:#1C1712; padding:28px 24px;">
                            <a href="{{ $siteUrl }}" style="text-decoration:none; color:#B8935A; font-family:'Cormorant Garamond', Georgia, serif; font-size:24px; font-weight:600; letter-spacing:6px;">
                                {{ __('emails.brand') }}
                            </a>
                        </td>
                    </tr>

                    {{-- Badan --}}
                    <tr>
                        <td style="background-color:#FFFFFF; padding:36px 32px; font-family:Arial, Helvetica, sans-serif; font-size:15px; line-height:24px; color:#1C1712;">
                            @yield('content')
                        </td>
                    </tr>

                    {{-- Footer --}}
                    <tr>
                        <td align="center" style="padding:28px 24px; font-family:Arial, Helvetica, sans-serif; font-size:12px; line-height:20px; color:#44543A;">
                            <p style="margin:0 0 6px 0; font-family:'Cormorant Garamond', Georgia, serif; font-size:15px; letter-spacing:4px; color:#1C1712;">
                                {{ __('emails.brand') }}
                            </p>
                            <p style="margin:0 0 6px 0;">
                                <a href="{{ $siteUrl }}" style="color:#B8935A; text-decoration:underline;">{{ __('emails.footer.visit') }}</a>
                            </p>
                            <p style="margin:0 0 6px 0;">{{ __('emails.footer.reply') }}</p>
                            <p style="margin:0; color:#8A8170;">{{ __('emails.footer.rights', ['year' => now()->year]) }}</p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
