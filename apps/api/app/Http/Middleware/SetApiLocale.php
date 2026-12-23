<?php

namespace App\Http\Middleware;

use App\Support\BuyerLocale;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Bahasa pesan API dari header X-Locale (id|en); kosong / tidak valid → "id".
 *
 * HANYA dipasang di grup `api` (bootstrap/app.php). Panel admin memakai grup
 * `web`, jadi bahasanya tetap mengikuti APP_LOCALE.
 */
class SetApiLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        app()->setLocale(BuyerLocale::normalize($request->header('X-Locale')));

        return $next($request);
    }
}
