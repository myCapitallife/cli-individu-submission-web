"use client";

import Link from "next/link";
import { ArrowLeft, FilePlus2 } from "lucide-react";
import { useEffect, useState } from "react";

const submissions = [
  {
    id: "SPAJ-20261210-001",
    name: "Budi Santoso",
    premium: 100000000,
    tenor: "12/12",
    date: "2026-12-10",
    status: "Disetujui",
  },
  {
    id: "SPAJ-20261209-002",
    name: "Andi Wijaya",
    premium: 75000000,
    tenor: "6/12",
    date: "2026-12-09",
    status: "Dalam Proses",
  },
  {
    id: "SPAJ-20261205-003",
    name: "Siti Rahmawati",
    premium: 50000000,
    tenor: "12/12",
    date: "2026-12-05",
    status: "Perlu Perbaikan",
  },
  {
    id: "SPAJ-20261201-004",
    name: "Dewi Anggraini",
    premium: 25000000,
    tenor: "3/12",
    date: "2026-12-01",
    status: "Draft",
  },
];

const statusStyle: Record<string, string> = {
  Disetujui: "bg-emerald-50 text-emerald-700",
  "Dalam Proses": "bg-blue-50 text-blue-700",
  "Perlu Perbaikan": "bg-amber-50 text-amber-700",
  Draft: "bg-slate-100 text-slate-600",
};

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function SpajPage() {
  const [recentSubmissions, setRecentSubmissions] = useState<
    typeof submissions
  >([]);

  useEffect(() => {
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(today.getDate() - 14);
    twoWeeksAgo.setHours(0, 0, 0, 0);

    const filtered = submissions
      .filter((item) => {
        const date = new Date(`${item.date}T00:00:00`);
        return date >= twoWeeksAgo && date <= today;
      })
      .sort((a, b) => b.date.localeCompare(a.date));

    setRecentSubmissions(filtered);
  }, []);

  return (
    <main className="min-h-[100dvh] w-full bg-slate-100">
      <div className="mx-auto w-full max-w-5xl px-4 py-4 md:px-6">
        {/* HEADER */}
        <header className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#142F4D] via-[#1D527D] to-[#286C91] px-4 py-4 text-white shadow-md">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 transition hover:bg-white/25 active:scale-95"
              aria-label="Kembali ke dashboard"
            >
              <ArrowLeft size={21} />
            </Link>

            <div>
              <h1 className="text-base font-bold tracking-wide">
                Pengajuan SPAJ
              </h1>
              <p className="mt-0.5 text-xs text-blue-100">Riwayat pengajuan</p>
            </div>
          </div>

          <Link
  href="/spaj/tambah"
  aria-label="Tambah Pengajuan SPAJ"
  title="Tambah Pengajuan SPAJ"
  className="flex h-10 w-10 items-center justify-center
             rounded-xl text-white/90
             transition-all duration-200
             hover:bg-white/15 hover:text-white
             active:scale-95"
>
  <FilePlus2 size={21} strokeWidth={1.8} />
</Link>
        </header>

        {/* DAFTAR PENGAJUAN */}
        <section className="mt-5">
          <div className="mb-3 flex items-center justify-between px-1">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Daftar Pengajuan
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Pengajuan dalam 14 hari terakhir
              </p>
            </div>

            <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm">
              {recentSubmissions.length} Pengajuan
            </span>
          </div>

          <div className="space-y-2.5">
            {recentSubmissions.length > 0 ? (
              recentSubmissions.map((item) => (
                <Link
                  key={item.id}
                  href={`/spaj/${item.id}`}
                  className="block rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:border-blue-200 hover:shadow-md active:scale-[0.99]"
                >
                  {/* NO SPAJ */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1D527D]">
                      {item.id}
                    </span>

                    <span
                      className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-semibold sm:text-xs ${
                        statusStyle[item.status]
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  {/* NAMA */}
                  <h3 className="mt-2 text-sm font-bold text-slate-800">
                    {item.name}
                  </h3>

                  {/* INFORMASI PREMI */}
                  <div className="mt-3 grid grid-cols-2 gap-y-3 border-t border-slate-100 pt-3 sm:grid-cols-3">
                    <div>
                      <p className="text-[10px] text-slate-400">Premi</p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-700">
                        Rp {item.premium.toLocaleString("id-ID")}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-slate-400">Tenor</p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-700">
                        {item.tenor}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-slate-400">Tanggal</p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-700">
                        {formatDate(item.date)}
                      </p>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-12 text-center">
                <p className="text-sm font-medium text-slate-600">
                  Belum ada pengajuan
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Pengajuan dalam 14 hari terakhir akan muncul di sini.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
