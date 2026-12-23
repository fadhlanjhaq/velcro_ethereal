import Image from "next/image";
import Link from "next/link";
import {
  formatRupiah,
  type Product,
  type StorefrontCategory,
} from "@/lib/api";
import CategoryFilter from "@/components/shop/CategoryFilter";
import PhotoFallback from "@/components/shop/PhotoFallback";
import { getLocale } from "@/i18n/get-locale";
import { pickText } from "@/i18n/localized";

/**
 * Katalog produk bersama untuk /shop dan /shop/category/[slug] — Server
 * Component. Header (eyebrow/title/description), filter kategori, lalu grid.
 * Markup kartu & grid dipindah apa adanya dari shop/page.tsx. Produk tanpa
 * foto menampilkan PhotoFallback yang jujur, bukan gambar rusak.
 *
 * `categories` kosong (API kategori gagal) → filter tidak dirender, grid tetap.
 * `description` null → paragraf header tidak dirender.
 */
export default async function ShopCatalog({
  products,
  categories,
  activeSlug,
  eyebrow,
  title,
  description,
}: {
  products: Product[];
  categories: StorefrontCategory[];
  activeSlug: string | null;
  eyebrow: string;
  title: string;
  description: string | null;
}) {
  const locale = await getLocale();

  return (
    <main className="flex-1 bg-ink px-6 py-28 text-cream sm:py-36">
      <div className="mx-auto max-w-6xl">
        <header className="max-w-2xl">
          <p className="mb-6 text-xs font-medium uppercase tracking-[0.4em] text-gold">
            {eyebrow}
          </p>
          <h1 className="font-serif text-5xl font-light leading-tight sm:text-7xl">
            {title}
          </h1>
          {description && (
            <p className="mt-6 text-base leading-relaxed text-cream/70">
              {description}
            </p>
          )}
        </header>

        {categories.length > 0 && (
          <CategoryFilter categories={categories} activeSlug={activeSlug} />
        )}

        <div className="mt-16 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <Link
              key={product.id}
              href={`/shop/${product.slug}`}
              className="group flex flex-col"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-ink-soft">
                {product.images.length > 0 ? (
                  <Image
                    src={product.images[0].url}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                ) : (
                  <PhotoFallback />
                )}
              </div>
              <h2 className="mt-5 font-serif text-xl font-medium">
                {product.name}
              </h2>
              <p className="mt-1 text-sm italic leading-relaxed text-cream/60">
                {pickText(locale, product.story, product.story_en)}
              </p>
              <p className="mt-3 text-sm font-medium tracking-wide text-gold">
                {formatRupiah(product.base_price)}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
