"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { formatRupiah, type HomeProduct, type Product } from "@/lib/api";
import PhotoFallback from "@/components/shop/PhotoFallback";
import ProductStage from "@/components/landing/ProductStage";
import { SHOP_CLOSED_PATH, SHOP_OPEN } from "@/lib/shop-status";
import { useLocale, useT } from "@/i18n/LocaleProvider";
import { pickText } from "@/i18n/localized";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * FeaturedProducts — section koleksi beranda (id="koleksi").
 *
 * Data di-fetch di Server Component induk (app/(main)/page.tsx) lewat
 * lib/api.ts dan dioper sebagai props — komponen ini tetap "use client" untuk
 * animasi GSAP, TIDAK fetch sendiri via useEffect.
 *
 * - Ada ≥ 1 produk carousel beranda (GET /api/home-products): tampil
 *   "panggung" ProductStage (cincin 3D produk cutout + panel pemesanan),
 *   container melebar ke 1400px, link "Lihat Koleksi Lengkap" di dalam
 *   kolom panggung (prop `footer`), rata tengah di bawah tombol panah.
 * - Gagal / kosong: grid produk lama apa adanya (kartu reveal berurutan via
 *   ScrollTrigger, link di header).
 */
export default function FeaturedProducts({
  products,
  homeProducts,
}: {
  products: Product[];
  homeProducts: HomeProduct[];
}) {
  const t = useT();
  const locale = useLocale();
  const root = useRef<HTMLElement>(null);
  const showStage = homeProducts.length > 0;
  const collectionHref = SHOP_OPEN ? "/shop" : SHOP_CLOSED_PATH;

  useGSAP(
    () => {
      // Animasi kartu hanya untuk grid fallback — tanpa grid, target kosong
      // (GSAP akan memperingatkan "target not found").
      if (showStage) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-product-card]", {
          y: 70,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.15,
          scrollTrigger: {
            trigger: "[data-product-grid]",
            start: "top 80%",
            toggleActions: "play reverse play reverse",
          },
        });
      });
    },
    { scope: root, dependencies: [showStage] },
  );

  return (
    <section
      ref={root}
      id="koleksi"
      className={[
        "scroll-mt-32 bg-cream px-6 py-28 text-ink sm:py-40",
        // Mode panggung, lg DAN viewport ≥ 720px tinggi: "muat satu layar" —
        // section setinggi viewport di bawah header situs, flex column,
        // padding dirapatkan. Fallback grid & layar kecil/pendek: alur normal.
        showStage
          ? "lg:[@media(min-height:720px)]:flex lg:[@media(min-height:720px)]:h-[calc(100dvh_-_var(--site-header-h,96px))] lg:[@media(min-height:720px)]:flex-col lg:[@media(min-height:720px)]:py-10"
          : "",
      ].join(" ")}
      aria-labelledby="featured-heading"
    >
      {/* Mode panggung melebar (header ikut, supaya tetap sejajar dengan
          cincin & panel); grid fallback tetap max-w-6xl. */}
      <div
        className={
          showStage
            ? "mx-auto w-full max-w-[1400px] lg:[@media(min-height:720px)]:flex lg:[@media(min-height:720px)]:min-h-0 lg:[@media(min-height:720px)]:flex-1 lg:[@media(min-height:720px)]:flex-col"
            : "mx-auto max-w-6xl"
        }
      >
        <div className="flex shrink-0 flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p
              className={[
                "mb-6 text-xs font-medium uppercase tracking-[0.4em] text-gold-dark",
                showStage ? "lg:[@media(min-height:720px)]:mb-3" : "",
              ].join(" ")}
            >
              {t.home.collectionEyebrow}
            </p>
            <h2
              id="featured-heading"
              className={[
                "max-w-xl font-serif text-4xl font-light leading-tight sm:text-6xl",
                // Satu tingkat lebih kecil di mode muat satu layar.
                showStage ? "lg:[@media(min-height:720px)]:text-5xl" : "",
              ].join(" ")}
            >
              Heritage Collection
            </h2>
          </div>
          {!showStage && <CollectionLink href={collectionHref} />}
        </div>

        {showStage ? (
          // Link dirender di dalam kolom panggung (di bawah tombol panah).
          <ProductStage
            products={homeProducts}
            footer={<CollectionLink href={collectionHref} />}
          />
        ) : (
          <div
            data-product-grid
            className="mt-16 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4"
          >
            {products.map((product) => (
              <Link
                key={product.id}
                href={SHOP_OPEN ? `/shop/${product.slug}` : SHOP_CLOSED_PATH}
                data-product-card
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
                <h3 className="mt-5 font-serif text-xl font-medium">
                  {product.name}
                </h3>
                <p className="mt-1 text-sm italic leading-relaxed text-ink/60">
                  {pickText(locale, product.story, product.story_en)}
                </p>
                <p className="mt-3 text-sm font-medium tracking-wide text-gold-dark">
                  {formatRupiah(product.base_price)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function CollectionLink({ href }: { href: string }) {
  const t = useT();
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2 self-start text-sm font-medium uppercase tracking-[0.2em] text-ink transition-colors hover:text-gold-dark sm:self-auto"
    >
      {t.home.viewFullCollection}
      <span className="transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </Link>
  );
}
