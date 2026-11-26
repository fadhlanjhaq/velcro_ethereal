/**
 * Matematika cincin 3D panggung beranda (ProductStage). Pure functions, tanpa
 * DOM — semua konstanta yang bisa di-tweak ada di sini.
 *
 * Model: cincin dilihat SEJAJAR MATA, pembeli berdiri di jam 6. θ = sudut
 * node relatif jam 6 (0° = depan); sisi kiri cermin sisi kanan.
 * - Diam (N ≥ 5): terlihat 5 produk di θ = 0, ±45, ±90 (jam 6, 4:30/7:30,
 *   3/9). ±120° (jam 2/10) titik muncul/menghilang. |θ| ≥ 150° (jam 11–1)
 *   KOSONG.
 * - `pos` = posisi putar kontinu dalam satuan "produk" (1 snap = 1 produk).
 * - Pool P node, jarak antar slot STEP (lihat ringConfig):
 *     2 ≤ N < DENSE_FROM → P = N, STEP = 360°/N (tiap produk satu node
 *                          permanen, isi node tidak pernah berganti).
 *     N ≥ DENSE_FROM     → P = DENSE_SLOTS, STEP = DENSE_STEP_DEG.
 *   Node k memegang slot integer s ≡ k (mod P) di rentang (pos − P/2,
 *   pos + P/2] → sudutnya selalu di (−180°, 180°]. Isi node = produk s mod N.
 *   Di mode padat slot sebuah node melompat ±P (isi berganti) hanya tepat
 *   saat melewati 180° — di dalam sektor tersembunyi, jadi tak terlihat.
 */

/** N mulai nilai ini → mode padat (pool tetap 8, STEP 45°, isi bergilir). */
export const DENSE_FROM = 5;
/** Jumlah node di mode padat. */
export const DENSE_SLOTS = 8;
/** Jarak sudut antar produk di mode padat (derajat). */
export const DENSE_STEP_DEG = 360 / DENSE_SLOTS;

/** |θ| mulai sudut ini: visibility hidden + pointer-events none. */
export const HIDDEN_FROM_DEG = 150;

/**
 * Lapisan per posisi — keyframe berdasarkan |θ| (derajat), diinterpolasi
 * LINEAR per segmen. Lewat sudut terakhir dipakai nilai terakhir (dan node
 * disembunyikan, lihat HIDDEN_FROM_DEG). Harus urut naik menurut `deg`.
 */
export const LAYER_KEYFRAMES: readonly {
  deg: number;
  opacity: number;
  scale: number;
  blur: number;
}[] = [
  { deg: 0, opacity: 1, scale: 1, blur: 0 },
  { deg: 45, opacity: 0.8, scale: 0.8, blur: 1.5 },
  { deg: 90, opacity: 0.6, scale: 0.62, blur: 3 },
  { deg: 120, opacity: 0.2, scale: 0.5, blur: 5 },
  { deg: 150, opacity: 0, scale: 0.45, blur: 5 },
];

/** Blur gerak maksimum (px), ditambahkan ke semua node saat berputar. */
export const MOTION_BLUR_MAX_PX = 3;
/** px blur gerak per (produk/detik) kecepatan putar. */
export const MOTION_BLUR_PER_SPEED = 0.6;

/** lg ke atas: lebar node depan & jari-jari, relatif lebar panggung. */
export const NODE_WIDTH_RATIO_LG = 0.24;
export const RADIUS_RATIO_LG = 0.38;
/** < lg: lebar node depan & jari-jari, relatif lebar panggung. */
export const NODE_WIDTH_RATIO_MOBILE = 0.46;
export const RADIUS_RATIO_MOBILE = 0.42;

/** Kotak node: tinggi / lebar (rasio 4:3). */
export const NODE_ASPECT = 3 / 4;
/**
 * Pusat vertikal kotak node depan, relatif tinggi panggung dari ATAS
 * (0.46 = sedikit di atas tengah). Menentukan garis lantai bersama: semua
 * node berdiri di garis bawah yang sama (transform-origin bawah-tengah).
 */
export const FRONT_CENTER_FROM_TOP_RATIO = 0.46;

/** Lebar pudar mask di tiap tepi kiri/kanan panggung (0→6% dan 94→100%). */
export const MASK_FADE_RATIO = 0.06;

/** Geser horizontal sejauh (rasio × lebar panggung) = putar 1 produk. */
export const DRAG_PX_PER_PRODUCT_RATIO = 0.35;

/** Breakpoint lg Tailwind — pemilih konstanta lg vs mobile. */
export const LG_MEDIA_QUERY = "(min-width: 1024px)";

export interface RingConfig {
  /** Jumlah node DOM. */
  pool: number;
  /** Jarak sudut antar slot (derajat). */
  stepDeg: number;
  /** Jumlah produk (N). */
  count: number;
}

