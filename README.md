
# 🚀 Panduan Setup SuperTool AI Suite

Halo! Untuk menjalankan aplikasi keren ini di komputermu, ikuti langkah mudah ini:

## 1. Persiapan Awal
Pastikan kamu sudah menginstal **Node.js** di komputermu. Kalau belum, download di [nodejs.org](https://nodejs.org/).

## 2. Cara "Mendownload" Kode
1. Buat folder baru di komputermu, beri nama `supertool-ai`.
2. Copy semua file yang ada di sini (`index.html`, `App.tsx`, `index.tsx`, `package.json`, dll) ke dalam folder tersebut.
3. Pastikan struktur foldernya seperti ini:
   - `supertool-ai/`
     - `components/Navbar.tsx`
     - `pages/` (beserta isinya)
     - `services/gemini.ts`
     - `App.tsx`
     - `index.html`
     - `package.json`
     - `vite.config.ts`

## 3. Instalasi
Buka Terminal atau Command Prompt di folder tersebut, lalu ketik:
```bash
npm install
```
Tunggu sampai selesai (ini akan mendownload semua library yang dibutuhkan).

## 4. Konfigurasi API Key (PENTING)
Agar fitur AI (Summarizer & HD Image) jalan, kamu butuh API Key Gemini:
1. Buat file baru bernama `.env` di folder utama.
2. Isi file tersebut dengan:
   ```env
   VITE_GEMINI_API_KEY=GANTI_DENGAN_API_KEY_KAMU
   ```
   *(Dapatkan key gratis di [aistudio.google.com](https://aistudio.google.com/))*

## 5. Jalankan Aplikasi
Ketik perintah ini di terminal:
```bash
npm run dev
```
Setelah muncul tulisan `Local: http://localhost:5173`, buka alamat tersebut di browsermu. **Selesai!** 🎉

---

## 🛠️ Cara Setup Supabase (Database)
Seperti yang kamu minta, ini cara bikin databasenya:
1. Login ke [Supabase](https://supabase.com/).
2. Klik **New Project**.
3. Pergi ke **SQL Editor** (ikon di sidebar kiri).
4. Copy-paste isi dari file `supabase_instructions.md` yang sudah saya buatkan tadi.
5. Klik **Run**.
6. Pergi ke **Project Settings > API** untuk mengambil `URL` dan `Anon Key` untuk dihubungkan ke aplikasimu.
