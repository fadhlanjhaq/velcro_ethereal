{{-- Versi plain text App\Mail\NewPaidOrderAdminMail. Urutan & isi sama dengan admin-paid.blade.php (tanpa URL admin = bagian tautan tidak ditampilkan, sama seperti tombol di HTML). --}}@include('emails.partials.text.header')

{!! __('emails.admin_paid.heading') !!}

{!! __('emails.admin_paid.intro') !!}

@include('emails.partials.text.order-number')
{!! __('emails.admin_paid.paid_at') !!}: {!! $paidAt ?? __('emails.common.not_available') !!}

@if ($adminUrl)
{!! __('emails.admin_paid.open_admin_label') !!}
{!! $adminUrl !!}

@endif
@include('emails.partials.text.section-title', ['text' => __('emails.admin_paid.customer')])
{!! __('emails.admin_paid.name') !!}: {!! $customerName ?: __('emails.common.not_available') !!}
{!! __('emails.admin_paid.email') !!}: {!! $customerEmail ?: __('emails.common.not_available') !!}
{!! __('emails.admin_paid.phone') !!}: {!! $phone ?: __('emails.common.not_available') !!}

@include('emails.partials.text.items')

@include('emails.partials.text.shipping', ['showService' => true])

@include('emails.partials.text.footer')
