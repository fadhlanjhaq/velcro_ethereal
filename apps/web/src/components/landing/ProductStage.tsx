"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import type { HomeProduct } from "@/lib/api";
import StagePurchasePanel from "@/components/landing/StagePurchasePanel";
import { useT } from "@/i18n/LocaleProvider";
import {
  DRAG_PX_PER_PRODUCT_RATIO,
  FRONT_CENTER_FROM_TOP_RATIO,
  LG_MEDIA_QUERY,
  NODE_ASPECT,
  NODE_WIDTH_RATIO_LG,
  NODE_WIDTH_RATIO_MOBILE,
  RADIUS_RATIO_LG,
  RADIUS_RATIO_MOBILE,
  STAGE_MASK,
  frontProductIndex,
  homeScaleFactor,
  motionBlurForSpeed,
  nodeSlot,
  nodeSlots,
  nodeTransform,
  productIndexForSlot,
  ringConfig,
  ringLayout,
  slotAngle,
  type RingConfig,
} from "@/components/landing/stage-ring";

// InertiaPlugin wajib diregistrasi: Draggable mencarinya lewat
// gsap.plugins.inertia saat `inertia: true`.
gsap.registerPlugin(useGSAP, Draggable, InertiaPlugin);

/**
 * Ukuran & posisi node dari konstanta stage-ring.ts lewat CSS custom
 * property, supaya lg vs mobile ditangani CSS (benar juga di render server).
 * Panggung adalah size container (`container-type: size`), jadi cqw/cqh =
 * persen lebar/tinggi panggung:
 * - --ring-nw    : lebar node (cqw); `left` = (100% − lebar) / 2 → di tengah.
 * - --ring-xr    : R dalam % lebar node (R / lebarNode × 100%) — dipakai style
 *                  awal node sebelum GSAP mengukur panggung (x dalam px).
 * - --ring-floor : garis lantai bersama (jarak dari bawah panggung) supaya
 *                  pusat kotak node depan di FRONT_CENTER_FROM_TOP_RATIO
 *                  tinggi panggung: (1 − rasio) × tinggi − ½ × tinggi kotak,
 *                  tinggi kotak = lebar × NODE_ASPECT.
 * Kelas di stage memilih nilai -sm / -lg sesuai breakpoint.
 */
const STAGE_VARS = {
  "--ring-nw-sm": `${NODE_WIDTH_RATIO_MOBILE * 100}cqw`,
  "--ring-nw-lg": `${NODE_WIDTH_RATIO_LG * 100}cqw`,
  "--ring-xr-sm": `${(RADIUS_RATIO_MOBILE / NODE_WIDTH_RATIO_MOBILE) * 100}%`,
  "--ring-xr-lg": `${(RADIUS_RATIO_LG / NODE_WIDTH_RATIO_LG) * 100}%`,
  "--ring-floor": `calc(${(1 - FRONT_CENTER_FROM_TOP_RATIO) * 100}cqh - var(--ring-nw) * ${NODE_ASPECT / 2})`,
} as CSSProperties;

/**
 * Kotak node: lebar & posisi tengah dari --ring-nw, berdiri di garis lantai
 * --ring-floor (sama untuk semua node). aspect-[4/3] = NODE_ASPECT.
 */
const NODE_BOX_CLASS =
  "absolute bottom-(--ring-floor) left-[calc((100%_-_var(--ring-nw))/2)] aspect-[4/3] w-(--ring-nw) origin-bottom";

/** lg: node ≈ 18vw (24% panggung, panggung ≈ 3/4 dari maks 1400px); mobile: 46%. */
const NODE_IMAGE_SIZES = "(max-width: 1024px) 50vw, 20vw";

/** Durasi putar klik/keyboard/panah (detik). */
const TURN_DURATION = 0.7;
const TURN_DURATION_REDUCED = 0.3;
/** Batas durasi lempar inersia (detik). */
const THROW_MAX = 1.5;
const THROW_MIN = 0.3;
const THROW_MAX_REDUCED = 0.5;
const THROW_MIN_REDUCED = 0.15;

function subscribeMedia(query: string) {
  return (onChange: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  };
}

