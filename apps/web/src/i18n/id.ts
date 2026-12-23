/**
 * Dictionary Bahasa Indonesia — sumber BENTUK dictionary.
 *
 * `Dictionary` diturunkan dari objek ini (tanpa `as const`, jadi tiap nilai
 * bertipe `string` / signature fungsi, bukan literal). en.ts wajib bertipe
 * `Dictionary`: key yang kurang atau berlebih di sana menjadi error
 * TypeScript, sementara isinya bebas berbeda.
 *
 * Nilai berparameter ditulis sebagai fungsi, mis. `cart(count)`.
 *
 * TIDAK diterjemahkan (jangan masukkan ke sini): "Velcro Ethereal", nama
 * produk / koleksi / kategori, kurir, metode bayar, ukuran, nomor order.
 */
export const id = {
  header: {
    contact: "Kontak",
    cart: (count: number) => (count > 0 ? `Keranjang, ${count} item` : "Keranjang"),
    shopClosedLabel: "Shop sedang dikembangkan",
    shopClosedTitle: "Segera Hadir",
    shopClosedMessage: "Halaman shop sedang dalam pengembangan. Segera hadir.",
    openMenu: "Buka menu",
    closeMenu: "Tutup menu",
  },
  collections: {
    label: "Koleksi",
    openCategories: "Buka kategori Koleksi",
    closeCategories: "Tutup kategori Koleksi",
  },
  localeSwitcher: {
    label: "Pilih bahasa",
  },
};

export type Dictionary = typeof id;
