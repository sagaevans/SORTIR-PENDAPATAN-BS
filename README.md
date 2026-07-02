# SORTIR-PENDAPATAN-BS

Aplikasi web statis (berbasis *Client-Side*) untuk memproses, mengelompokkan, dan merekap data penjualan dari file raw Excel/CSV secara otomatis berdasarkan aturan kategori kata kunci yang spesifik.

Aplikasi ini dibangun tanpa menggunakan *backend* atau *database server*, menjadikannya sangat cepat, ringan, dan **100% aman** karena data rahasia perusahaan tidak pernah diunggah ke internet (diproses langsung di memori browser pengguna).

## ✨ Fitur Utama

1. **Pemrosesan Data Otomatis:** Otomatis membaca data mentah dari Excel, mengelompokkan berdasarkan *Jenis Pendapatan* (Utama/Lain-lain) dan *Kategori Produk*, serta menyisipkan baris **Subtotal** dan **Grand Total** secara dinamis.
2. **Sistem Kategori Pintar (Smart Sorting Logic):** Aplikasi menggunakan algoritma pengurutan berdasarkan *panjang karakter* (Longest String First). Frasa spesifik seperti `"CTL ULIR"` akan dideteksi lebih dulu daripada `"ULIR"`. Ini menjamin 100% tidak ada data yang bocor atau bertabrakan antar kategori.
3. **Database Kategori Dinamis:** Dilengkapi halaman Admin (`admin.html`) untuk menambah, menghapus, dan mereset aturan kata kunci klasifikasi data menggunakan `localStorage` browser.
4. **Export to Excel:** Hasil olahan data di-render ke dalam tabel HTML yang rapi dan dapat langsung diunduh kembali ke format `.xlsx`.

## 🛠️ Teknologi yang Digunakan

* **HTML5 & CSS3:** Struktur dan antarmuka pengguna.
* **Vanilla JavaScript (ES6):** Logika pemrosesan data murni tanpa framework (React/Vue).
* **SheetJS (xlsx.full.min.js):** Library pihak ketiga untuk membaca dan menulis file Excel (`.xlsx`, `.csv`).
* **Web Storage API (`localStorage`):** Untuk menyimpan database aturan kategori di sisi klien.

## 📂 Struktur File

* `index.html` : Halaman utama pengguna untuk *upload*, *preview*, dan *download* data.
* `script.js` : Otak pemrosesan data (Extract, Transform, Load) dan algoritma *Smart Sorting*.
* `admin.html` : Halaman antarmuka manajemen "Database" aturan kategori.
* `admin.js` : Logika *CRUD* untuk menyimpan dan memanipulasi aturan ke dalam `localStorage`.

## 🚀 Cara Penggunaan

1. Akses halaman utama (`index.html`).
2. Klik tombol **Upload File** dan pilih file Excel mentah Anda.
3. Klik **Proses & Ekstrak Data**.
4. Cek *preview* tabel di bagian bawah. Jika sudah sesuai, klik tombol **Download File Excel (.xlsx)**.

## ⚠️ Panduan Update Database Kategori (PENTING)

Perlu dicatat bahwa penambahan kategori melalui halaman `admin.html` **hanya tersimpan secara lokal di browser komputer tersebut (via localStorage)**. 

Jika aplikasi ini di-hosting di GitHub Pages dan Anda ingin **menambahkan aturan kategori secara permanen** (agar bisa diakses oleh semua perangkat secara *default*), Anda harus mengikuti *workflow* berikut:

1. Buka file `admin.js`.
2. Cari variabel array `const defaultRules = [ ... ]`.
3. Tambahkan objek kata kunci spesifik baru di dalamnya. Contoh: 
   `{ keyword: "BAJA RINGAN", kategori: "TRADING", jenis: "UTAMA" }`
4. Simpan (*Save*) perubahan pada file `admin.js`.
5. Lakukan `git commit` dan `git push` ke *repository* GitHub Anda.
6. (Opsional) Bagi pengguna yang sedang membuka web, klik tombol **Reset Default** di halaman `admin.html` agar browser menarik aturan terbaru dari `defaultRules` tersebut.

---
*Dibuat untuk otomatisasi laporan penjualan yang lebih efisien dan akurat.*
