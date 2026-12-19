{{-- Footer versi plain text. Parameter: $siteUrl (dari OrderMailable). --}}------------------------------
{!! __('emails.brand') !!}
{!! __('emails.footer.visit_label') !!}
{!! $siteUrl !!}

{!! __('emails.footer.reply') !!}
{!! __('emails.footer.rights', ['year' => now()->year]) !!}
