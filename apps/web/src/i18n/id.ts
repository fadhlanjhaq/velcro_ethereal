/**
 * Dictionary Bahasa Indonesia — sumber BENTUK dictionary.
 *
 * `Dictionary` diturunkan dari objek ini (tanpa `as const`, jadi tiap nilai
 * bertipe `string` / signature fungsi, bukan literal). en.ts wajib bertipe
 * `Dictionary`: key yang kurang atau berlebih di sana menjadi error
 * TypeScript, sementara isinya bebas berbeda.
 *
 * Nilai berparameter ditulis sebagai fungsi, mis. `cart(count)`.
 * Dikelompokkan per bagian situs (meta, header, footer, shop, checkout, ...).
 *
 * TIDAK diterjemahkan (jangan masukkan ke sini): "Velcro Ethereal", nama
 * produk / koleksi / kategori, kurir, metode bayar, ukuran, nomor order, serta
 * teks brand yang tetap Inggris di kedua bahasa ("Heritage Collection",
 * "Craftsmanship", "Limited Production", "Drag", dst.) dan konten CMS.
 */
export const id = {
  /** Teks umum yang dipakai lintas halaman. */
  common: {
    /** Jumlah barang, mis. "2 item". */
    items: (count: number) => `${count} item`,
    orderNumber: "Nomor Order",
    /** Estimasi pengiriman dalam hari: "1 hari" / "1–2 hari". */
    etdDays: (min: number, max: number) =>
      min === max ? `${min} hari` : `${min}–${max} hari`,
    etdUnavailable: "Estimasi tidak tersedia",
    tryAgain: "Coba lagi",
  },

  /** Judul tab & description (generateMetadata). */
  meta: {
    siteDescription:
      "Velcro Ethereal — koleksi jaket heritage dengan bordir artisanal. Warisan yang dirancang untuk abadi.",
    cartTitle: "Velcro Ethereal — Keranjang",
    checkoutTitle: "Velcro Ethereal — Checkout",
    paymentTitle: "Velcro Ethereal — Pembayaran",
    successTitle: "Velcro Ethereal — Pesanan Dikonfirmasi",
    shopTitle: "Velcro Ethereal — Koleksi",
    shopDescription:
      "Katalog lengkap Heritage Collection — jaket dengan bordir artisanal.",
    categoryNotFoundTitle: "Kategori Tidak Ditemukan — Velcro Ethereal",
    categoryDescription: (name: string) => `Koleksi ${name} Velcro Ethereal.`,
    productNotFoundTitle: "Produk Tidak Ditemukan — Velcro Ethereal",
    shopClosedTitle: "Velcro Ethereal — Shop Segera Hadir",
    shopClosedDescription:
      "Halaman shop Velcro Ethereal sedang dalam pengembangan.",
    contactTitle: "Velcro Ethereal — Kontak",
    contactDescription:
      "Hubungi Velcro Ethereal — WhatsApp, email, dan kanal resmi lainnya.",
  },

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

  footer: {
    tagline: "Pakaian bordir tangan — warisan yang dijahit untuk melampaui musim.",
    instagramLabel: "Instagram Velcro Ethereal (buka di tab baru)",
    collectionsHeading: "Koleksi",
    aboutHeading: "Tentang",
    philosophy: "Filosofi Brand",
    newsletterHeading: "Kabar Rilis Terbatas",
    newsletterThanks: "Terima kasih! Kami akan mengabari saat rilis berikutnya.",
    emailLabel: "Alamat email",
    emailPlaceholder: "email@anda.com",
    submit: "Kirim",
    /** Lanjutan "Limited Production —" (bagian itu tetap Inggris). */
    numbered: "Setiap piece bernomor.",
  },

  whatsapp: {
    floatingLabel: "Hubungi kami via WhatsApp (buka di tab baru)",
  },

  /** Halaman /shop-segera. */
  shopClosed: {
    eyebrow: "Segera Hadir",
    heading: "Halaman shop sedang dikembangkan.",
    body: "Kami sedang menyiapkan sistem pembayaran agar belanja Anda aman dan nyaman. Sementara itu, silakan menjelajahi koleksi kami atau hubungi kami untuk informasi lebih lanjut.",
    backHome: "Kembali ke Beranda",
    contactUs: "Hubungi Kami",
  },

  /** Halaman /kontak (label saja; isi kontak dari CMS). */
  contact: {
    eyebrow: "Kontak",
    heading: "Mari berbincang.",
    intro:
      "Pertanyaan seputar koleksi, pemesanan khusus, atau kolaborasi — kami senang mendengarnya.",
    address: "Alamat",
    viewMap: "Lihat di Google Maps",
    email: "Email",
    phone: "Telepon",
    chatWhatsapp: "Chat via WhatsApp",
    channels: "Kanal Resmi",
  },

  /** Katalog /shop & /shop/category/[slug]. */
  shop: {
    eyebrow: "Koleksi",
    description:
      "Jaket dengan bordir artisanal — setiap motif diproduksi dalam jumlah terbatas.",
    filterLabel: "Filter kategori",
    filterAll: "Semua",
    photoComingSoon: "Foto segera hadir",
  },

  /** Detail produk + galeri / lightbox. */
  product: {
    backToCollection: "Kembali ke Koleksi",
    galleryLabel: (name: string) => `Galeri foto ${name}`,
    lightboxLabel: (name: string) => `Foto ${name}`,
    slideLabel: (index: number, total: number) => `${index} dari ${total}`,
    photoAlt: (name: string, index: number) => `${name} — foto ${index}`,
    enlargePhoto: (index: number) => `Perbesar foto ${index}`,
    showPhoto: (index: number) => `Tampilkan foto ${index}`,
    previousPhoto: "Foto sebelumnya",
    nextPhoto: "Foto berikutnya",
    closeLightbox: "Tutup",
  },

  /** Pilih ukuran + tambah ke keranjang (detail produk & panel beranda). */
  purchase: {
    size: "Ukuran",
    soldOutTitle: "Stok habis",
    stockTitle: (stock: number) => `Stok: ${stock}`,
    allSizesSoldOut: "Semua ukuran sedang habis.",
    soldOut: "Stok Habis",
    addToCart: "Tambah ke Keranjang",
    add: "Tambah",
    selectSizeFirst: "Pilih ukuran terlebih dahulu.",
    addedToCart: "✓ Ditambahkan ke keranjang.",
    added: "✓ Ditambahkan",
    viewCart: "Lihat keranjang →",
    viewDetails: "Lihat detail produk →",
    viewProduct: "Lihat Produk",
  },

  /** Section koleksi & panggung cincin di beranda. */
  home: {
    collectionEyebrow: "Koleksi",
    viewFullCollection: "Lihat Koleksi Lengkap",
    stageLabel: "Koleksi pilihan",
    previousProduct: "Produk sebelumnya",
    nextProduct: "Produk berikutnya",
    selectionHeading: "Pilihanmu",
    selectionEmpty: "Belum ada pilihan. Pilih ukuran lalu tekan Tambah.",
    removeItem: (name: string, size: string) => `Hapus ${name} ukuran ${size}`,
    showLess: "Sembunyikan",
    moreItems: (count: number) => `+${count} lainnya`,
    subtotal: "Subtotal",
    checkout: (count: number) => `Checkout (${count})`,
    craftMoodAlt: "Suasana koleksi Velcro Ethereal",
    craftTextureAlt: "Detail tekstur rajut",
  },

  cart: {
    title: "Keranjang",
    empty: "Keranjang kamu masih kosong.",
    explore: "Jelajahi Koleksi",
    size: (size: string) => `Ukuran ${size}`,
    decrease: "Kurangi jumlah",
    increase: "Tambah jumlah",
    remove: "Hapus",
    subtotal: (items: string) => `Subtotal (${items})`,
    shippingNote: "Ongkir dihitung di langkah berikutnya.",
    checkout: "Checkout",
    notSaved:
      "Keranjang tidak tersimpan permanen dan akan kosong setelah halaman di-refresh.",
  },

  checkout: {
    title: "Checkout",
    empty: "Tidak ada item untuk di-checkout.",
    shippingAddress: "Alamat Pengiriman",
    recipientName: "Nama Penerima",
    recipientNamePlaceholder: "Masukkan nama lengkap Anda",
    email: "Email",
    emailPlaceholder: "nama@domain.com",
    phone: "Nomor Telepon",
    phonePlaceholder: "+62 8...",
    area: "Area Tujuan",
    areaPlaceholder: "Ketik kecamatan, kota, atau kode pos",
    areaPostalCode: (code: string) => `Kode pos ${code}`,
    areaMinChars: (min: number) => `Ketik minimal ${min} huruf untuk mencari.`,
    areaChoose: "Pilih salah satu area dari daftar.",
    areaSearching: "Mencari area…",
    areaNotFound: "Area tidak ditemukan. Coba kata kunci lain.",
    areaResultsLabel: "Hasil pencarian area",
    addressDetail: "Alamat Detail",
    addressDetailPlaceholder: "Nama jalan, nomor rumah, RT/RW, patokan",
    courierNote: "Catatan untuk Kurir (opsional)",
    courierNotePlaceholder: "Mis. titip ke satpam, pagar hitam",
    shippingMethod: "Pilih Metode Pengiriman",
    servicesAvailable: (count: number) => `${count} Layanan Tersedia`,
    etdNote: "Estimasi dihitung sejak paket diserahkan ke kurir.",
    selectAreaFirst: "Pilih area tujuan untuk melihat pilihan pengiriman.",
    loadingOptions: "Memuat pilihan pengiriman",
    noServices: "Belum ada layanan pengiriman ke area ini.",
    courierOptions: "Pilihan kurir pengiriman",
    cheapest: "Termurah",
    fastest: "Tercepat",
    orderSummary: "Ringkasan Pesanan",
    secureEncryption: "Enkripsi 256-bit Aman",
    authenticity: "Garansi Keaslian 100%",
    total: "Total",
    viewSummary: (items: string) => `Lihat ringkasan (${items})`,
    closeSummary: "Tutup ringkasan",
    packagingNote:
      "Setiap busana dikemas eksklusif dengan kotak premium, dust bag tahan debu, dan sertifikat nomor seri autentik.",
    subtotal: (items: string) => `Subtotal (${items})`,
    shippingCost: "Biaya Pengiriman",
    serviceFee: "Biaya layanan",
    insurance: "Asuransi pengiriman",
    totalDue: "Total Tagihan",
    hintSelectService: "Pilih layanan pengiriman",
    hintSelectArea: "Pilih area tujuan",
    loadingRates: "Memuat ongkir…",
    processing: "Memproses…",
    continueToPayment: "Lanjut ke Pembayaran",
    addInsurance: "Tambah asuransi pengiriman",
    insuranceSelectService:
      "Pilih layanan pengiriman untuk melihat biaya asuransi.",
    insuranceUnavailable: "Tidak tersedia untuk layanan ini",
    insuranceCoverage: (amount: string) =>
      `Nilai pertanggungan ${amount}. Ketentuan klaim mengikuti kebijakan kurir.`,
    /** Validasi client — state menyimpan KEY-nya, teks dipilih saat render. */
    fieldErrors: {
      nameRequired: "Nama penerima wajib diisi.",
      emailRequired: "Email wajib diisi.",
      emailInvalid: "Format email tidak valid.",
      phoneRequired: "Nomor telepon wajib diisi.",
      areaRequired: "Pilih area tujuan dari daftar.",
      addressRequired: "Alamat detail wajib diisi.",
    },
    /** Fallback kalau backend tidak mengirim pesan siap tampil. */
    errors: {
      generic: "Terjadi kesalahan. Coba lagi sebentar.",
      tooManyRequests: "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.",
      areaSearchFailed: (status?: number) =>
        status ? `Gagal mencari area (HTTP ${status}).` : "Gagal mencari area.",
      ratesFailed: (status?: number) =>
        status
          ? `Gagal mengambil ongkir (HTTP ${status}).`
          : "Gagal mengambil ongkir.",
      orderFailed: (status: number) => `Gagal membuat order (HTTP ${status}).`,
    },
  },

  payment: {
    title: "Pembayaran",
    noSession: "Sesi pembayaran tidak ditemukan. Mulai lagi dari halaman checkout.",
    toCheckout: "Ke Checkout",
    configMissing: (envName: string) =>
      `Konfigurasi pembayaran belum lengkap: ${envName} belum di-set. Hubungi admin.`,
    totalDue: "Total tagihan",
    preparing: "Menyiapkan pembayaran…",
    windowOpen:
      "Jendela pembayaran Midtrans sedang terbuka. Selesaikan pembayaran di sana.",
    reopenPrompt: "Jendela tidak muncul? Buka lagi",
    notCompleted: "Pembayaran belum selesai.",
    reopen: "Buka lagi",
    backToCart: "← Kembali ke keranjang",
    errors: {
      paymentFailed: "Pembayaran gagal diproses.",
      scriptFailed: "Gagal memuat modul pembayaran. Periksa koneksi lalu coba lagi.",
      generic: "Terjadi kesalahan pada pembayaran.",
    },
  },

  success: {
    paidTitle: "Pesanan Berhasil!",
    paidBody: "Terima kasih. Pesananmu telah kami terima dan sedang kami siapkan.",
    pendingTitle: "Menunggu Pembayaran",
    pendingBody:
      "Pesananmu sudah tercatat. Selesaikan pembayaran sesuai instruksi sebelum batas waktu. Pesanan diproses setelah pembayaran kami terima.",
    keepOrderNumber:
      "Simpan nomor order ini. Status pembayaran diperbarui otomatis begitu Midtrans mengonfirmasi transaksi.",
    continuePayment: "Lanjutkan Pembayaran",
    continuePaymentHint:
      "Gunakan tombol ini untuk melihat kembali instruksi pembayaran selama batas waktu pembayaran belum lewat.",
    continueShopping: "Lanjut Belanja",
  },
};

export type Dictionary = typeof id;
