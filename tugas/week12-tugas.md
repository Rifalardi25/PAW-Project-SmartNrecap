### 1. Validasi Input Server-Side
#### Kondisi Sebelum Perbaikan (Baseline)
Pengujian dilakukan pada formulir **Input Transaksi Manual** (`POST /produk/tambah`) di halaman `/rekap` dengan melewati pembatasan atribut HTML melalui panel *Elements* pada browser DevTools.

**Skenario 1: Input Nilai Negatif (Menghapus atribut `min="1"`)**
<img width="960" height="600" alt="Screenshot 2026-12-07 103426" src="https://github.com/user-attachments/assets/3a747831-8e5d-4301-bdc6-087f2ab859a5" />

---
**Skenario 2: Input Kosong (Menghapus atribut `required`)**
<img width="1279" height="799" alt="image" src="https://github.com/user-attachments/assets/92e28b06-127a-4587-8483-349bcde2dc9f" />

---
**Skenario 3: Tipe Data Tidak Sesuai (Mengubah `type="number"` menjadi `type="text"`)**
<img width="1279" height="799" alt="image" src="https://github.com/user-attachments/assets/e3296093-ebcd-4134-bd16-89ed78c619fa" />

---
<img width="1279" height="799" alt="image" src="https://github.com/user-attachments/assets/9b0b2093-27b7-4e3e-935f-8a6eefca2557" />

**Analisis Singkat:**
* **Payload yang Digunakan:** `-20` (nilai numerik negatif), `""` (string kosong), dan `"contoh"` (string non-numerik pada kolom jumlah).
* **Hasil Pengamatan:** Ketika atribut HTML pembatas di *frontend* dihapus melalui DevTools, server menerima angka `-20` dan menyimpannya ke PostgreSQL (tercatat pada transaksi `#33`) sehingga **Saldo Stok Gudang** berubah menjadi `-20 Tong`. Pengiriman input kosong dikonversi menjadi `0` dan tersimpan pada transaksi `#34`, sedangkan pengiriman teks `"contoh"` memicu kegagalan konversi `NaN` pada basis data yang berujung galat server (`Gagal menyimpan data transaksi.`).
* **Status Keamanan:** **Masih Rentan**.
* **Alasan Teknis:** Validasi pada rute `POST /produk/tambah` selama ini hanya mengandalkan atribut HTML di sisi peramban (`required`, `min="1"`, `type="number"`). Di sisi *backend*, fungsi `tambahProduk` pada `controllers/homeController.js` langsung mengeksekusi `Number(jumlah)` tanpa memeriksa apakah input kosong, bernilai `NaN`, atau kurang dari sama dengan nol (`<= 0`).

---
### 2. Sanitasi Input (Input Sanitization)
#### Kondisi Sebelum Perbaikan (Baseline)
Pengujian dilakukan pada kolom **Keterangan** di formulir **Input Transaksi Manual** (`POST /produk/tambah`) untuk mengamati perlakuan server terhadap spasi berlebih dan simbol markup HTML sebelum data disimpan ke basis data.

**Skenario 1: Input dengan Spasi di Awal dan Akhir (`   Contoh   `)**
<img width="1279" height="799" alt="image" src="https://github.com/user-attachments/assets/4f9b7756-ce77-460c-9525-f1b9a46d0610" />

---
<img width="1279" height="799" alt="image" src="https://github.com/user-attachments/assets/b8fca7c5-d3cc-4c60-85af-1285e23b0db3" />

**Skenario 2: Input Mengandung Simbol Markup HTML (`<b>tes</b>`)**
<img width="1279" height="799" alt="image" src="https://github.com/user-attachments/assets/0e902398-b22b-4549-beed-cc15f22dbfc5" />

---
<img width="1279" height="799" alt="image" src="https://github.com/user-attachments/assets/b0c2205d-7550-49d9-96dc-ba1206cb2ad6" />

**Analisis Singkat:**
* **Payload yang Digunakan:** `"   Contoh Cuy   "` (string dengan spasi ekstra di awal dan akhir) serta `"<b>tes</b>"` (string yang memuat simbol markup HTML).
* **Hasil Pengamatan:** Setelah formulir dikirimkan dan diperiksa melalui DOM pada tabel riwayat transaksi, spasi di bagian depan dan belakang teks `"   Contoh Cuy   "` tidak dipangkas dan tetap tersimpan mentah ke dalam PostgreSQL (terlihat pada baris `#35`). Sementara itu, simbol markup pada `"<b>tes</b>"` juga tidak dihapus saat penyimpanan sehingga tetap tersimpan utuh sebagai string `<b>tes</b>` pada baris `#36`.
* **Status Keamanan:** **Masih Rentan (Belum Tersanitasi)**.
* **Alasan Teknis:** Pada berkas `controllers/homeController.js`, fungsi `tambahProduk` dan `updateProduk` langsung meneruskan nilai `req.body.keterangan` ke model Sequelize tanpa memanggil metode pemangkasan spasi seperti `.trim()` maupun pembersihan karakter khusus sebelum masuk ke basis data.

