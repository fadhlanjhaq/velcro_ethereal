# Email transaksional order (Resend)

Status: diimplementasikan, menunggu migrasi + env di production.
Terkait: [payments-midtrans.md](payments-midtrans.md) §1.5 (webhook sinkron),
[shipping-biteship.md](shipping-biteship.md) §1.10 (booking manual tanpa queue),
[BACKLOG.md](../BACKLOG.md) blok A butir 5.

## 1. Tujuan

Pembeli dan admin mendapat kabar lewat email pada dua momen penting order:
saat order dibuat (menunggu pembayaran) dan saat pembayaran lunas. Dikirim
lewat Resend dari domain `velcroethereal.com` yang sudah terverifikasi.

## 2. Tiga email dan pemicunya

| Email | Penerima | Pemicu | Kode |
|---|---|---|---|
| Instruksi bayar | pembeli (`orders.guest_email`) | order baru berhasil dibuat di `POST /api/orders`, setelah transaksi commit. Tidak dikirim di jalur idempotency replay. | `OrderController::store` → `OrderMailService::sendPaymentInstruction` → `PaymentInstructionMail` |
| Konfirmasi lunas | pembeli | transisi PERTAMA payment ke paid (settlement / capture+accept) di webhook Midtrans, setelah transaksi commit | `MidtransWebhookController::handle` → `sendPaymentConfirmed` → `PaymentConfirmedMail` |
| Notifikasi admin | `ORDER_NOTIFY_EMAIL` | sama dengan konfirmasi lunas | `sendAdminPaidNotification` → `NewPaidOrderAdminMail` |

Isi email instruksi bayar: info VA / QRIS belum ada saat order dibuat (baru
muncul setelah pembeli memilih metode di Snap). Karena itu email berisi tombol
"Bayar Sekarang" ke `payments.redirect_url` (halaman pembayaran Snap). Untuk
itu `MidtransService` memakai `Snap::createTransaction()` (token +
redirect_url), bukan `Snap::getSnapToken()`. Endpoint Midtrans-nya sama, dan
kontrak response `POST /api/orders` ke frontend tidak berubah (tetap
`order_number`, `snap_token`, `gross_amount`).

Parameter `expiry` / `enabled_payments` sengaja TIDAK ditambahkan. Masa bayar
mengikuti default Midtrans; email hanya menyebut bahwa batas waktu tertera di
halaman pembayaran. Kalau `redirect_url` kosong, tombol diganti kalimat
"selesaikan pembayaran melalui halaman checkout".

## 3. Sinkron, setelah commit

- Production belum punya queue worker (`docker-compose.prod.yml` hanya `web,
  api, db, redis, proxy`), sementara `docker-compose.yml` memaksa
  `QUEUE_CONNECTION=redis`. Email yang di-queue akan menumpuk di redis dan
  tidak pernah terkirim. Karena itu Mailable di `app/Mail` sengaja TIDAK
  `ShouldQueue`.
- Menambah container worker belum layak: VPS 957 Mi RAM, batas memori
  service sudah ±780m.
- Email dikirim SETELAH `DB::transaction` selesai, tidak di dalamnya.
  Alasannya: (a) email tidak boleh terkirim untuk data yang lalu di-rollback,
  (b) kegagalan Resend tidak boleh me-rollback pembayaran / potong stok.
- `OrderMailService` menangkap semua `Throwable`, mencatat `Log::error`
  (dengan `order_number` dan pesan error), dan tidak melempar ulang. Response
  checkout tetap 201 dan response webhook tetap 200. Ketiga email independen.
- Konsekuensi: request checkout dan webhook menunggu panggilan HTTP ke Resend
  (biasanya < 1 detik). Kalau worker queue sudah ada, pindahkan pengiriman ke
  queue dengan `afterCommit`.

## 4. Kolom penanda (tabel `payments`)

| Kolom | Arti |
|---|---|
| `redirect_url` | tautan halaman pembayaran Snap |
| `instruction_email_sent_at` | email instruksi bayar terkirim |
| `paid_email_sent_at` | email konfirmasi lunas terkirim |
| `admin_notified_at` | email notifikasi admin terkirim |

Aturan: marker kosong → kirim → isi marker. Marker diisi HANYA setelah kirim
berhasil. Kalau sudah terisi, email itu tidak dikirim lagi. Null berarti
belum pernah terkirim (termasuk gagal), jadi bisa dicari untuk kirim ulang
manual. Order lama (sebelum migrasi) punya semua kolom null dan
`redirect_url` null; tidak di-backfill.