/** matchMedia sebagai external store — false di server & saat hydrate. */
function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => subscribeMedia(query)(onChange),
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * Style awal node (render server / sebelum GSAP siap) untuk pos = 0, dalam
 * bentuk yang setara dengan hasil render GSAP pertama — tanpa lompatan saat
 * hydrate. x memakai --ring-xr (R dalam % lebar node, per breakpoint); y
 * selalu 0 (sejajar mata). Konstan per node, jadi React tidak pernah
 * menimpanya lagi setelah GSAP mengambil alih style.
 */
function initialNodeStyle(
  slot: number,
  config: RingConfig,
  product: HomeProduct,
): CSSProperties {
  const tr = nodeTransform(slotAngle(slot, 0, config.stepDeg), {
    homeScale: homeScaleFactor(product.home_scale),
    motionBlur: 0,
    withBlur: true,
  });
  return {
    transform: `translate(calc(var(--ring-xr) * ${tr.sin.toFixed(4)}), 0px) scale(${tr.scale.toFixed(4)})`,
    opacity: tr.opacity,
    filter: tr.blur > 0.05 ? `blur(${tr.blur.toFixed(2)}px)` : undefined,
    zIndex: tr.zIndex,
    visibility: tr.hidden ? "hidden" : undefined,
    pointerEvents: tr.hidden ? "none" : undefined,
  };
}

/**
 * Panggung beranda: cincin 3D produk cutout yang diputar (korsel), plus panel
 * pemesanan. Matematika & konstanta cincin ada di stage-ring.ts.
 *
 * - Geometri (stage-ring.ts), sejajar mata: 2 ≤ N ≤ 4 → N node berjarak
 *   360°/N, tiap produk satu node permanen. N ≥ 5 → 8 node berjarak 45°, isi
 *   node bergilir dan hanya berganti saat melewati 180°. |θ| ≥ 150° (jam
 *   11–1) selalu kosong: node di sana visibility hidden + pointer-events
 *   none. Semua node berdiri di satu garis lantai (--ring-floor), tanpa
 *   geser vertikal.
 * - `footer` (link "Lihat Koleksi Lengkap") dirender di kolom panggung,
 *   rata tengah di bawah tombol panah.
 * - Posisi putar disimpan sebagai `x` sebuah proxy (div lepas dari DOM) yang
 *   di-drag Draggable (type "x", trigger = panggung): pos = −x / pxPerProduct.
 *   Inersia + snap ke kelipatan 1 produk → selalu berhenti tepat satu produk
 *   di depan. Klik/keyboard/panah men-tween x proxy yang sama.
 * - Selama bergerak, gsap.ticker membaca pos, menghitung kecepatan (blur
 *   gerak), dan menulis transform node lewat quickSetter — tidak ada
 *   setState per frame. setState hanya saat isi node berganti (melewati
 *   belakang) dan saat cincin berhenti (index produk depan → panel).
 * - Scroll vertikal di layar sentuh tetap jalan: untuk type "x" Draggable
 *   memasang touch-action pan-y dan membiarkan sumbu Y native.
 * - N = 1: satu produk statis di depan, tanpa drag/panah/kursor Drag.
 */
