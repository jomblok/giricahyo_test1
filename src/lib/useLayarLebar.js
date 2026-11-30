// src/lib/useLayarLebar.js
//
// true bila layar selebar breakpoint `lg` Tailwind (1024px) atau lebih —
// batas yang sama dengan pergantian sidebar ↔ menu bawah di AppShell.
//
// useSyncExternalStore, bukan useState + pendengar di efek: nilainya sudah
// benar pada render PERTAMA. Dengan efek, HP sempat merender versi laptop
// satu kali — memasang seluruh tabel dan peta — sebelum berganti.

import { useSyncExternalStore } from "react";

const KUERI = "(min-width: 1024px)";

function berlangganan(ubah) {
  const mq = window.matchMedia(KUERI);
  mq.addEventListener("change", ubah);
  return () => mq.removeEventListener("change", ubah);
}

export function useLayarLebar() {
  return useSyncExternalStore(berlangganan, () => window.matchMedia(KUERI).matches);
}
