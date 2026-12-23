/**
 * Konfigurasi bahasa storefront. Aman diimpor dari Server maupun Client
 * Component (tanpa API server).
 *
 * Bahasa dipilih lewat cookie, bukan URL: tidak ada prefix /en, jadi satu URL
 * melayani kedua bahasa. Server membacanya lewat getLocale()
 * (i18n/get-locale.ts); client menulisnya lewat LocaleSwitcher.
 */
export const LOCALES = ["id", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "id";

/** Nama cookie pilihan bahasa. */
export const LOCALE_COOKIE = "velcro_locale";

/** Umur cookie: 1 tahun (detik). */
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/**
 * Nilai cookie mentah → Locale. Kosong / tidak dikenal → DEFAULT_LOCALE,
 * supaya cookie rusak atau kiriman manual tidak pernah memecah render.
 */
export function resolveLocale(value: string | null | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
