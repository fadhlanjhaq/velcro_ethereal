import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/api";
import ShopCatalog from "@/components/shop/ShopCatalog";

export const metadata: Metadata = {
  title: "Velcro Ethereal — Collection",
  description:
    "Katalog lengkap Heritage Collection — jaket dengan bordir artisanal.",
};

/**
 * /shop — Server Component. Fetch produk asli dari API Laravel (lib/api.ts) +
 * kategori untuk filter, paralel. Markup katalog ada di ShopCatalog (dipakai
 * bersama /shop/category/[slug]).
 *
 * Kategori gagal dimuat → filter disembunyikan, halaman tetap jalan; produk
 * gagal dimuat tetap melempar error seperti sebelumnya (isi utama halaman).
 */
export default async function ShopPage() {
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
      eyebrow="Koleksi"
      title="Heritage Collection"
      description="Jaket dengan bordir artisanal — setiap motif diproduksi dalam jumlah terbatas."
    />
  );
}
