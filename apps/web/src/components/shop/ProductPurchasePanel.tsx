"use client";

/**
 * Panel harga + pilih ukuran + Tambah ke Keranjang.
 * Tombol "Tambah ke Keranjang" mengisi CartContext (in-memory, tidak persist —
 * isi cart hilang saat refresh). Isi cart baru diserahkan ke backend saat
 * checkout submit (POST /api/orders), jadi tiap item menyimpan `productVariantId`
 * varian aslinya untuk dikirim ke sana.
 */

import { useRef, useState } from "react";
import Link from "next/link";
import { formatRupiah, type Product } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { useT } from "@/i18n/LocaleProvider";

export default function ProductPurchasePanel({
  product,
}: {
  product: Product;
}) {
  const t = useT();
  const { addItem } = useCart();
  const { variants } = product;

  const [selectedSku, setSelectedSku] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const allOutOfStock = variants.every((v) => v.stock <= 0);
  const selectedVariant =
    variants.find((v) => v.sku === selectedSku) ?? null;

  function handleAdd() {
    if (!selectedVariant) return; // ukuran wajib dipilih dulu
    addItem({
      productId: product.id,
      productVariantId: selectedVariant.id,
      slug: product.slug,
      name: product.name,
      size: selectedVariant.size,
      sku: selectedVariant.sku,
      // Harga efektif varian (bisa beda dari base_price kalau ada
      // price_override) — angka yang sama dengan yang ditagih backend.
      basePrice: selectedVariant.price,
      image: product.images[0]?.url ?? null,
    });
    setAdded(true);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setAdded(false), 3000);
  }

  return (
    <div>
      <p className="font-serif text-3xl font-medium text-gold">
        {formatRupiah(selectedVariant?.price ?? product.base_price)}
      </p>

      {variants.length > 0 && (
        <div className="mt-10">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-cream/60">
            {t.purchase.size}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {variants.map((variant) => {
              const soldOut = variant.stock <= 0;
              const selected = variant.sku === selectedSku;
              return (
                <button
                  key={variant.sku}
                  type="button"
                  disabled={soldOut}
                  aria-pressed={selected}
                  onClick={() => setSelectedSku(variant.sku)}
                  className={[
                    "relative min-w-14 rounded-sm border px-4 py-3 text-sm font-medium transition-colors",
                    soldOut
                      ? "cursor-not-allowed border-cream/15 text-cream/30 line-through"
                      : selected
                        ? "border-gold bg-gold text-ink"
                        : "border-cream/30 text-cream hover:border-gold",
                  ].join(" ")}
                  title={
                    soldOut
                      ? t.purchase.soldOutTitle
                      : t.purchase.stockTitle(variant.stock)
                  }
                >
                  {variant.size}
                </button>
              );
            })}
          </div>
          {allOutOfStock && (
            <p className="mt-3 text-sm text-cream/50">
              {t.purchase.allSizesSoldOut}
            </p>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={handleAdd}
        disabled={allOutOfStock || !selectedVariant}
        className={[
          "mt-10 w-full rounded-full px-9 py-4 text-sm font-medium uppercase tracking-[0.2em] transition-colors sm:w-auto",
          allOutOfStock || !selectedVariant
            ? "cursor-not-allowed border border-cream/20 text-cream/40"
            : "bg-gold text-ink hover:bg-gold-dark",
        ].join(" ")}
      >
        {allOutOfStock ? t.purchase.soldOut : t.purchase.addToCart}
      </button>

      {!selectedVariant && !allOutOfStock && (
        <p className="mt-3 text-xs text-cream/40">
          {t.purchase.selectSizeFirst}
        </p>
      )}

      {added && (
        <p
          role="status"
          className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-cream/80"
        >
          <span className="text-gold">{t.purchase.addedToCart}</span>
          <Link
            href="/cart"
            className="underline decoration-cream/30 underline-offset-4 transition-colors hover:text-gold"
          >
            {t.purchase.viewCart}
          </Link>
        </p>
      )}
    </div>
  );
}
