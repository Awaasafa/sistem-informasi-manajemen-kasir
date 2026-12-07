# Sistem Informasi Manajemen Kasir

Aplikasi berbasis web untuk pengelolaan stok produk dan pencatatan transaksi penjualan kasir secara *client-side* menggunakan SQLite (`sql.js`) dan penyimpanan lokal peramban (`localStorage`).

Proyek ini dikembangkan untuk memenuhi Ujian Akhir Semester (UAS) Mata Kuliah **Rekayasa Perangkat Lunak**, Program Studi **S1 Sistem Informasi**, Jurusan **Teknologi Informasi**, Fakultas Teknik, **Universitas Tadulako** dengan topik *Pengembangan & Implementasi CI/CD Aplikasi Sistem Informasi Manajemen Kasir*.

---

## Disusun Oleh

**Kelompok 1** — Program Studi S1 Sistem Informasi, Jurusan Teknologi Informasi, Fakultas Teknik, Universitas Tadulako

* Salwa Shafa Salsabila (F5212510003)
* Naila Nurul Lathifah (F5212510010)
* Aditya Eka Kumara (F5212510019)
* Saiful (F5212510026)
* Inayah Alghoni Wahyudin Abdeli (F5212510033)
* Zalfa Afiah Syuhlah (F5212520037)
* Sitti Naila Novanas Tombili (F5212520038)

---

## Fitur Utama

* **Manajemen Produk (CRUD)**
  * Menambahkan produk baru lengkap dengan validasi nama unik, harga, dan jumlah stok.
  * Memperbarui data produk yang sudah ada serta menghapus produk dari daftar.
  * Inisialisasi otomatis 10 data produk awal (*seeding*) saat database pertama kali dijalankan.
* **Transaksi Penjualan & Keranjang Belanja**
  * Pemilihan produk yang tersedia (stok > 0) dan validasi agar jumlah pembelian tidak melebihi stok tersisa.
  * Perhitungan otomatis subtotal per item, total belanja dalam format Rupiah (`IDR`), serta kalkulasi kembalian secara *real-time*.
  * Pemrosesan pembayaran berbasis transaksi SQL (`BEGIN TRANSACTION`, `COMMIT`, `ROLLBACK`) yang otomatis menyimpan riwayat transaksi dan memotong stok produk.
* **Persistensi Data Lokal**
  * Menggunakan `sql.js` (SQLite WebAssembly) yang diekspor ke `localStorage` (`kasir_db_v1`) sehingga data tetap tersimpan meskipun halaman dimuat ulang.

---

## Teknologi yang Digunakan

* **Frontend:** HTML5, CSS3 (Google Fonts *Poppins*, CSS Grid & Responsive Layout), Vanilla JavaScript (ES6+)
* **Database:** SQLite via [`sql.js` v1.10.3](https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js) + `localStorage`
* **Testing & CI/CD:** Node.js (`assert`), GitHub Actions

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
│   ├── app.js              # Logika antarmuka, CRUD produk, keranjang, dan transaksi
│   └── db.js               # Inisialisasi sql.js, helper query/execute, dan penyimpanan localStorage
├── tests/
│   └── kasir.test.js       # Unit test logika kasir menggunakan Node.js assert
├── index.html              # Halaman utama antarmuka aplikasi kasir
├── style.css               # Styling dan tata letak responsif aplikasi
└── README.md               # Dokumentasi proyek
```

---

## Skema Basis Data

Basis data terdiri dari tiga tabel utama yang didefinisikan pada `database/schema.sql` dan `js/db.js`:

1. **`produk`**: Menyimpan `id`, `nama` (unik), `harga`, dan `stok`.
2. **`transaksi`**: Menyimpan `id`, `tanggal`, `total`, `bayar`, dan `kembalian`.
3. **`detail_transaksi`**: Menyimpan relasi `transaksi_id` dan `produk_id` beserta `jumlah` dan `subtotal`.

---

## Cara Menjalankan Aplikasi

1. **Clone repositori ini:**
   ```bash
   git clone https://github.com/Awaasafa/sistem-informasi-manajemen-kasir.git
   cd sistem-informasi-manajemen-kasir
   ```
2. **Jalankan di peramban (browser):**
   * Buka berkas `index.html` secara langsung di peramban modern (Chrome, Edge, Firefox) atau gunakan ekstensi **Live Server** di Visual Studio Code.
   * Pastikan perangkat terhubung ke internet pada pemuatan awal untuk memuat pustaka `sql-wasm.js` dan font dari CDN.

---

## Pengujian & Implementasi CI/CD

Proyek ini dilengkapi alur *Continuous Integration* (CI) melalui **GitHub Actions** (`.github/workflows/ci.yml`) yang berjalan otomatis pada setiap `push` ke cabang `main`, `setup/struktur-awal`, maupun `fitur/*`, serta pada `pull_request` ke `main`.

Tahapan yang dijalankan pada pipeline CI:
1. Melakukan checkout repositori dan menyiapkan lingkungan **Node.js v20**.
2. Memverifikasi kelengkapan berkas inti aplikasi.
3. Menjalankan unit test logika kasir menggunakan perintah:
   ```bash
   node tests/kasir.test.js
   ```

> **Catatan Teknis pada Repositori:** Pada konfigurasi `.github/workflows/ci.yml` dan `tests/kasir.test.js`, jalur berkas JavaScript saat ini masih mereferensikan `app.js` di direktori root (`test -f app.js` dan `require("../app.js")`), sedangkan berkas skrip berada di dalam folder `js/app.js`. Sesuaikan jalur tersebut menjadi `js/app.js` dan pisahkan ekspor fungsi murni jika ingin workflow GitHub Actions berjalan hijau (*passing*) tanpa galat path/DOM.

---

## Repositori Proyek

* **GitHub:** [Awaasafa/sistem-informasi-manajemen-kasir](https://github.com/Awaasafa/sistem-informasi-manajemen-kasir)