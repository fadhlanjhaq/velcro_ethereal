"use client";

/**
 * Panel pemesanan di samping panggung cincin beranda (ProductStage).
 *
 * - Atas (ProductPicker, produk depan): kategori, nama, harga, ukuran, tombol
 *   "Tambah". Di-mount ulang per produk (`key={product.id}`), jadi ukuran
 *   terpilih ter-reset tiap produk depan berganti dan `.ve-fade-in`
 *   (globals.css) memutar fade singkat. "Tambah" mengisi CartContext dengan
 *   payload yang sama persis dengan ProductPurchasePanel, TANPA pindah halaman.
 * - Bawah ("Pilihanmu"): SELURUH isi keranjang (termasuk dari halaman lain),
 *   subtotal, dan tombol "Checkout (n)" → /checkout. Tidak ikut di-mount ulang,
 *   jadi status buka/tutup daftar bertahan saat cincin diputar.
 *
 * SHOP_OPEN false: ukuran, Tambah, dan Pilihanmu disembunyikan; hanya tombol
 * "Lihat Produk" ke SHOP_CLOSED_PATH (konsisten dengan komponen lain).
 */

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatRupiah, type HomeProduct } from "@/lib/api";
import { useCart, type CartItem } from "@/context/CartContext";
import { SHOP_CLOSED_PATH, SHOP_OPEN } from "@/lib/shop-status";
import { useT } from "@/i18n/LocaleProvider";

/** Lama pesan "✓ Ditambahkan" tampil (ms). */
const ADDED_FEEDBACK_MS = 2500;
/** Tombol Tambah dikunci sebentar setelah klik, cegah dobel (ms). */
const ADD_LOCK_MS = 600;
/** Baris Pilihanmu yang tampil di < lg sebelum "+N lainnya". */
const MOBILE_VISIBLE_ROWS = 3;

export default function StagePurchasePanel({
  product,
}: {
  product: HomeProduct;
}) {
  // Mode muat satu layar (lg DAN viewport ≥ 720px tinggi, lihat
  // ProductStage): panel dibatasi setinggi baris panggung. Hanya daftar
  // "Pilihanmu" yang mengecil (scroll internal); produk, subtotal, dan tombol
  // Tambah/Checkout tetap terlihat.
  return (
    <div className="lg:[@media(min-height:720px)]:flex lg:[@media(min-height:720px)]:max-h-full lg:[@media(min-height:720px)]:min-h-0 lg:[@media(min-height:720px)]:flex-col">
      <ProductPicker key={product.id} product={product} />
      {SHOP_OPEN && <CartSelection />}
    </div>
  );
}

function ProductPicker({ product }: { product: HomeProduct }) {
  const t = useT();
  const { addItem } = useCart();
  const { variants } = product;

  const [selectedSku, setSelectedSku] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [added, setAdded] = useState(false);
  const lockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Ref selain state: klik kedua di frame yang sama belum melihat state baru.
  const lockedRef = useRef(false);

  useEffect(
    () => () => {
      if (lockTimer.current) clearTimeout(lockTimer.current);
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    },
    [],
  );

  const allOutOfStock = variants.every((v) => v.stock <= 0);
  const selectedVariant =
    variants.find((v) => v.sku === selectedSku) ?? null;
  const disabled = allOutOfStock || !selectedVariant || locked;

  function handleAdd() {
    if (!selectedVariant || lockedRef.current) return;

    addItem({
      productId: product.id,
      productVariantId: selectedVariant.id,
      slug: product.slug,
      name: product.name,
      size: selectedVariant.size,
      sku: selectedVariant.sku,
      // Harga efektif varian — angka yang sama dengan yang ditagih backend.
      basePrice: selectedVariant.price,
      image: product.image_url,
    });

    lockedRef.current = true;
    setLocked(true);
    if (lockTimer.current) clearTimeout(lockTimer.current);
    lockTimer.current = setTimeout(() => {
      lockedRef.current = false;
      setLocked(false);
    }, ADD_LOCK_MS);

    setAdded(true);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setAdded(false), ADDED_FEEDBACK_MS);
  }

  return (
    <div className="ve-fade-in shrink-0">
      {product.category && (
        <p className="font-jost text-xs font-medium uppercase tracking-[0.4em] text-gold-dark">
          {product.category.name}
        </p>
      )}
      <h3 className="mt-4 font-serif text-3xl font-light leading-tight sm:text-4xl">
        {product.name}
      </h3>
      <p className="mt-4 font-serif text-2xl font-medium text-gold-dark">
        {formatRupiah(selectedVariant?.price ?? product.base_price)}
      </p>

      {SHOP_OPEN ? (
        <>
          {variants.length > 0 && (
            <div className="mt-8">
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-ink/60">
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
                          ? "cursor-not-allowed border-ink/10 text-ink/30 line-through"
                          : selected
                            ? "border-gold-dark bg-gold-dark text-cream"
                            : "border-ink/25 text-ink hover:border-gold-dark",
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
                <p className="mt-3 text-sm text-ink/50">
                  {t.purchase.allSizesSoldOut}
                </p>
              )}
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button
              type="button"
              onClick={handleAdd}
              disabled={disabled}
              className={[
                "w-full rounded-full px-9 py-4 text-sm font-medium uppercase tracking-[0.2em] transition-colors sm:w-auto",
                allOutOfStock || !selectedVariant
                  ? "cursor-not-allowed border border-ink/15 text-ink/40"
                  : locked
                    ? "cursor-wait bg-ink/80 text-cream"
                    : "bg-ink text-cream hover:bg-gold-dark",
              ].join(" ")}
            >
              {allOutOfStock ? t.purchase.soldOut : t.purchase.add}
            </button>

            <p role="status" className="text-sm font-medium text-gold-dark">
              {added ? t.purchase.added : ""}
            </p>
          </div>

          {!selectedVariant && !allOutOfStock && (
            <p className="mt-3 text-xs text-ink/50">
              {t.purchase.selectSizeFirst}
            </p>
          )}

          <p className="mt-6">
            <Link
              href={`/shop/${product.slug}`}
              className="text-sm text-ink/70 underline decoration-ink/20 underline-offset-4 transition-colors hover:text-gold-dark"
            >
              {t.purchase.viewDetails}
            </Link>
          </p>
        </>
      ) : (
        <Link
          href={SHOP_CLOSED_PATH}
          className="mt-8 inline-flex rounded-full bg-ink px-9 py-4 text-sm font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-gold-dark"
        >
          {t.purchase.viewProduct}
        </Link>
      )}
    </div>
  );
}

