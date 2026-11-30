export function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value, decimals = 0) {
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

// Ukuran fisik (DBH cm, tinggi m): sampai dua desimal, tanpa nol di ujung.
// Dulu ditampilkan mentah — "28.98" bertitik — di samping CO₂ yang sudah
// lewat formatNumber dan berkoma, "706,27" (temuan F20 laporan uji UI/UX).
export function formatUkuran(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) return "—";
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(Number(value));
}

// Bahasa tanggal mengikuti pilihan bahasa antarmuka. Angka sengaja TIDAK:
// koma desimal Indonesia tetap dipakai di mode EN supaya angka di layar sama
// dengan di laporan cetak dan Excel tim lapangan. Tanggal lain soal — "26 Okt"
// di antarmuka berbahasa Inggris terbaca sebagai terjemahan yang terlewat
// (temuan F30). Diatur oleh LanguageProvider setiap kali bahasanya berganti.
let lokalTanggal = "id-ID";
export function aturBahasaTanggal(lang) {
  lokalTanggal = lang === "en" ? "en-GB" : "id-ID";
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString(lokalTanggal, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// Tanggal BESERTA jam. Dipakai jejak audit, satu-satunya tempat di aplikasi
// ini yang jamnya penting: dua perubahan pada hari yang sama tidak bisa
// diurutkan kalau yang tercatat cuma tanggalnya.
export function formatDateTime(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(lokalTanggal, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