export default function ProductStage({
  products,
  footer,
}: {
  products: HomeProduct[];
  footer?: ReactNode;
}) {
  const t = useT();
  const count = products.length;
  const isRing = count > 1;
  const config = useMemo(() => ringConfig(count), [count]);
  /** Slot node saat pos = 0 — dasar render server (lihat initialNodeStyle). */
  const initialSlots = useMemo(() => nodeSlots(0, config.pool), [config.pool]);

  const [committedSlots, setSlots] = useState<number[]>(initialSlots);
  // Jaga-jaga kalau jumlah produk berubah: slot lama tidak cocok dengan pool.
  const slots =
    committedSlots.length === config.pool ? committedSlots : initialSlots;
  const [front, setFront] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Posisi bertahan saat setup GSAP dibangun ulang (mis. media query berubah).
  const posRef = useRef(0);
  const controlsRef = useRef<{ step: (dir: 1 | -1) => void } | null>(null);

  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");

  useGSAP(
    () => {
      const stage = stageRef.current;
      const { pool, stepDeg } = config;
      const nodes = nodeRefs.current.slice(0, pool);
      if (!isRing || !stage || nodes.length < pool || nodes.some((n) => !n)) {
        return;
      }
      const ringNodes = nodes as HTMLDivElement[];

      const withBlur = !reducedMotion;
      const lgQuery = window.matchMedia(LG_MEDIA_QUERY);
      let pxPerProduct = Math.max(stage.clientWidth * DRAG_PX_PER_PRODUCT_RATIO, 1);
      // R dalam px; konstanta lg / mobile dipilih ulang setiap resize.
      let radiusPx = ringLayout(lgQuery.matches).radiusRatio * stage.clientWidth;

      const proxy = document.createElement("div");
      gsap.set(proxy, { x: -posRef.current * pxPerProduct });
      const getPos = () =>
        -Number(gsap.getProperty(proxy, "x")) / pxPerProduct;

      // Ambil alih transform dari style awal server: set semua komponen
      // eksplisit supaya nilai hasil parse matrix tidak tertinggal. y tetap
      // 0 (sejajar mata — semua node berdiri di garis lantai yang sama).
      gsap.set(ringNodes, { x: 0, y: 0, xPercent: 0, yPercent: 0, scale: 1 });
      const setters = ringNodes.map((node) => ({
        x: gsap.quickSetter(node, "x", "px"),
        scale: gsap.quickSetter(node, "scale"),
        opacity: gsap.quickSetter(node, "opacity"),
      }));

      let committedKey = "";

      const render = (pos: number, motionBlur: number) => {
        const current = nodeSlots(pos, pool);
        ringNodes.forEach((node, k) => {
          const product = products[productIndexForSlot(current[k], count)];
          const tr = nodeTransform(slotAngle(current[k], pos, stepDeg), {
            homeScale: homeScaleFactor(product.home_scale),
            motionBlur,
            withBlur,
          });
          setters[k].x(tr.sin * radiusPx);
          setters[k].scale(tr.scale);
          setters[k].opacity(tr.opacity);
          node.style.filter = tr.blur > 0.05 ? `blur(${tr.blur.toFixed(2)}px)` : "";
          node.style.zIndex = String(tr.zIndex);
          // Sektor kosong (|θ| ≥ 150°): tidak terlihat & tidak bisa diklik.
          node.style.visibility = tr.hidden ? "hidden" : "";
          node.style.pointerEvents = tr.hidden ? "none" : "";
        });
        // N ≥ 8: isi node hanya berubah saat node melewati 180° (sektor
        // kosong). N < 8: slot mod N selalu = k, isi tidak pernah berubah.
        const key = current.join(",");
        if (key !== committedKey) {
          committedKey = key;
          setSlots(current);
        }
      };

      let tween: gsap.core.Tween | null = null;
      let tweening = false;
      let targetPos = Math.round(posRef.current);
      let ticking = false;
      let lastPos = 0;
      let lastTime = 0;
      let speed = 0;

      // Fungsi di bawah memakai `draggable` (dibuat setelahnya) hanya di
      // dalam callback yang baru terpanggil setelah Draggable.create selesai.
      const stopTween = () => {
        tween?.kill();
        tween = null;
        tweening = false;
      };

      const settle = (pos: number) => {
        const rounded = Math.round(pos);
        // Cadangan: kalau berhenti di antara dua produk, putar ke terdekat.
        if (Math.abs(pos - rounded) > 0.001) {
          turnTo(rounded);
          return;
        }
        gsap.ticker.remove(tick);
        ticking = false;
        speed = 0;
        gsap.set(proxy, { x: -rounded * pxPerProduct });
        draggable.update();
        posRef.current = rounded;
        targetPos = rounded;
        render(rounded, 0);
        setFront(frontProductIndex(rounded, count));
      };

      const tick = () => {
        const now = performance.now();
        const pos = getPos();
        const dt = Math.max((now - lastTime) / 1000, 1 / 240);
        speed += ((pos - lastPos) / dt - speed) * 0.3;
        lastPos = pos;
        lastTime = now;
        posRef.current = pos;

        if (!draggable.isPressed && !draggable.isThrowing && !tweening) {
          settle(pos);
          return;
        }
        render(pos, withBlur ? motionBlurForSpeed(speed) : 0);
      };

      const startTicking = () => {
        if (ticking) return;
        ticking = true;
        lastPos = getPos();
        lastTime = performance.now();
        speed = 0;
        gsap.ticker.add(tick);
      };

      function turnTo(target: number) {
        stopTween();
        targetPos = target;
        tweening = true;
        tween = gsap.to(proxy, {
          x: -target * pxPerProduct,
          duration: reducedMotion ? TURN_DURATION_REDUCED : TURN_DURATION,
          ease: "power3.out",
          // Hentikan lemparan inersia Draggable yang mungkin masih jalan.
          overwrite: true,
          onComplete: () => {
            tweening = false;
          },
        });
        startTicking();
      }

      const step = (dir: 1 | -1) => {
        const base = tweening ? targetPos : Math.round(getPos());
        turnTo(base + dir);
      };

      // Anotasi eksplisit: callback di vars mereferensikan `draggable`
      // sendiri, tanpa anotasi TS bisa menganggapnya inferensi melingkar.
      const [draggable]: Draggable[] = Draggable.create(proxy, {
        type: "x",
        trigger: stage,
        inertia: true,
        snap: (value: number) =>
          Math.round(value / pxPerProduct) * pxPerProduct,
        maxDuration: reducedMotion ? THROW_MAX_REDUCED : THROW_MAX,
        minDuration: reducedMotion ? THROW_MIN_REDUCED : THROW_MIN,
        // Kursor native disembunyikan di desktop (diganti kursor "Drag").
        cursor: finePointer ? "none" : "grab",
        activeCursor: finePointer ? "none" : "grabbing",
        onPressInit() {
          stopTween();
          draggable.update();
          startTicking();
        },
        // Hanya terpanggil kalau pointer tidak bergeser > minimumMovement
        // (default 2px) — drag tidak pernah dianggap klik.
        onClick(event: PointerEvent) {
          const target = event.target as Element | null;
          const node = target?.closest?.("[data-ring-node]");
          if (!node) return;
          const pos = getPos();
          const slot = nodeSlot(
            Number(node.getAttribute("data-ring-node")),
            pos,
            pool,
          );
          // Node depan → tidak ada aksi. Slot dari nodeSlot selalu di
          // (pos − pool/2, pos + pool/2], jadi turnTo(slot) = jalur
          // terpendek (modulo N untuk N < 8, modulo 8 untuk N ≥ 8).
          if (slot === Math.round(pos)) return;
          turnTo(slot);
        },
      });

      controlsRef.current = { step };

      const resizeObserver = new ResizeObserver(() => {
        const pos = getPos();
        pxPerProduct = Math.max(stage.clientWidth * DRAG_PX_PER_PRODUCT_RATIO, 1);
        radiusPx = ringLayout(lgQuery.matches).radiusRatio * stage.clientWidth;
        // Tween milik kita tahu targetnya; lemparan inersia tidak — bulatkan.
        const resumeTarget = tweening ? targetPos : Math.round(pos);
        const wasMoving = tweening || draggable.isThrowing;
        stopTween();
        draggable.tween?.kill();
        gsap.set(proxy, { x: -pos * pxPerProduct });
        draggable.update();
        if (wasMoving || Math.abs(pos - resumeTarget) > 0.001) {
          turnTo(resumeTarget);
        } else {
          render(pos, 0);
        }
      });
      resizeObserver.observe(stage);

      render(posRef.current, 0);

      return () => {
        resizeObserver.disconnect();
        gsap.ticker.remove(tick);
        stopTween();
        draggable.kill();
        controlsRef.current = null;
      };
    },
    {
      dependencies: [isRing, count, config, products, reducedMotion, finePointer],
      revertOnUpdate: true,
    },
  );

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!isRing) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      controlsRef.current?.step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      controlsRef.current?.step(1);
    }
  }

  const active = products[front] ?? products[0];

  // Kelas `lg:[@media(min-height:720px)]:*` = mode "muat satu layar" (lg DAN
  // viewport ≥ 720px tinggi): baris ini mengisi sisa tinggi section
  // (FeaturedProducts), panggung mengisi tinggi baris. Di luar kondisi itu:
  // alur normal (tinggi panggung tetap).
  return (
    <div className="mt-16 grid grid-cols-1 items-center gap-12 lg:grid-cols-4 lg:gap-12 lg:[@media(min-height:720px)]:mt-6 lg:[@media(min-height:720px)]:min-h-0 lg:[@media(min-height:720px)]:flex-1 lg:[@media(min-height:720px)]:grid-rows-[minmax(0,1fr)]">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={t.home.stageLabel}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        // select-none di seluruh kolom: klik cepat berulang di node (untuk
        // memutar) terbaca sebagai double-click dan memilih teks selectable
        // terdekat (teks "Drag" kursor, sr-only) — highlight ::selection emas
        // (globals.css) tampil sebagai garis tipis di bawah kursor & di tepi
        // kanan panggung.
        className="select-none rounded-sm focus:outline-none focus-visible:ring-1 focus-visible:ring-gold-dark lg:col-span-3 lg:[@media(min-height:720px)]:flex lg:[@media(min-height:720px)]:h-full lg:[@media(min-height:720px)]:min-h-0 lg:[@media(min-height:720px)]:flex-col"
      >
        <p className="sr-only" aria-live="polite">
          {active.name}
        </p>

        <div
          ref={stageRef}
          className="relative h-[75vw] select-none overflow-hidden [container-type:size] [--ring-nw:var(--ring-nw-sm)] [--ring-xr:var(--ring-xr-sm)] lg:h-[clamp(440px,40vw,660px)] lg:[--ring-nw:var(--ring-nw-lg)] lg:[--ring-xr:var(--ring-xr-lg)] lg:[@media(min-height:720px)]:h-auto lg:[@media(min-height:720px)]:min-h-[340px] lg:[@media(min-height:720px)]:flex-1"
          style={{
            ...STAGE_VARS,
            maskImage: STAGE_MASK,
            WebkitMaskImage: STAGE_MASK,
          }}
        >
          {isRing ? (
            initialSlots.map((initialSlot, k) => {
              const product = products[productIndexForSlot(slots[k], count)];
              const initialProduct = products[productIndexForSlot(initialSlot, count)];
              return (
                <div
                  key={k}
                  ref={(el) => {
                    nodeRefs.current[k] = el;
                  }}
                  data-ring-node={k}
                  aria-hidden="true"
                  className={`${NODE_BOX_CLASS} will-change-transform`}
                  style={initialNodeStyle(initialSlot, config, initialProduct)}
                >
                  <Image
                    key={product.id}
                    src={product.cutout_url}
                    alt=""
                    fill
                    preload={k === 0}
                    sizes={NODE_IMAGE_SIZES}
                    className="pointer-events-none object-contain object-bottom"
                    draggable={false}
                  />
                </div>
              );
            })
          ) : (
            <div
              className={NODE_BOX_CLASS}
              style={{ transform: `scale(${homeScaleFactor(active.home_scale)})` }}
            >
              <Image
                src={active.cutout_url}
                alt={active.name}
                fill
                preload
                sizes={NODE_IMAGE_SIZES}
                className="pointer-events-none object-contain object-bottom"
                draggable={false}
              />
            </div>
          )}
        </div>

        {/* Di luar panggung: mask-image panggung ikut memudarkan/memotong
            turunannya, termasuk elemen fixed. */}
        {isRing && <DragCursor targetRef={stageRef} />}

        {/* Di bawah panggung, rata tengah: panah (lg+) lalu link koleksi. */}
        {(isRing || footer) && (
          <div className="mt-6 flex shrink-0 flex-col items-center gap-5 lg:[@media(min-height:720px)]:mt-4 lg:[@media(min-height:720px)]:gap-3">
            {isRing && (
              <div className="hidden justify-center gap-4 lg:flex">
                <StageArrow
                  direction="prev"
                  onClick={() => controlsRef.current?.step(-1)}
                />
                <StageArrow
                  direction="next"
                  onClick={() => controlsRef.current?.step(1)}
                />
              </div>
            )}
            {/* Dibungkus: CollectionLink memakai self-start (untuk header
                grid fallback) — di sini harus tetap di tengah. */}
            {footer && <div>{footer}</div>}
          </div>
        )}
      </div>

      {/* Mode muat satu layar: kolom panel setinggi baris, isi di tengah
          vertikal; panel sendiri mengecilkan daftar "Pilihanmu" kalau
          kepanjangan (lihat StagePurchasePanel). */}
      <div className="lg:col-span-1 lg:[@media(min-height:720px)]:flex lg:[@media(min-height:720px)]:h-full lg:[@media(min-height:720px)]:min-h-0 lg:[@media(min-height:720px)]:flex-col lg:[@media(min-height:720px)]:justify-center">
        {/* Tanpa key: panel me-remount bagian produk depan sendiri, bagian
            "Pilihanmu" tetap stabil. */}
        <StagePurchasePanel product={active} />
      </div>
    </div>
  );
}

