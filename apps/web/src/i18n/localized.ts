import type { SiteContent } from "@/lib/api";
import type { Locale } from "./config";

/**
 * Pemilih versi bahasa untuk teks yang dikelola admin. API mengirim keduanya:
 * `x` (Indonesia) dan `x_en` (Inggris, opsional). Aman dipakai di Server maupun
 * Client Component.
 *
 * Versi Inggris kosong / hanya spasi / belum dikirim API → versi Indonesia.
 */
export function pickText<T extends string | null>(
  locale: Locale,
  id: T,
  en: string | null | undefined,
): T | string {
  return locale === "en" && en && en.trim() !== "" ? en : id;
}

/**
 * Konten situs dengan teks sesuai bahasa aktif. Bentuknya tetap SiteContent,
 * jadi komponen landing cukup membaca field biasa (`heading`, `body`, ...).
 * Nama brand, alamat, email, telepon, URL, dan announcement tidak punya versi
 * Inggris.
 */
export function localizeSiteContent(
  content: SiteContent,
  locale: Locale,
): SiteContent {
  const pick = (id: string | null, en: string | null | undefined) =>
    pickText(locale, id, en);
  const { hero, brand_story, craftsmanship, closing_cta, contact } = content;

  return {
    ...content,
    hero: {
      ...hero,
      eyebrow: pick(hero.eyebrow, hero.eyebrow_en),
      tagline: pick(hero.tagline, hero.tagline_en),
      scroll_cue: pick(hero.scroll_cue, hero.scroll_cue_en),
    },
    brand_story: {
      ...brand_story,
      eyebrow: pick(brand_story.eyebrow, brand_story.eyebrow_en),
      heading: pick(brand_story.heading, brand_story.heading_en),
      pillars: brand_story.pillars.map((pillar) => ({
        ...pillar,
        title: pick(pillar.title, pillar.title_en),
        body: pick(pillar.body, pillar.body_en),
      })),
    },
    craftsmanship: {
      ...craftsmanship,
      eyebrow: pick(craftsmanship.eyebrow, craftsmanship.eyebrow_en),
      heading: pick(craftsmanship.heading, craftsmanship.heading_en),
      body: pick(craftsmanship.body, craftsmanship.body_en),
    },
    closing_cta: {
      ...closing_cta,
      eyebrow: pick(closing_cta.eyebrow, closing_cta.eyebrow_en),
      heading: pick(closing_cta.heading, closing_cta.heading_en),
      secondary_line: pick(
        closing_cta.secondary_line,
        closing_cta.secondary_line_en,
      ),
      cta_label: pick(closing_cta.cta_label, closing_cta.cta_label_en),
    },
    contact: {
      ...contact,
      whatsapp_message: pick(
        contact.whatsapp_message,
        contact.whatsapp_message_en,
      ),
      social_links: contact.social_links.map((link) => ({
        ...link,
        label: pick(link.label, link.label_en),
      })),
    },
  };
}
