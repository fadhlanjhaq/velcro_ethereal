import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories, getProducts } from "@/lib/api";
import ShopCatalog from "@/components/shop/ShopCatalog";

export async function generateMetadata(
  props: PageProps<"/shop/category/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);

  if (!category) {
    return { title: "Category Not Found — Velcro Ethereal" };
  }

  return {
    title: `${category.name} — Velcro Ethereal`,
    description:
      category.description ?? `Koleksi ${category.name} Velcro Ethereal.`,
  };
}

/**
 * /shop/category/[slug] — Server Component. Katalog satu kategori, memakai
 * ShopCatalog yang sama dengan /shop (filter aktif = kategori ini).
 *
 * 404 kalau slug tidak ada di daftar kategori storefront (yang sudah hanya
 * berisi kategori aktif dengan produk aktif), atau kalau ternyata tidak ada
 * produk aktif yang tersisa. getCategories() di-memoize cache(), jadi
 * pemanggilan di generateMetadata, layout, dan di sini cukup satu HTTP call.
 */
export default async function ShopCategoryPage(
  props: PageProps<"/shop/category/[slug]">,
) {
  const { slug } = await props.params;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);

  if (!category) {
    notFound();
  }

  const products = await getProducts({ category: slug });

  if (products.length === 0) {
    notFound();
  }

  return (
    <ShopCatalog
      products={products}
      categories={categories}
      activeSlug={slug}
      eyebrow="Koleksi"
      title={category.name}
      description={category.description}
    />
  );
}
