"use client";

import { createContext, useContext } from "react";
import { DEFAULT_LOCALE, type Locale } from "./config";
import { getDictionary, type Dictionary } from "./dictionaries";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/**
 * Menyediakan bahasa aktif untuk Client Component. Dari server (root layout)
 * yang dioper hanya string locale; dictionary dipilih di sisi client.
 *
 * Saat bahasa diganti, LocaleSwitcher menulis cookie lalu router.refresh():
 * root layout dirender ulang di server dan prop `locale` di sini berubah TANPA
 * remount — state client lain (mis. isi keranjang di CartContext, yang hanya
 * ada di memori) tetap utuh. Karena itu provider ini sengaja tidak diberi
 * key={locale}.
 */
export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  return (
    <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
  );
}

/** Bahasa aktif ("id" | "en"). */
export function useLocale(): Locale {
  return useContext(LocaleContext);
}

/** Dictionary bahasa aktif, mis. `const t = useT(); t.header.contact`. */
export function useT(): Dictionary {
  return getDictionary(useLocale());
}
