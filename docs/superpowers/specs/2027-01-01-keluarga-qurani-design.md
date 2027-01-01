# Keluarga Qur'ani — Design Specification

**Date:** 2027-01-01
**App Name:** Keluarga Qur'ani
**Tagline:** *Ramadan Hangat, Murajaah & Ibadah Bersama Keluarga*
**Location:** `keluarga-qurani/` (standalone web app isolated from the root Remotion project)

---

## 1. Intent & Why

Keluarga Qur'ani adalah web app **100% gratis tanpa login dan tanpa biaya server** yang menyatukan permainan penguatan hafalan Al-Qur'an (*murajaah*) dengan pendamping ibadah harian bulan Ramadan untuk seluruh anggota keluarga dalam satu perangkat/browser.

Aplikasi ini dirancang agar penghafal Al-Qur'an maupun keluarga muslim umum dapat membuka satu tempat yang sama dari sahur hingga tarawih: memantau jadwal imsak/buka puasa, memecah target khatam per waktu shalat, menguji hafalan lewat game interaktif, mencatat mutaba'ah harian masing-masing anggota keluarga, serta membaca doa-doa inti Ramadan.

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **Multi-profil keluarga lokal:** Satu perangkat dapat menyimpan profil beberapa anggota keluarga (mis. Ayah, Ibu, Kakak, Adik), masing-masing dengan target khatam, mutaba'ah, log murajaah, dan riwayat skor game sendiri, plus ringkasan kebersamaan keluarga hari ini.
- **Game Murajaah 30 Juz (Hybrid):** 3 mode permainan (*Sambung Ayat*, *Susun Potongan Ayat*, *Tebak Surat*) dengan pemilihan Juz/Surat dan jumlah soal (5, 10, 15). Mengambil teks *Rasm Utsmani* terverifikasi dari API publik gratis + cache lokal, dengan dataset Juz 30 terverifikasi bawaan agar dapat dimainkan langsung saat offline.
- **Pendamping Ramadan Inti:**
  - Jadwal Imsakiyah & 5 Waktu Shalat Indonesia (metode KEMENAG via Aladhan API + cache harian + fallback offline) dengan live countdown menuju Buka Puasa (Maghrib) atau Imsak/Subuh.
  - Kalkulator & Tracker Target Khatam Ramadan (1x, 2x, 3x khatam atau kustom) yang otomatis memecah target harian per 5 waktu shalat (mis. 4 halaman/shalat untuk 1x khatam).
  - Mutaba'ah Harian Ramadan (checklist ibadah khas Ramadan + log tilawah/murajaah dengan status *Mutqin / Lancar / Perlu Ulang* + penanda 10 Malam Terakhir + streak & kalender 30 hari).
  - Kumpulan Doa & Dzikir Ramadan ringkas dengan tasbih counter interaktif.
- **Keamanan Data Tanpa Server:** Semua data tersimpan di `localStorage` dengan fitur **Ekspor/Impor Backup JSON** tervalidasi.

### Non-Goals (v1)
- Tidak ada sistem autentikasi akun, cloud sync, atau payment gateway/paywall.
- Tidak ada kompas kiblat berbasis sensor browser, kalkulator zakat, atau mushaf baca penuh 604 halaman.
- Tidak ada leaderboard kompetitif yang bersifat toksik antar anggota keluarga.

### Anti-Goals (Failure Conditions)
- **Teks Al-Qur'an diketik manual atau di-generate AI:** Seluruh teks ayat wajib berasal dari sumber mushaf terverifikasi (`quran-uthmani` via `api.alquran.cloud`), termasuk bundel offline Juz 30 yang diambil dari sumber terverifikasi saat build/setup.
- **Tampilan teks Arab rusak:** Teks Al-Qur'an wajib `dir="rtl"`, menggunakan font mushaf yang jelas (`Amiri Quran` / `Scheherazade New`), harakat tidak terpotong, dan ukuran huruf dapat diatur (`Kecil / Sedang / Besar`).
- **Mengganggu proyek Remotion di root:** Semua kode, konfigurasi, dan dependensi aplikasi tinggal sepenuhnya di dalam `keluarga-qurani/`.

## 3. Global Constraints

- **Stack:** React 19 + TypeScript + Vite + Vitest (testing) + Lucide Icons + Tailwind CSS v4 (atau CSS terstruktur dengan design tokens).
- **Zero backend cost:** Seluruh state disimpan di browser (`localStorage`), API eksternal hanya API publik gratis tanpa API key (`api.alquran.cloud`, `api.aladhan.com`).
- **Bahasa UI:** Bahasa Indonesia yang hangat, aktif, dan mudah dipahami orang tua maupun anak-anak.
- **Responsif:** Mobile-first (`375px` ke atas) dengan bottom navigation 4 tab di mobile dan top/side navigation rapi di desktop (`>= 768px`).
- **Aksesibilitas:** Mendukung `prefers-reduced-motion`, kontras warna AA, navigasi keyboard, dan pengatur ukuran font Arab.

