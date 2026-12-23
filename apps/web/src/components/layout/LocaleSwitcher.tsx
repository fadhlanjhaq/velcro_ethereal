"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  LOCALES,
  type Locale,
} from "@/i18n/config";
import { useLocale, useT } from "@/i18n/LocaleProvider";

/**
 * Nama bahasa untuk aria-label tombol — ditulis dalam bahasanya sendiri (dan
 * diberi atribut lang) supaya pembaca layar melafalkannya benar, apa pun
 * bahasa yang sedang aktif. Karena itu tidak masuk dictionary.
 */
const LANGUAGE_NAMES: Record<Locale, string> = {
  id: "Bahasa Indonesia",
  en: "English",
};


function saveLocaleCookie(value: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${value}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
}
/**
 * Toggle "ID | EN" di header (desktop & menu mobile).
 *
 * Klik → tulis cookie velcro_locale (path=/, 1 tahun, SameSite=Lax) lalu
 * router.refresh(): Server Component dirender ulang dengan bahasa baru dan
 * hasilnya digabung ke halaman TANPA reload penuh, jadi state client (isi
 * keranjang yang hanya ada di memori) tidak hilang. Jangan ganti dengan
 * window.location.reload().
 */
export default function LocaleSwitcher({
  className = "",
}: {
  className?: string;
}) {
  const router = useRouter();
  const locale = useLocale();
  const t = useT();
  const [isPending, startTransition] = useTransition();

  function choose(next: Locale) {
    if (next === locale || isPending) return;

    saveLocaleCookie(next);
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      role="group"
      aria-label={t.localeSwitcher.label}
      aria-busy={isPending || undefined}
      className={`font-jost items-center gap-2 text-xs font-medium uppercase tracking-[0.25em] ${className}`}
    >
      {LOCALES.map((code, index) => {
        const active = code === locale;
        return (
          <span key={code} className="flex items-center gap-2">
            {index > 0 && (
              <span aria-hidden="true" className="text-cream/30">
                |
              </span>
            )}
            <button
              type="button"
              lang={code}
              onClick={() => choose(code)}
              aria-label={LANGUAGE_NAMES[code]}
              aria-pressed={active}
              className={[
                "transition-colors",
                active
                  ? "cursor-default text-gold"
                  : "text-cream/50 hover:text-cream",
              ].join(" ")}
            >
              {code.toUpperCase()}
            </button>
          </span>
        );
      })}
    </div>
  );
}
