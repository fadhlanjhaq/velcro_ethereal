import { cache } from "react";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, resolveLocale, type Locale } from "./config";
import { getDictionary, type Dictionary } from "./dictionaries";

/**
 * Bahasa aktif untuk request ini, dari cookie `velcro_locale` — HANYA untuk
 * Server Component / Server Function (`next/headers` tidak bisa diimpor di
 * Client Component; client memakai useLocale()/useT() dari LocaleProvider).
 *
 * `cookies()` adalah Request-time API: memakainya di root layout membuat
 * seluruh route dirender dinamis (lihat node_modules/next/dist/docs/01-app/
 * 03-api-reference/04-functions/cookies.md) — konsekuensi yang disengaja.
 *
 * Dibungkus cache() supaya layout, page, dan generateMetadata dalam satu
 * request berbagi satu hasil.
 */
export const getLocale = cache(async (): Promise<Locale> => {
  const cookieStore = await cookies();
  return resolveLocale(cookieStore.get(LOCALE_COOKIE)?.value);
});

/**
 * Dictionary bahasa aktif untuk Server Component & generateMetadata, mis.
 * `const t = await getT(); t.meta.cartTitle`.
 */
export async function getT(): Promise<Dictionary> {
  return getDictionary(await getLocale());
}
