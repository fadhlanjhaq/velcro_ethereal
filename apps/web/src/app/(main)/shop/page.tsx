import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/api";
import ShopCatalog from "@/components/shop/ShopCatalog";
import { getT } from "@/i18n/get-locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t.meta.shopTitle,
    description: t.meta.shopDescription,
  };
}

/**
 * /shop — Server Component. Fetch produk asli dari API Laravel (lib/api.ts) +
 * kategori untuk filter, paralel. Markup katalog ada di ShopCatalog (dipakai
 * bersama /shop/category/[slug]).
 *
 * Kategori gagal dimuat → filter disembunyikan, halaman tetap jalan; produk
 * gagal dimuat tetap melempar error seperti sebelumnya (isi utama halaman).
 */
export default async function ShopPage() {
  const t = await getT();
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories().catch((error: unknown) => {
      console.error("Gagal memuat kategori filter /shop:", error);
      return [];
    }),
  ]);

  return (
    <ShopCatalog
      products={products}
      categories={categories}
      activeSlug={null}
      eyebrow={t.shop.eyebrow}
      title="Heritage Collection"
      description={t.shop.description}
    />
  );
}
