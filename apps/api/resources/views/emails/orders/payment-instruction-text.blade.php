{{-- Versi plain text App\Mail\PaymentInstructionMail. Urutan & isi sama dengan payment-instruction.blade.php. --}}@include('emails.partials.text.header')

{!! __('emails.payment_instruction.heading') !!}

{!! __('emails.common.greeting', ['name' => $customerName]) !!}

{!! __('emails.payment_instruction.intro') !!}

@include('emails.partials.text.order-number')

@if ($paymentUrl)
{!! __('emails.payment_instruction.pay_now_label') !!}
{!! $paymentUrl !!}
@else
{!! __('emails.payment_instruction.no_link') !!}
@endif

{!! __('emails.payment_instruction.deadline') !!}

@include('emails.partials.text.items')

{!! __('emails.payment_instruction.ignore') !!}

@include('emails.partials.text.footer')
