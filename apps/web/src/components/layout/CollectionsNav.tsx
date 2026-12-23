"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { StorefrontCategory } from "@/lib/api";
import { SHOP_CLOSED_PATH, SHOP_OPEN } from "@/lib/shop-status";
import { useT } from "@/i18n/LocaleProvider";

/**
 * Menu "Collections" di navbar (dropdown desktop + accordion mobile).
 *
 * Kategori berasal dari admin (GET /api/categories, di-fetch di
 * (main)/layout.tsx): hanya yang aktif & punya produk aktif, sudah terurut.
 * Trigger "Collections" → /shop; tiap item → /shop/category/{slug}. Selama
 * shop tutup (lihat shop-status.ts) semuanya mengarah ke SHOP_CLOSED_PATH,
 * konsisten dengan gate di proxy.ts.
 *
 * Kategori kosong (API gagal / belum ada data): desktop hanya link tanpa
 * panel dropdown, mobile tanpa tombol chevron.
 */

/** Jeda sebelum dropdown desktop menutup saat mouse keluar dari trigger —
 * cukup lama supaya mouse yang bergerak diagonal dari trigger ke panel
 * tidak keburu menutup dropdown-nya sendiri. */
const CLOSE_DELAY_MS = 180;

const COLLECTIONS_HREF = SHOP_OPEN ? "/shop" : SHOP_CLOSED_PATH;

function categoryHref(slug: string): string {
  return SHOP_OPEN ? `/shop/category/${slug}` : SHOP_CLOSED_PATH;
}

const dropdownItemClass =
  "font-jost block px-4 py-2.5 text-xs uppercase tracking-[0.15em] text-cream/80 transition-colors hover:bg-gold/10 hover:text-gold";

export function CollectionsDropdownDesktop({
  triggerClassName,
  categories,
}: {
  triggerClassName: string;
  categories: StorefrontCategory[];
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasCategories = categories.length > 0;

  const cancelClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  };
  const closeNow = () => {
    cancelClose();
    setOpen(false);
  };

  /** Jaring pengaman: trackpad/layar sentuh yang terdeteksi browser sebagai
   * "touch" bisa memicu `mouseenter` sintetis saat tap (supaya CSS `:hover`
   * tetap jalan di perangkat itu) tanpa pernah mengirim `mouseleave`
   * pasangannya — dropdown jadi nyangkut terbuka walau tidak ada cursor yang
   * benar-benar hover. Tap/klik di luar trigger+panel selalu menutup paksa,
   * terlepas dari kenapa state-nya bisa nyangkut. */
  useEffect(() => {
    if (!open) return;

    function handlePointerDownOutside(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        cancelClose();
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDownOutside);
    return () =>
      document.removeEventListener("pointerdown", handlePointerDownOutside);
  }, [open]);

  if (!hasCategories) {
    return (
      <Link href={COLLECTIONS_HREF} className={triggerClassName}>
        {t.collections.label}
      </Link>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative flex"
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
    >
      <Link
        href={COLLECTIONS_HREF}
        onClick={closeNow}
        className={triggerClassName}
        aria-haspopup="true"
        aria-expanded={open}
      >
        {t.collections.label}
      </Link>

      <div
        className={`absolute left-1/2 top-full z-10 w-56 -translate-x-1/2 pt-3 transition-all duration-200 ${
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-1 opacity-0"
        }`}
      >
        <div className="overflow-hidden rounded-sm border border-gold/25 bg-ink-soft/90 shadow-lg shadow-black/40 backdrop-blur-md">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={categoryHref(category.slug)}
              onClick={closeNow}
              className={dropdownItemClass}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CollectionsAccordionMobile({
  triggerClassName,
  categories,
  onNavigate,
}: {
  triggerClassName: string;
  categories: StorefrontCategory[];
  /** Dipanggil saat link diklik — SiteHeader menutup menu mobile. */
  onNavigate: () => void;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const hasCategories = categories.length > 0;

  return (
    <div>
      <div className="flex items-center justify-between">
        <Link
          href={COLLECTIONS_HREF}
          onClick={onNavigate}
          className={triggerClassName}
        >
          {t.collections.label}
        </Link>
        {hasCategories && (
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-label={
              open
                ? t.collections.closeCategories
                : t.collections.openCategories
            }
            className="flex h-8 w-8 items-center justify-center text-cream/70 transition-colors hover:text-gold"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        )}
      </div>

      {hasCategories && open && (
        <div className="ml-1 flex flex-col border-l border-gold/20 pl-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={categoryHref(category.slug)}
              onClick={onNavigate}
              className="font-jost py-2.5 text-xs uppercase tracking-[0.15em] text-cream/60 transition-colors hover:text-gold"
            >
              {category.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
