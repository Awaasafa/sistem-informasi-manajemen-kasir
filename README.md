# Sistem Informasi Manajemen Kasir

Aplikasi berbasis web untuk pengelolaan stok dan kategori produk serta pencatatan transaksi penjualan kasir secara *client-side* menggunakan SQLite (`sql.js`) dan penyimpanan lokal peramban (`localStorage`).

Proyek ini dikembangkan untuk memenuhi Ujian Akhir Semester (UAS) Mata Kuliah **Rekayasa Perangkat Lunak**, Program Studi **S1 Sistem Informasi**, Jurusan **Teknologi Informasi**, Fakultas Teknik, **Universitas Tadulako** dengan topik *Pengembangan & Implementasi CI/CD Aplikasi Sistem Informasi Manajemen Kasir*.

---

## Disusun Oleh

**Kelompok 1** — Program Studi S1 Sistem Informasi, Jurusan Teknologi Informasi, Fakultas Teknik, Universitas Tadulako

- Salwa Shafa Salsabila (F5212510003)
- Naila Nurul Lathifah (F5212510010)
- Aditya Eka Kumara (F5212510019)
- Saiful (F5212510026)
- Inayah Alghoni Wahyudin Abdeli (F5212510033)
- Zalfa Afiah Syuhlah (F5212520037)
- Sitti Naila Novanas Tombili (F5212520038)

---

## Fitur Utama

- **Manajemen Produk & Kategori (CRUD)**
  - Menambahkan produk baru lengkap dengan pilihan kategori (**Makanan**, **Minuman**, **Snack**, **Lainnya**), harga, dan jumlah stok.
  - Validasi input ketat: nama produk bersifat unik dan wajib mengandung minimal satu huruf (`/\p{L}/u`), serta pembatasan karakter non-angka (`e`, `+`, `-`, `.`, `,`) dan batas panjang digit pada kolom harga dan stok.
  - Memperbarui data produk yang sudah ada (termasuk perubahan kategori, harga, dan stok) melalui form edit terintegrasi.
  - Inisialisasi otomatis 10 data produk awal (*seeding*) beserta kategorinya saat database pertama kali dijalankan.
- **Transaksi Penjualan & Keranjang Belanja**
  - Pemilihan produk yang tersedia (`stok > 0`) dengan tampilan label kategori pada daftar pilihan, serta validasi agar jumlah pembelian tidak melebihi stok tersisa.
  - Penggabungan otomatis item yang sama di dalam keranjang serta penghapusan item tertentu dari keranjang.
  - Perhitungan otomatis subtotal per item, total belanja dalam format Rupiah (`IDR`), serta kalkulasi kembalian dan status kecukupan pembayaran secara *real-time* melalui modul logika terpisah (`js/kasir_logic.js`).
  - Pemrosesan pembayaran berbasis transaksi SQL (`BEGIN TRANSACTION`, `COMMIT`, `ROLLBACK`) yang memvalidasi ketersediaan stok akhir, menyimpan data ke tabel `transaksi` dan `detail_transaksi`, serta memotong stok produk secara otomatis.
- **Antarmuka Modern & Pop-up Kustom**
  - Desain responsif dua kolom (untuk layar desktop) dan satu kolom (untuk tablet/mobile) dengan label *badge* kategori produk.
  - Menggunakan dialog modal pop-up kustom (`bukaPopup`, `tampilPesan`, `tampilKonfirmasi`) yang mendukung tombol *Escape* sebagai pengganti `alert()` dan `confirm()` bawaan peramban.
- **Persistensi Data Lokal**
  - Menggunakan `sql.js` (SQLite WebAssembly) yang diekspor dalam format Base64 ke `localStorage` (`kasir_db_v1`) sehingga data tetap tersimpan meskipun halaman dimuat ulang.

---

## Teknologi yang Digunakan

- **Frontend:** HTML5, CSS3 (Google Fonts *Poppins*, CSS Grid, Responsive Layout, Badge Kategori & Custom Modal Pop-up), Vanilla JavaScript (ES6+)
- **Database:** SQLite via [`sql.js` v1.10.3](https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js) + `localStorage`
- **Testing & CI/CD:** Node.js (`assert`), GitHub Actions