---
### 3. HTML Escaping
Pengujian dilakukan untuk memastikan mekanisme *output encoding* pada templat EJS (`views/rekap.ejs`) berjalan sebagaimana mestinya saat merender karakter khusus HTML maupun atribut *event handler* berbahaya dari basis data ke layar pengguna.

**Bukti Screenshot Pengujian HTML Escaping:**
<img width="1279" height="799" alt="image" src="https://github.com/user-attachments/assets/f353a287-dd0d-41f9-b5ac-3bf05dc80317" />

---
<img width="1279" height="799" alt="image" src="https://github.com/user-attachments/assets/896f2296-1969-4e88-880d-e479facc1920" />

**Analisis Singkat:**
* **Payload yang Digunakan:** `<b>apa gitu</b>` dan `<img src=x onerror=alert(1)>`.
* **Hasil Pengamatan:** Kedua payload yang disimpan ke basis data ditampilkan secara harfiah sebagai teks biasa (`<b>apa gitu</b>` dan `<img src=x onerror=alert(1)>`) di dalam tabel riwayat transaksi. Peramban tidak memformat tulisan menjadi huruf tebal maupun mengeksekusi popup `alert(1)` dari atribut `onerror`.
* **Status Keamanan:** **Aman**.
* **Alasan Teknis:** Seluruh templat tampilan pada aplikasi Smart Telurecap (termasuk `views/rekap.ejs` pada baris `<%= p.keterangan || '-' %>`) menggunakan tag keluaran *auto-escape* `<%= %>` milik EJS, bukan tag mentah `<%- %>`. Sintaks ini secara otomatis mengonversi karakter berbahaya seperti `<` dan `>` menjadi entitas HTML (`&lt;` dan `&gt;`), sehingga peramban memperlakukannya murni sebagai teks tampilan.

---
### 4. SQL Injection
**Catatan Cakupan Fitur:** Aplikasi **Smart Telurecap** saat ini belum memiliki fitur autentikasi pengguna (*login*) maupun kotak pencarian teks (*search*). Oleh karena itu, pengujian SQL Injection difokuskan pada titik masuk (*entry point*) yang berinteraksi langsung dengan kueri basis data PostgreSQL, yakni parameter *query* URL (`?periode=`) pada halaman `/rekap` serta input teks pada kolom **Keterangan** di formulir tambah transaksi (`POST /produk/tambah`).
**Bukti Screenshot Pengujian SQL Injection:**
<img width="1279" height="799" alt="image" src="https://github.com/user-attachments/assets/a232b399-a61d-4bf2-80c4-cc15d776ae2a" />

**Analisis Singkat:**
* **Payload yang Digunakan:** `' OR '1'='1`.
* **Hasil Pengamatan:** Ketika payload diuji melalui parameter URL `/rekap?periode=' OR '1'='1` maupun dikirimkan melalui formulir tambah transaksi, sistem tidak memunculkan pesan galat sintaks PostgreSQL, tidak membocorkan seluruh isi tabel, dan menyimpan string `' OR '1'='1` secara harfiah sebagai teks keterangan biasa pada baris `#39`.
* **Status Keamanan:** **Aman**.
* **Alasan Teknis:** Seluruh operasi basis data dikelola menggunakan ORM Sequelize yang menerapkan mekanisme *parameterized query* (*prepared statement*), sehingga tanda kutip tunggal (`'`) dan operator logika `OR` dari input pengguna diperlakukan murni sebagai nilai parameter string, bukan sebagai perintah SQL yang dieksekusi.

---
### 5. XSS (Cross-Site Scripting)
Pengujian dilakukan pada fitur **Asisten Pencatatan Stok (Chat AI)** di halaman utama (`/`) untuk memastikan masukan pengguna yang mengandung tag skrip berbahaya tidak dieksekusi oleh peramban.
**Bukti Screenshot Pengujian XSS:**
<img width="1279" height="799" alt="image" src="https://github.com/user-attachments/assets/bf265501-1bcc-4c84-ae08-1b69e838625e" />

**Analisis Singkat:**
* **Payload yang Digunakan:** `<script>alert('XSS dari ' + document.cookie)</script>`.
* **Hasil Pengamatan:** Ketika payload dikirimkan ke dalam kolom obrolan Chat AI, peramban tidak mengeksekusi fungsi `alert()` dan tidak membocorkan isi `document.cookie`. Seluruh kode payload dirender secara utuh sebagai teks biasa di dalam gelembung percakapan, sementara asisten AI juga menolak input di luar konteks pencatatan stok.
* **Status Keamanan:** **Aman**.
* **Alasan Teknis:** Pada kode *frontend* `views/index.ejs`, fungsi `tambahPesan` memasukkan teks pesan pengguna maupun balasan AI ke dalam elemen DOM menggunakan properti `bubble.textContent = teks` (bukan `innerHTML`), sehingga peramban memperlakukan seluruh karakter HTML dan JavaScript murni sebagai teks mentah tanpa menjalankannya sebagai kode.
