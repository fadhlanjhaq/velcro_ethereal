{{--
    Ringkasan item + rincian biaya + total, versi plain text. Data sama dengan
    emails/partials/items.blade.php: $items, $costs, $total dari OrderMailable.
--}}@include('emails.partials.text.section-title', ['text' => __('emails.common.order_summary')])
@foreach ($items as $item)
{!! $item['name'] !!}
@if ($item['size'])
{!! __('emails.common.size', ['size' => $item['size']]) !!}
@endif
{!! __('emails.common.qty', ['qty' => $item['quantity']]) !!} x {!! $item['price'] !!}
{!! $item['line_total'] !!}

@endforeach
@include('emails.partials.text.section-title', ['text' => __('emails.common.cost_breakdown')])
@foreach ($costs as $cost)
{!! __($cost['label']) !!}: {!! $cost['amount'] !!}
@endforeach
------------------------------
{!! __('emails.common.total') !!}: {!! $total !!}
