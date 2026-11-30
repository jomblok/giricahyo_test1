// src/lib/tujuanMasuk.js
//
// Ke mana pengguna dibawa setelah berhasil masuk.
//
// Halaman pohon publik (hasil pindai QR) menautkan ke /login sambil membawa
// alamatnya sendiri di state router. Tanpa itu, petani yang memindai pohonnya,
// lalu masuk untuk melaporkan kondisi, mendarat di dashboard dan harus
// mencari pohon itu lagi dari awal.
//
// Hanya jalur DI DALAM aplikasi yang diterima: diawali satu "/" dan bukan
// "//" (yang oleh peramban dibaca sebagai alamat situs lain). State router
// memang tidak bisa diisi dari luar lewat URL, tapi pemeriksaan ini murah,
// dan membuat pengalihan ke situs lain mustahil walau suatu hari tujuannya
// diambil dari query string.

export function tujuanSetelahMasuk(location) {
  const dari = location?.state?.dari;
  return typeof dari === "string" && dari.startsWith("/") && !dari.startsWith("//")
    ? dari
    : "/";
}