function CartSelection() {
  const t = useT();
  const router = useRouter();
  const { items, count, subtotal, removeItem } = useCart();
  const [expanded, setExpanded] = useState(false);
  const [navigating, setNavigating] = useState(false);

  const hiddenOnMobile = Math.max(items.length - MOBILE_VISIBLE_ROWS, 0);

  function handleCheckout() {
    if (count === 0 || navigating) return;
    setNavigating(true);
    router.push("/checkout");
  }

  return (
    <div className="mt-10 border-t border-ink/10 pt-8 lg:[@media(min-height:720px)]:mt-6 lg:[@media(min-height:720px)]:flex lg:[@media(min-height:720px)]:min-h-0 lg:[@media(min-height:720px)]:flex-col lg:[@media(min-height:720px)]:pt-5">
      <p className="shrink-0 font-jost text-xs font-medium uppercase tracking-[0.3em] text-ink/60">
        {t.home.selectionHeading}
      </p>

      {items.length === 0 ? (
        <p className="mt-4 shrink-0 text-sm text-ink/50">
          {t.home.selectionEmpty}
        </p>
      ) : (
        <>
          <ul
            data-lenis-prevent
            className="mt-4 flex flex-col gap-4 lg:max-h-72 lg:overflow-y-auto lg:pr-2 lg:[@media(min-height:720px)]:min-h-0"
          >
            {items.map((item, i) => (
              <li
                key={item.sku}
                className={[
                  "shrink-0 items-center gap-3",
                  i >= MOBILE_VISIBLE_ROWS && !expanded ? "hidden lg:flex" : "flex",
                ].join(" ")}
              >
                <CartThumb item={item} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium leading-snug">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-xs text-ink/50">
                    ({item.size}) × {item.qty}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-medium">
                  {formatRupiah(
                    String(Number.parseFloat(item.basePrice) * item.qty),
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(item.sku)}
                  aria-label={t.home.removeItem(item.name, item.size)}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink/40 transition-colors hover:bg-ink/5 hover:text-ink"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>

          {hiddenOnMobile > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="mt-3 text-xs font-medium uppercase tracking-[0.2em] text-gold-dark underline-offset-4 hover:underline lg:hidden"
            >
              {expanded ? t.home.showLess : t.home.moreItems(hiddenOnMobile)}
            </button>
          )}

          <div className="mt-6 flex shrink-0 items-baseline justify-between border-t border-ink/10 pt-4">
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-ink/60">
              {t.home.subtotal}
            </span>
            <span className="font-serif text-xl font-medium">
              {formatRupiah(String(subtotal))}
            </span>
          </div>
        </>
      )}

      <button
        type="button"
        onClick={handleCheckout}
        disabled={count === 0 || navigating}
        aria-busy={navigating || undefined}
        className={[
          "mt-6 w-full shrink-0 rounded-full px-9 py-4 text-sm font-medium uppercase tracking-[0.2em] transition-colors",
          count === 0
            ? "cursor-not-allowed border border-ink/15 text-ink/40"
            : "bg-gold text-ink hover:bg-gold-dark hover:text-cream",
        ].join(" ")}
      >
        {t.home.checkout(count)}
      </button>
    </div>
  );
}

function CartThumb({ item }: { item: CartItem }) {
  if (item.image) {
    return (
      <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded-sm border border-ink/10 bg-ink/5">
        <Image
          src={item.image}
          alt={`${item.name} (${item.size})`}
          fill
          sizes="40px"
          className="object-cover"
        />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex h-12 w-10 shrink-0 items-center justify-center rounded-sm border border-ink/10 bg-ink/5 font-serif text-[11px] text-gold-dark/70"
    >
      {initials(item.name)}
    </span>
  );
}

/** Sama dengan initials() di ringkasan checkout (fungsi lokal di sana). */
function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}
