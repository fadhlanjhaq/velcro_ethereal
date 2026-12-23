import type { Metadata } from "next";
import Hero from "@/components/landing/Hero";
import BrandStory from "@/components/landing/BrandStory";
import FeaturedProducts from "@/components/landing/FeaturedProducts";
import Craftsmanship from "@/components/landing/Craftsmanship";
import ClosingCta from "@/components/landing/ClosingCta";
import { getHomeProducts, getProducts, getSiteContent } from "@/lib/api";
import { getLocale } from "@/i18n/get-locale";
import { localizeSiteContent } from "@/i18n/localized";

export const metadata: Metadata = {
  title: "Velcro Ethereal",
};

/**
 * Landing page Velcro Ethereal.
 * Server Component: fetch produk asli dan konten section dari API Laravel
 * (lib/api.ts) lalu oper ke komponen sebagai props — tidak ada lagi mock data
 * atau copy hardcode, dan client component tidak fetch sendiri via useEffect.
 *
 * getSiteContent() juga dipanggil di (main)/layout.tsx untuk announcement bar;
 * cache() React membuat keduanya berbagi satu HTTP call per request.
 */
export default async function Home() {
  // getHomeProducts gagal → [] supaya section koleksi jatuh ke grid lama,
  // bukan menggagalkan seluruh beranda.
  const [products, siteContent, homeProducts, locale] = await Promise.all([
    getProducts(),
    getSiteContent(),
    getHomeProducts().catch((error: unknown) => {
      console.error(error);
      return [];
    }),
    getLocale(),
  ]);
  const content = localizeSiteContent(siteContent, locale);

  return (
    <main className="flex-1">
      <Hero content={content.hero} />
      <BrandStory content={content.brand_story} />
      <FeaturedProducts products={products} homeProducts={homeProducts} />
      <Craftsmanship content={content.craftsmanship} />
      <ClosingCta content={content.closing_cta} />
    </main>
  );
}
