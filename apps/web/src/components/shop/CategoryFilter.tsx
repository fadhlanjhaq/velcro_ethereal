"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { StorefrontCategory } from "@/lib/api";
import { useT } from "@/i18n/LocaleProvider";

const pillBase =
  "font-jost shrink-0 whitespace-nowrap rounded-full border px-5 py-2 text-xs font-medium uppercase tracking-[0.2em] transition-colors";
const pillActive = "border-gold bg-gold text-ink";
const pillInactive =
  "border-cream/20 text-cream/70 hover:border-gold hover:text-gold";

/**
 * Filter kategori di /shop dan /shop/category/[slug]: "Semua" + tiap kategori
 * (urutan dari API = urutan di admin).
 *
 * Mobile: satu baris yang di-scroll horizontal (tanpa wrap, scrollbar
 * disembunyikan, melebar sampai tepi layar dengan padding supaya pill pertama
 * / terakhir tidak menempel). Desktop (lg): boleh wrap.
 *
 * Link memakai scroll={false} supaya ganti filter tidak melompat ke atas.
 * Client Component hanya untuk satu hal: saat mount, pill aktif digeser ke
 * tengah container lewat scrollLeft — BUKAN scrollIntoView, yang bisa ikut
 * men-scroll halaman secara vertikal.
 */
export default function CategoryFilter({
  categories,
  activeSlug,
}: {
  categories: StorefrontCategory[];
  activeSlug: string | null;
}) {
  const t = useT();
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !active) return;

    // `list` relative → offsetLeft pill dihitung dari tepi container.
    list.scrollLeft =
      active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2;
  }, [activeSlug]);

  const items = [
    { key: "all", label: t.shop.filterAll, href: "/shop", active: activeSlug === null },
    ...categories.map((category) => ({
      key: String(category.id),
      label: category.name,
      href: `/shop/category/${category.slug}`,
      active: category.slug === activeSlug,
    })),
  ];

  return (
    <nav aria-label={t.shop.filterLabel} className="mt-12">
      <div
        ref={listRef}
        className="relative -mx-6 flex gap-3 overflow-x-auto px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
      >
        {items.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            scroll={false}
            aria-current={item.active ? "page" : undefined}
            className={`${pillBase} ${item.active ? pillActive : pillInactive}`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
