import type { Locale } from "./config";
import { en } from "./en";
import { id, type Dictionary } from "./id";

export type { Dictionary };

/**
 * Peta locale → dictionary. Diimpor statis (bukan dynamic import seperti
 * contoh di docs Next) karena useT() di client butuh dictionary secara
 * sinkron; ukurannya kecil, jadi kedua bahasa ikut bundle client.
 */
const dictionaries: Record<Locale, Dictionary> = { id, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