## 4. Approaches Considered

1. **Pendekatan A — Pendamping Qur'an Ramadan + Profil Keluarga (DIPILIH):**
   Menggabungkan Game Murajaah 30 Juz (hybrid online/offline), Mutaba'ah Ramadan + Target Khatam per shalat, Jadwal Imsakiyah/Countdown Buka Puasa, Doa Ramadan, dan multi-profil keluarga lokal. Dipilih karena paling relevan digunakan berkali-kali setiap hari selama Ramadan oleh seluruh anggota keluarga tanpa membebani kompleksitas MVP.
2. **Pendekatan B — Super-App Ramadan Lengkap:**
   Menambah kalkulator zakat, arah kiblat, artikel kajian, dan mushaf 604 halaman. Ditolak untuk v1 karena terlalu melebar dan sensor kiblat browser tidak konsisten.
3. **Pendekatan C — Khusus Tahfiz Ramadan:**
   Hanya Game Murajaah + Tracker Khatam tanpa imsakiyah, doa, dan checklist ibadah Ramadan. Ditolak karena pengguna harus sering berpindah aplikasi untuk kebutuhan inti Ramadan.

## 5. Visual Design System

- **Palette:**
  - `--bg-canvas: #F6F8F5` (soft alabaster sage)
  - `--bg-surface: #FFFFFF` (crisp mushaf sheet)
  - `--border-subtle: #DCE4DC`
  - `--brand-primary: #145346` (Masjid Emerald)
  - `--brand-accent: #B8862B` (Lantern Brass)
  - `--ink-primary: #132520`, `--ink-muted: #526860`
  - Status hafalan: `--status-mutqin: #1B7A56`, `--status-lancar: #B8862B`, `--status-ulang: #B84233`
- **Typography:**
  - Qur'an Arabic: `'Amiri Quran', 'Scheherazade New', serif`, `dir="rtl"`, `line-height: 2.2`
  - UI & Body: `'Plus Jakarta Sans', system-ui, sans-serif`
  - Editorial Greeting / Surah Header: `'Lora', Georgia, serif`
- **Navigation & Core Screens:**
  1. **Header Global:** Identitas **Keluarga Qur'ani**, tombol ganti **Profil Keluarga** aktif, pengaturan ukuran teks Arab, dan akses Backup/Restore JSON.
  2. **Tab Beranda:** Banner Ramadan Emerald (Hari Ramadan ke-N, pemilih kota Indonesia, live countdown Buka/Imsak, jadwal 6 waktu), kartu **Target Khatam** (pecahan per 5 waktu shalat dengan centang cepat), ringkasan **Keluarga Hari Ini**, dan pintasan *"Latih Game Juz Hari Ini"*.
  3. **Tab Game:** Pilihan mode (*Sambung Ayat*, *Susun Potongan Ayat*, *Tebak Surat*), filter cakupan (*Juz Hari Ini*, *Juz 30 Offline*, *Pilih Juz 1–30*, *Pilih Surat*, *Surat Perlu Ulang*), jumlah soal (5/10/15), layar permainan responsif dengan umpan balik langsung, dan layar hasil berisi skor, daftar ayat salah, serta tombol *"Catat ke Mutaba'ah Hari Ini"*.
  4. **Tab Mutaba'ah:** Pengaturan hari Ramadan & target khatam, **Checklist Ibadah Harian Ramadan** (Puasa, 5 Shalat Wajib, Tarawih, Dzikir Pagi/Petang, Sedekah, badge 10 Malam Terakhir), form cepat **Catat Murajaah/Tilawah** (Juz/Surat, jumlah halaman, kualitas *Mutqin / Lancar / Perlu Ulang*, catatan ayat mirip), *streak* + kalender 30 hari Ramadan, dan daftar prioritas *Perlu Ulang*.
  5. **Tab Doa:** Kumpulan doa & dzikir inti Ramadan (Niat Puasa, Doa Berbuka Shahih, Doa Lailatul Qadar, Doa Membaca Al-Qur'an, Dzikir Pagi/Petang ringkas) lengkap dengan teks Arab, latin, arti, rujukan singkat, dan counter tasbih interaktif.

## 6. Decisions Left to the Builder

- Struktur internal komponen React dan custom hooks selama batas modul data/logic (`src/lib/*`, `src/data/*`) terpisah bersih dari UI dan teruji oleh Vitest.
- Skema key `localStorage` berversi (`keluarga_qurani_v1`) agar mudah dimigrasi di masa depan.
- Script generator data offline (`scripts/fetch-juz30.mjs`) untuk mengunduh teks *Rasm Utsmani* terverifikasi Juz 30 + Al-Fatihah dari `api.alquran.cloud` ke `src/data/juz30.json` saat setup proyek.