function StageArrow({
  direction,
  onClick,
}: {
  direction: "prev" | "next";
  onClick: () => void;
}) {
  const t = useT();
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        direction === "prev" ? t.home.previousProduct : t.home.nextProduct
      }
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 text-ink transition-colors hover:border-gold-dark hover:text-gold-dark"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={direction === "prev" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"} />
      </svg>
    </button>
  );
}

/**
 * Kursor "Drag" — lingkaran yang mengikuti pointer di area panggung, hanya di
 * perangkat dengan hover + pointer presisi (mouse). Kursor native di area itu
 * disembunyikan lewat opsi cursor/activeCursor Draggable (Draggable menulis
 * style cursor trigger sendiri, jadi tidak di-set di sini). Posisi ditulis
 * lewat transform di requestAnimationFrame (bukan state). position: fixed +
 * clientX/Y: tetap di bawah pointer saat halaman di-scroll.
 */
function DragCursor({
  targetRef,
}: {
  targetRef: RefObject<HTMLElement | null>;
}) {
  const enabled = useMediaQuery("(hover: hover) and (pointer: fine)");
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const area = targetRef.current;
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!enabled || !area || !outer || !inner) return;

    let x = 0;
    let y = 0;
    let frame = 0;

    const render = () => {
      frame = 0;
      outer.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const isMouse = (e: PointerEvent) => e.pointerType !== "touch";

    const onMove = (e: PointerEvent) => {
      if (!isMouse(e)) return;
      x = e.clientX;
      y = e.clientY;
      schedule();
    };
    const onEnter = (e: PointerEvent) => {
      if (!isMouse(e)) return;
      x = e.clientX;
      y = e.clientY;
      // Posisikan dulu (tanpa menunggu frame) supaya fade-in tidak terlihat
      // bergeser dari posisi lama.
      render();
      outer.style.opacity = "1";
    };
    const onLeave = () => {
      outer.style.opacity = "0";
      inner.style.transform = "";
    };
    const onDown = (e: PointerEvent) => {
      if (isMouse(e)) inner.style.transform = "scale(0.82)";
    };
    const onUp = () => {
      inner.style.transform = "";
    };

    area.addEventListener("pointerenter", onEnter);
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    area.addEventListener("pointerdown", onDown);
    // Pointer bisa dilepas di luar area setelah drag.
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      outer.style.opacity = "0";
      area.removeEventListener("pointerenter", onEnter);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
      area.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [enabled, targetRef]);

  if (!enabled) return null;

  return (
    <div
      ref={outerRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[120] select-none opacity-0 transition-opacity duration-300"
    >
      <div
        ref={innerRef}
        className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-ink text-cream transition-transform duration-200 ease-out"
      >
        {/* pl = tracking: letter-spacing menambah ruang setelah huruf
            terakhir, jadi diimbangi supaya teks tetap di tengah. */}
        <span className="pl-[0.3em] font-jost text-[10px] font-medium uppercase tracking-[0.3em]">
          Drag
        </span>
      </div>
    </div>
  );
}