export function ringConfig(count: number): RingConfig {
  if (count < DENSE_FROM) {
    const pool = Math.max(count, 1);
    return { pool, stepDeg: 360 / pool, count };
  }
  return { pool: DENSE_SLOTS, stepDeg: DENSE_STEP_DEG, count };
}

/** Konstanta ukuran sesuai breakpoint. */
export function ringLayout(isLg: boolean): { nodeWidthRatio: number; radiusRatio: number } {
  return isLg
    ? { nodeWidthRatio: NODE_WIDTH_RATIO_LG, radiusRatio: RADIUS_RATIO_LG }
    : { nodeWidthRatio: NODE_WIDTH_RATIO_MOBILE, radiusRatio: RADIUS_RATIO_MOBILE };
}

/** Modulo yang selalu positif (−1 mod 8 = 7). */
export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Slot integer yang dipegang node `nodeIndex` untuk posisi `pos`: satu-satunya
 * s ≡ nodeIndex (mod pool) di rentang (pos − pool/2, pos + pool/2].
 * Juga jalur terpendek untuk klik: |s − pos| ≤ pool/2.
 */
export function nodeSlot(nodeIndex: number, pos: number, pool: number): number {
  const half = pool / 2;
  const m = Math.floor((pos - half - nodeIndex) / pool) + 1;
  return nodeIndex + pool * m;
}

/** Slot semua node untuk posisi `pos`. */
export function nodeSlots(pos: number, pool: number): number[] {
  return Array.from({ length: pool }, (_, k) => nodeSlot(k, pos, pool));
}

/** Index produk (0..N-1) untuk sebuah slot. */
export function productIndexForSlot(slot: number, count: number): number {
  return mod(slot, count);
}

/** Index produk yang disorot untuk posisi `pos`. */
export function frontProductIndex(pos: number, count: number): number {
  return mod(Math.round(pos), count);
}

/** Sudut slot relatif jam 6 (derajat, di (−180, 180]). */
export function slotAngle(slot: number, pos: number, stepDeg: number): number {
  return (slot - pos) * stepDeg;
}

/** Nilai lapisan (opacity, scale, blur) untuk |θ|, linear per segmen. */
export function sampleLayer(absDeg: number): {
  opacity: number;
  scale: number;
  blur: number;
} {
  const frames = LAYER_KEYFRAMES;
  if (absDeg <= frames[0].deg) return frames[0];
  for (let i = 1; i < frames.length; i++) {
    const b = frames[i];
    if (absDeg <= b.deg) {
      const a = frames[i - 1];
      const t = (absDeg - a.deg) / (b.deg - a.deg);
      return {
        opacity: lerp(a.opacity, b.opacity, t),
        scale: lerp(a.scale, b.scale, t),
        blur: lerp(a.blur, b.blur, t),
      };
    }
  }
  return frames[frames.length - 1];
}

export interface NodeTransform {
  /** sin θ (−1..1). x = sin θ × R; caller mengalikan dengan R (px atau %). */
  sin: number;
  scale: number;
  opacity: number;
  /** Total blur (px), tabel + gerak. */
  blur: number;
  zIndex: number;
  /** |θ| ≥ HIDDEN_FROM_DEG → visibility hidden + pointer-events none. */
  hidden: boolean;
}

/**
 * Transform satu node pada sudut θ (derajat, relatif jam 6):
 * - x       = R · sin θ (sejajar mata: tanpa geser vertikal, y = 0)
 * - opacity, scale, blur dari LAYER_KEYFRAMES (|θ|); scale × homeScale,
 *   blur + motionBlur (0 semua kalau reduced motion)
 * - zIndex  = round(cos θ × 100)
 */
export function nodeTransform(
  angleDeg: number,
  opts: {
    homeScale: number;
    motionBlur: number;
    withBlur: boolean;
  },
): NodeTransform {
  const theta = (angleDeg * Math.PI) / 180;
  const absDeg = Math.abs(angleDeg);
  const layer = sampleLayer(absDeg);

  return {
    sin: Math.sin(theta),
    scale: layer.scale * opts.homeScale,
    opacity: layer.opacity,
    blur: opts.withBlur ? layer.blur + opts.motionBlur : 0,
    zIndex: Math.round(Math.cos(theta) * 100),
    hidden: absDeg >= HIDDEN_FROM_DEG,
  };
}

/** Blur gerak dari kecepatan putar (produk/detik). */
export function motionBlurForSpeed(speed: number): number {
  return Math.min(MOTION_BLUR_MAX_PX, Math.abs(speed) * MOTION_BLUR_PER_SPEED);
}

/** home_scale (persen, 50–100) → faktor skala. */
export function homeScaleFactor(homeScale: number): number {
  return Math.min(Math.max(homeScale, 50), 100) / 100;
}

/** Mask pudar tepi kiri/kanan panggung. */
export const STAGE_MASK = `linear-gradient(to right, transparent 0%, #000 ${MASK_FADE_RATIO * 100}%, #000 ${100 - MASK_FADE_RATIO * 100}%, transparent 100%)`;
