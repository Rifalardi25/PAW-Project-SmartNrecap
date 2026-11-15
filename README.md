# 🥚 Smart Telurecap

**Smart Telurecap** adalah aplikasi web pencatatan inventaris gudang dan rekapitulasi penjualan agen telur berbasis arsitektur **MVC (Model-View-Controller)** yang terintegrasi dengan **Google Gemini AI (Parallel Function Calling)**. Aplikasi ini dirancang untuk memudahkan pemilik agen telur maupun asisten warung dalam mencatat pergerakan stok grosir (satuan **Tong**) dan penjualan eceran (satuan **Kilo**) secara cepat melalui antarmuka percakapan bahasa alami maupun audit manual.

---

## ✨ Fitur Utama

1. **Dasbor Split-Screen & Asisten AI Real-Time (`/`)**
   * **Panel Kiri (Ringkasan Stok & Rekap Harian):** Menampilkan **Sisa Stok Tong Gudang** secara akumulatif dan **Rekap Penjualan Hari Ini** (tersaring otomatis berdasarkan tanggal berjalan). Seluruh angka pada panel ini diperbarui secara otomatis (*real-time*) tanpa memuat ulang halaman setiap kali transaksi dicatat melalui obrolan AI.
   * **Panel Kanan (Chatbot AI dengan Parallel Function Calling):** Mendukung pencatatan satu maupun beberapa transaksi sekaligus dalam satu kalimat (contoh: *"Buka eceran 1 tong dan grosir laku 2 tong"*), koreksi salah ketik (`ubahTransaksi`), hingga penghapusan data (`hapusTransaksi`) langsung ke basis data PostgreSQL.

2. **Rekap Periode & Audit CRUD Manual (`/rekap`)**
   * Menyediakan penyaringan riwayat transaksi berdasarkan rentang waktu **Harian**, **Mingguan (7 hari terakhir)**, **Bulanan**, dan **Semua Riwayat**.
   * Dilengkapi formulir input cadangan serta fitur ubah dan hapus data secara manual dengan validasi ketat terhadap kesesuaian tipe transaksi dan satuan (`Tong` untuk *Stok Masuk*, *Grosir*, *Buka Eceran*; serta `Kilo` untuk *Terjual Eceran*).

3. **Keamanan & Validasi Berlapis**
   * **HTTP Logger Middleware:** Mencatat setiap metode permintaan, jalur URL, waktu akses, dan kode status respons di terminal server.
   * **Input Validation & AI Guardrail:** Menyaring masukan kosong, membatasi panjang karakter, mencegah *prompt injection*, serta membatasi respons AI agar tetap fokus pada operasional agen telur.

---

## 🛠️ Teknologi yang Digunakan

* **Backend:** Node.js, Express.js
* **Frontend:** EJS (Embedded JavaScript Templates), Tailwind CSS, Vanilla JavaScript (`fetch` API)
* **Database & ORM:** PostgreSQL, Sequelize, Sequelize CLI
* **Integrasi AI:** Google Generative AI SDK (`@google/generative-ai`)

---

## 📁 Struktur Direktori Proyek

```text
├── app.js                     # Konfigurasi utama server Express dan middleware
├── config/
│   ├── database.js            # Konfigurasi koneksi database PostgreSQL (Sequelize)
│   └── gemini.js              # Inisialisasi klien Google Gemini AI
├── controllers/
│   ├── apiController.js       # Pengendali endpoint REST API (JSON)
│   ├── chatController.js      # Pengendali komunikasi obrolan AI
│   └── homeController.js      # Pengendali halaman utama, rekap periode, dan CRUD manual
├── middlewares/
│   ├── logger.js              # Pencatat aktivitas HTTP request
│   └── validateChatInput.js   # Validasi muatan pesan pengguna ke AI
├── migrations/
│   └── create-produk.js       # Skema migrasi tabel Produks
├── models/
│   ├── index.js               # Inisialisasi model Sequelize
│   └── produk.js              # Definisi model tabel Produk
├── routes/
│   ├── api.js                 # Rute endpoint REST API
│   ├── chatRoutes.js          # Rute POST /api/chat
│   └── web.js                 # Rute tampilan EJS dan formulir CRUD
├── services/
│   └── gemini.service.js      # Logika prompt, parallel function calling, dan kalkulasi stok
├── views/
│   ├── index.ejs              # Halaman utama split-screen (Dasbor + Chatbot AI)
│   ├── rekap.ejs              # Halaman rekap periode dan manajemen CRUD manual
│   ├── edit.ejs               # Halaman ubah data transaksi manual
│   └── chat.ejs               # Cadangan tampilan obrolan terpisah
├── .env                       # Variabel lingkungan (tidak diunggah ke repositori)
├── .gitignore                 # Daftar pengecualian berkas Git
└── package.json               # Daftar dependensi dan skrip NPM
```

---

## 🚀 Cara Instalasi & Menjalankan Aplikasi

1. **Clone repositori ini**
   ```bash
   git clone https://github.com/Rifalardi25/PAW-Project-SmartNrecap.git
   cd PAW-Project-SmartNrecap
   ```

2. **Instal seluruh dependensi**
   ```bash
   npm install
   ```

3. **Konfigurasi variabel lingkungan (`.env`)**
   Buat berkas `.env` di direktori utama proyek dan isi sesuai konfigurasi lokal Anda:
   ```env
   PORT=5173
   DB_USERNAME=postgres
   DB_PASSWORD=password_database_anda
   DB_NAME=nama_database_anda
   DB_HOST=127.0.0.1
   DB_DIALECT=postgres
   GEMINI_API_KEY=api_key_gemini_anda
   TZ=Asia/Jakarta
   ```

4. **Jalankan migrasi database**
   ```bash
   npx sequelize-cli db:migrate
   ```

5. **Nyalakan server**
   ```bash
   npm start
   ```
   Buka peramban dan akses `http://localhost:5173`.

---

## 🔗 Daftar Rute & Contoh Pengujian API

| Metode | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/` | Halaman utama *split-screen* Dasbor Stok & Asisten AI |
| `GET` | `/rekap` | Halaman rekap periode (`?periode=harian\|mingguan\|bulanan\|semua`) & CRUD manual |
| `POST` | `/api/chat` | Mengirim pesan ke asisten AI dan mengeksekusi *Function Calling* CRUD |
| `POST` | `/produk/tambah` | Menambahkan catatan transaksi baru melalui formulir manual |
| `GET` | `/produk/edit/:id` | Menampilkan halaman formulir ubah transaksi berdasarkan ID |
| `POST` | `/produk/edit/:id` | Menyimpan pembaruan data transaksi ke database |
| `POST` | `/produk/hapus/:id` | Menghapus catatan transaksi berdasarkan ID |

### Contoh Pengujian `POST /api/chat` (Postman / Thunder Client)
* **URL:** `http://localhost:5173/api/chat`
* **Header:** `Content-Type: application/json`
* **Body (Raw JSON):**
  ```json
  {
    "message": "Laku grosir 2 tong dan buka eceran 1 tong"
  }
  ```

  ---
  ### Halaman Dashboard & AI
<img width="1279" height="799" alt="image" src="https://github.com/user-attachments/assets/f6632745-f6f4-47ab-b64c-d372dde2c38c" />

  ---
  ### Halaman Rekap & Input Manual
  <img width="1279" height="799" alt="image" src="https://github.com/user-attachments/assets/9886e5a9-f8a2-4d50-a298-55c104bef94c" />