Webhook hanya memanggil email lunas saat `$firstTransitionToPaid` bernilai
true. Notifikasi Midtrans yang diulang tidak memicu kirim ulang otomatis,
jadi email yang gagal harus dikirim ulang manual (mis. lewat tinker:
`app(App\Services\OrderMailService::class)->sendPaymentConfirmed($order)`;
marker mencegah duplikat).

## 5. Tidak memakai observer / event

Admin bisa mengubah `orders.status` manual di Filament (EditOrder). Observer
"status berubah jadi paid" akan mengirim email lunas palsu untuk perubahan
manual. Karena itu email dipicu eksplisit dari dua titik yang hanya dilalui
alur pembayaran sungguhan: `OrderController::store` dan webhook Midtrans.

## 6. Bahasa

- Semua teks email (subject, judul, paragraf, label) ada di
  `apps/api/lang/{id,en}/emails.php` (key harus sama), dipanggil lewat `__('emails.…')`. Template
  di `resources/views/emails` tidak berisi teks hardcode.
- `OrderMailService` memasang locale eksplisit per email, tidak bergantung
  pada `APP_LOCALE` maupun locale request:
  - email pembeli memakai `orders.locale` (bahasa storefront saat checkout;
    null dianggap `id`), termasuk yang dipicu webhook;
  - email admin selalu `id`.
- Untuk order `en`, tautan "Pay Now" ditambah `language=en` (opsi resmi Snap
  Redirect) saat email dirender; `payments.redirect_url` tidak diubah.

## 7. Tampilan

Satu layout (`emails/layout.blade.php`) untuk ketiga email: table-based, CSS
inline, maks 600px. Wordmark teks "VELCRO ETHEREAL" (tanpa gambar). Warna
#1C1712, #B8935A, #44543A, #F3EDE1. Heading 'Cormorant Garamond', Georgia,
serif; body Arial, Helvetica, sans-serif. Footer: brand, tautan website
(`config('app.url')`), "Balas email ini bila ada pertanyaan". Tanpa gambar
produk.

### 7.1 HTML + plain text

Setiap email dikirim sebagai `multipart/alternative`: bagian text/html dan
text/plain (`Content(view: …, text: …)` di tiap Mailable). Alasannya: tes
pertama lolos SPF/DKIM/DMARC tetapi masuk Spam Gmail, dan email HTML-only
adalah salah satu sinyal spam yang umum.

- View teks: `resources/views/emails/orders/*-text.blade.php`, partial bersama
  di `resources/views/emails/partials/text/` (header, footer, section-title,
  order-number, items, shipping).
- Isi dan urutan informasi sama dengan versi HTML, memakai data yang sama
  dari `OrderMailable::orderViewData()` dan string yang sama dari
  `lang/id/emails.php` (plus label `*_label` untuk baris di atas URL).
- Tombol diganti URL mentah di baris tersendiri. Bila URL tidak ada, perilaku
  sama dengan HTML (kalimat alternatif di email instruksi; tautan admin tidak
  ditampilkan).
- Output memakai `{!! !!}` supaya `&` di URL tidak menjadi `&amp;`. Datanya
  dari DB/config internal, dan bagian ini bukan HTML.
- Directive Blade di view teks ditulis di kolom 0, dan komentar Blade ditutup
  di baris yang sama dengan konten pertama, supaya tidak muncul spasi atau
  baris kosong nyasar.

### 7.2 Tanpa Google Fonts

Tag `<link>` ke `fonts.googleapis.com` dihapus dari layout. Kebanyakan klien
email (Gmail, Outlook) mengabaikan stylesheet eksternal, jadi link itu tidak
memberi manfaat tampilan, sementara resource eksternal yang tidak perlu ikut
menambah sinyal spam. `font-family` inline tetap 'Cormorant Garamond',
Georgia, serif: klien yang punya fontnya terpasang memakainya, sisanya jatuh
ke Georgia.

## 8. Env yang dibutuhkan (nama saja)

- `MAIL_MAILER` (`resend` di production, `log` untuk tes lokal)
- `RESEND_API_KEY` (dibaca transport lewat `services.resend.key`)
- `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`
- `MAIL_REPLY_TO_ADDRESS`, `MAIL_REPLY_TO_NAME` (opsional; kosong = tanpa Reply-To)
- `ORDER_NOTIFY_EMAIL` (kosong = email admin dilewati dengan warning). Bukan
  `ADMIN_EMAIL`: itu daftar akses panel `/admin`.
- `APP_URL` (sudah ada; dipakai tautan website di footer)

Package: `resend/resend-php` (dibutuhkan transport `resend` bawaan Laravel).
