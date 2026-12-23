<?php

namespace App\Support;

/**
 * Bahasa pembeli di storefront: "id" atau "en".
 *
 * Terpisah dari APP_LOCALE (bahasa panel admin). Nilai kosong / tidak dikenal
 * selalu dianggap "id" — termasuk order lama yang orders.locale-nya null.
 */
final class BuyerLocale
{
    public const DEFAULT = 'id';

    /** @var array<int, string> */
    public const SUPPORTED = ['id', 'en'];

    public static function normalize(?string $locale): string
    {
        return in_array($locale, self::SUPPORTED, true) ? $locale : self::DEFAULT;
    }
}
