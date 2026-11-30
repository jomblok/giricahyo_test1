// src/components/BagianRingkasan.jsx
//
// Satu bagian di halaman Ringkasan. Di laptop sama persis dengan sebelumnya:
// judul bagian lalu isinya. Di HP (di bawah lg) menjadi baris yang bisa
// dibuka-tutup, TERTUTUP saat halaman dibuka.
//
// Kenapa: Ringkasan admin di HP terukur 4.699px — 5,8 layar — karena tabel
// inventaris, data petani, dana karbon, dan peta ditumpuk satu kolom (temuan
// F35 laporan uji UI/UX). Tertutup, yang terlihat sekali lirik adalah KPI dan
// daftar judul bagian, lalu pengguna memilih yang ingin dilihat.
//
// Isi bagian yang tertutup TIDAK dirender sama sekali, bukan sekadar
// disembunyikan dengan CSS: di HP itu berarti tabel, grafik, dan peta yang
// tidak dibuka juga tidak mengunduh datanya dan tidak membebani prosesor.

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { SectionHeader } from "./ui";
import { useLayarLebar } from "../lib/useLayarLebar";

export default function BagianRingkasan({ judul, keterangan, children }) {
  const lebar = useLayarLebar();
  const [buka, setBuka] = useState(false);
  const idIsi = useId();

  if (lebar) {
    return (
      <section>
        <SectionHeader>{judul}</SectionHeader>
        {keterangan}
        {children}
      </section>
    );
  }

  return (
    <section>
      <button
        type="button"
        aria-expanded={buka}
        aria-controls={idIsi}
        onClick={() => setBuka((b) => !b)}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-left transition-colors hover:bg-surface-hover"
      >
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{judul}</h2>
        <ChevronDown
          size={18}
          className={`shrink-0 text-ink-faint transition-transform ${buka ? "rotate-180" : ""}`}
        />
      </button>
      {buka && (
        <div id={idIsi} className="mt-3">
          {keterangan}
          {children}
        </div>
      )}
    </section>
  );
}
