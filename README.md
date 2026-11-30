# Frontend — Giricahyo Carbon

Dasbor manajemen karbon komunitas untuk **Koperasi Griya Jati Rasa, Desa
Giricahyo, Gunungkidul**. Tiga peran memakai aplikasi yang sama: **admin**
koperasi, **petani** penjaga pohon, dan **pembeli** (pendukung) yang
mengadopsi pohon. Halaman pohon publik (`/pohon/:id`) dibuka siapa pun yang
memindai QR di batang pohon, tanpa login.

Backend-nya repositori terpisah:
[jomblok/giricahyo_test](https://github.com/jomblok/giricahyo_test) (Laravel).
Panduan desain dan alasan di balik keputusan tampilan ada di
[DESIGN.md](DESIGN.md).

---

## Teknologi

| | |
|---|---|
| UI | React 19.2, React Router 7, Tailwind CSS 4 |
| Build | Vite 8 (Rolldown) |
| Grafik | Recharts 3 |
| Peta | Leaflet 1.9 + react-leaflet 5, ubin OpenStreetMap |
| QR | `qrcode.react` (membuat), `html5-qrcode` (memindai lewat kamera) |
| Ikon | `lucide-react` |
| Hosting | Vercel (`vercel.json`) |

Tidak ada state manager eksternal: state global memakai React Context
(bahasa, tema, sesi, periode, toast, mode presentasi).

---

## Menjalankan secara lokal

Butuh Node.js 20.19+ atau 22.12+ (syarat Vite 8) dan backend yang berjalan di `127.0.0.1:8000` (lihat README
backend).

```bash
npm install
npm run dev        # http://localhost:5173
```

Selama pengembangan, peramban memanggil `/api` di alamat yang sama dan
**proxy Vite** meneruskannya ke `127.0.0.1:8000` (lihat `vite.config.js`).
Satu asal berarti tidak ada CORS dan CSP yang perlu dilonggarkan, dan aplikasi
bisa dibuka dari ponsel lewat alamat LAN laptop.

| Skrip | Kegunaan |
|---|---|
| `npm run dev` | server pengembangan dengan hot reload |
| `npm run build` | build produksi ke `dist/` |
| `npm run preview` | menyajikan hasil build (kebijakan keamanan produksi berlaku utuh) |
| `npm run lint` | ESLint; harus 0 masalah sebelum commit |

Akun demo (tombol isian cepat di halaman login) hanya tampil di mode
pengembangan. Kata sandinya **publik** — tertulis di seeder backend — jadi
wajib diganti di server sungguhan.

---

## Variabel lingkungan

| Variabel | Wajib di produksi | Keterangan |
|---|---|---|
| `VITE_API_URL` | **ya** | Alamat API lengkap, mis. `https://giricahyotest-production.up.railway.app/api`. Kosong = `/api` (proxy Vite). |
| `VITE_PUBLIC_BASE_URL` | **ya**, sebelum mencetak label QR | Domain tetap untuk tautan di label QR. Label adalah benda fisik yang dipaku ke pohon — lihat peringatan panjang di `src/lib/tautanPublik.js`. |
| `VITE_SHOW_DEMO` | tidak | `"true"` memaksa tombol akun demo tampil di build produksi. |

Variabel `VITE_*` ditanam saat **build**, jadi mengubahnya di Vercel butuh
deploy ulang.

---

## Struktur

```
src/
├── App.jsx                rute + penjaga peran (PrivateRoute, RoleOnly)
├── main.jsx               provider konteks
├── index.css              token warna/tipografi (Tailwind @theme) + aturan cetak
├── pages/                 32 halaman, semuanya dimuat malas (React.lazy)
├── components/            55 komponen fitur
│   └── ui/                22 komponen dasar (Button, Card, Select, DateField, …)
├── lib/                   lapisan data, konteks, format, utilitas
└── dev/                   panel audit tampilan — HANYA pengembangan, tidak ikut build
```

Berkas di `lib/` yang perlu dikenali sebelum mengubah apa pun:

| Berkas | Isi |
|---|---|
| `api.js` | Satu-satunya pintu ke backend. Token, penanganan 401, antrean luring, **simpanan GET** (lihat di bawah). |
| `useApi.jsx` | Hook pengambil data untuk komponen + `ApiState` (loading/galat/kosong). |
| `AuthContext.jsx` | Sesi login. |
| `halaman.js` | Daftar pemuat berkas setiap halaman menu — dipakai `App.jsx` dan menu untuk memuat duluan. |
| `LanguageContext.jsx` | Kamus Indonesia/Inggris. Setiap teks antarmuka lewat `t("kunci")`. |
| `format.js` | `formatNumber`, `formatRupiah`, `formatUkuran`, `formatDate` — selalu pakai ini, jangan `toFixed` mentah. |
| `packageCatalog.js` | Paket dukungan dan harganya (harus sama dengan `TreeAdoption.php` di backend). |
| `tautanPublik.js` | Alamat tujuan QR yang dicetak. |

---

## Peran dan halaman

| Peran | Halaman |
|---|---|
| Publik | `/login`, `/pohon/:id` (hasil pindai QR), `/dampak-publik/:token` |
| Admin | Ringkasan, Pohon, Katalog Pohon, Petani, Perbandingan, Peta, Dana, Perlu Tindakan, Periode Ukur, Verifikasi Laporan, Sertifikat, Pengguna, Generate QR, QR Massal, Laporan Cetak, Audit |
| Petani | Ringkasan, Pohon Saya, Gaji Karbon, Daftarkan Pohon, Laporan Saya, Peta Kebun, Dana Desa, Cara Ukur |
| Pembeli | Ringkasan (+ katalog adopsi), Pohon Dukungan, Dampak Saya, Lembar Sertifikat |

Penjaga peran di frontend hanya mengatur **tampilan**. Setiap endpoint di
backend memeriksa token dan perannya sendiri; mengubah `localStorage` tidak
membuka data apa pun.

---

## Lapisan data

### Simpanan GET (`api.js`)

Server online butuh ±1,8 detik untuk setiap permintaan yang menyentuh basis
data, jadi jumlah permintaan menentukan rasa cepat-lambatnya aplikasi.

| Umur data di simpanan | Perlakuan |
|---|---|
| < 30 detik | langsung dipakai, tidak ada permintaan ke server |
| 30 detik – 5 menit | langsung ditampilkan **dan** diminta ulang di latar belakang; `useApi` menyegarkan layar diam-diam begitu jawabannya tiba |
| > 5 menit | diambil ulang seperti biasa |

Simpanan **dikosongkan seketika** saat: ada perubahan data lewat `api.post /
patch / delete`, login, logout, dan setelah antrean luring terkirim. Balasan
yang diminta sebelum pengosongan tidak boleh masuk simpanan (penjaga
`generasi`). Permintaan GET identik yang bersamaan juga digabung jadi satu.

Terukur: pindah menu Ringkasan → Petani turun dari 6 permintaan menjadi 0.

### Sesi (`AuthContext.jsx`)

Akun yang login disimpan (`gjr_user`) sehingga halaman langsung tampil tanpa
menunggu `/auth/me`; pemeriksaan token tetap berjalan di latar belakang. Hanya
401 (token tidak berlaku) dan 403 (akun dinonaktifkan) yang mengeluarkan
pengguna — tidak ada sinyal **tidak** membuat petani di kebun terlempar ke
halaman login.

### Luring

Dua aksi lapangan petani — laporan kondisi dan foto pohon — disimpan di
IndexedDB saat tidak ada sinyal dan dikirim ulang otomatis (`offlineQueue.js`,
`OfflineIndicator.jsx`). Aksi lain sengaja tidak diantrekan.

---

## Kinerja — keputusan yang terukur

| Keputusan | Alasan / angka |
|---|---|
| Semua halaman `React.lazy`; grafik, peta, dan kamera dimuat saat dibutuhkan | bundel awal kecil |
| Menu memuat duluan berkas halaman saat disorot/disentuh (`halaman.js`) | jeda klik ratusan ms dipakai untuk mengunduh |
| `memo` pada TrendCharts, TreeTable, FarmerTable, CarbonFundSection, TreeMap | render ulang Ringkasan −30–50% (React Profiler) |
| Pembaruan data dari `useApi` sebagai *transition* | render besar bisa disela klik/ketikan |
| Animasi grafik 400 ms (`ANIMASI_SERI`), mati saat *reduced motion* | animasi bawaan Recharts 1,5 dtk membebani CPU ±1,4 dtk |
| Ringkasan admin di HP: bagian bisa dibuka-tutup, isinya baru dirender saat dibuka (`BagianRingkasan.jsx`) | 4.699 px → 1.145 px, 11 → 7 permintaan |

---

## Tampilan

- **Responsif:** di bawah `lg` (1024 px) sidebar berganti menu bawah; halaman
  tidak boleh menggulir mendatar di 375 px.
- **Ukuran minimum:** teks 11 px, tombol 32 px (layar sentuh: 44 px, diatur
  global di `index.css`).
- **Angka:** koma desimal Indonesia di semua bahasa; koordinat GPS tetap titik.
- **Cetak:** sertifikat adopsi tepat satu lembar A4 mendatar (`@page
  sertifikat` di `index.css`).

---

## Deploy (Vercel)

1. Hubungkan repositori ini; Vercel mendeteksi Vite sendiri.
2. Isi `VITE_API_URL` (dan `VITE_PUBLIC_BASE_URL` sebelum mencetak label QR).
3. `vercel.json` berisi rewrite SPA — wajib, karena tautan QR `/pohon/:id`
   dibuka langsung dari luar — dan header keamanan.
4. Backend harus mengizinkan domain Vercel di `CORS_ALLOWED_ORIGINS` /
   `FRONTEND_URL`.

Push ke `main` langsung men-deploy ke produksi.

---

## Sebelum commit

```bash
npm run lint      # 0 masalah
npm run build     # harus berhasil
```

Uji tampilan di lebar 375 px (HP) dan 1280 px (laptop) untuk ketiga peran.