---

## Struktur Direktori

```text
sistem-informasi-manajemen-kasir/
├── .github/
│   └── workflows/
│       └── ci.yml          # Konfigurasi pipeline CI GitHub Actions
├── database/
│   └── schema.sql          # Skema tabel SQLite (produk, transaksi, detail_transaksi)
├── js/
│   ├── app.js              # Logika antarmuka (DOM), CRUD produk, modal pop-up, dan transaksi
│   ├── db.js               # Inisialisasi sql.js, helper query/execute, dan penyimpanan localStorage
│   └── kasir_logic.js      # Logika murni kasir (UMD: kompatibel untuk Browser & Node.js)
├── tests/
│   └── kasir.test.js       # Unit test logika kasir menggunakan Node.js assert
├── index.html              # Halaman utama antarmuka aplikasi kasir
├── style.css               # Styling, tata letak responsif, badge kategori, dan modal pop-up
└── README.md               # Dokumentasi proyek
```

---

## Skema Basis Data

Basis data SQLite dikonfigurasi dengan `PRAGMA foreign_keys = ON;` dan terdiri dari tiga tabel utama yang didefinisikan pada `database/schema.sql` serta `js/db.js`:

1. **`produk`**: Menyimpan `id` (Primary Key, Autoincrement), `nama` (Unique, Not Null), `kategori` (Not Null), `harga` (`>= 0`), dan `stok` (`>= 0`).
2. **`transaksi`**: Menyimpan `id` (Primary Key, Autoincrement), `tanggal` (otomatis waktu lokal), `total`, `bayar`, dan `kembalian`.
3. **`detail_transaksi`**: Menyimpan `id` (Primary Key, Autoincrement), `transaksi_id` (Foreign Key ke `transaksi.id`), `produk_id` (Foreign Key ke `produk.id`), `jumlah` (`> 0`), dan `subtotal`.

---

## Cara Menjalankan Aplikasi

1. **Clone repositori ini:**
   ```bash
   git clone https://github.com/Awaasafa/sistem-informasi-manajemen-kasir.git
   cd sistem-informasi-manajemen-kasir
   ```
2. **Jalankan di peramban (browser):**
   - Buka berkas `index.html` secara langsung di peramban modern (Chrome, Edge, Firefox) atau gunakan ekstensi **Live Server** di Visual Studio Code.
   - Pastikan perangkat terhubung ke internet pada pemuatan awal untuk memuat pustaka `sql-wasm.js` dan font *Poppins* dari CDN.
3. **Menjalankan pengujian unit secara lokal (opsional):**
   ```bash
   node tests/kasir.test.js
   ```

---

## Pengujian & Implementasi CI/CD

Proyek ini memisahkan logika bisnis murni ke dalam modul `js/kasir_logic.js` menggunakan pola *Universal Module Definition* (UMD) sehingga dapat diekspor ke lingkungan **Node.js** (`module.exports`) sekaligus diakses oleh browser melalui objek global `window.Kasir`.

Alur *Continuous Integration* (CI) dikonfigurasi melalui **GitHub Actions** (`.github/workflows/ci.yml`) yang berjalan otomatis pada setiap `push` ke cabang `main`, `setup/struktur-awal`, `fitur/*`, serta pada `pull_request` ke `main`:

1. Melakukan checkout repositori dan menyiapkan lingkungan **Node.js v20**.
2. Memverifikasi kelengkapan berkas inti aplikasi (`index.html`, `style.css`, `js/db.js`, `js/kasir_logic.js`, `js/app.js`, dan `database/schema.sql`).
3. Menjalankan unit test pada `tests/kasir.test.js` menggunakan modul bawaan `assert` untuk menguji:
   - Penambahan item ke daftar dan penggabungan otomatis produk duplikat (*case-insensitive*).
   - Perhitungan total belanja (`hitungTotal`) dan uang kembalian (`hitungKembalian`).
   - Penghapusan item dari daftar (`hapusItem`).
   - Validasi input kosong maupun nilai negatif (`assert.throws`).

---

## Repositori Proyek

- **GitHub:** [Awaasafa/sistem-informasi-manajemen-kasir](https://github.com/Awaasafa/sistem-informasi-manajemen-kasir)