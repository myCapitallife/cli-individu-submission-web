
"use client";

import Link from "next/link";
import { ArrowLeft, Search, Send, Check } from "lucide-react";
import { useState, type FormEvent } from "react";

export default function DeviasiLainPage() {
  const [noPolis, setNoPolis] = useState("");
  const [namaPempol, setNamaPempol] = useState("");
  const [deviasi, setDeviasi] = useState<string[]>([]);
  const [alasan, setAlasan] = useState("");

  const pilihanDeviasi = [
    "Perubahan Data Pemegang Polis",
    "Perubahan Data Tertanggung",
    "Perubahan Premi",
    "Perubahan Manfaat Polis",
    "Perubahan Tenor",
    "Perubahan Tanggal Efektif",
    "Perubahan Rate Polis",
    "Lainnya",
  ];

  function toggleDeviasi(item: string) {
    setDeviasi((prev) =>
      prev.includes(item)
        ? prev.filter((value) => value !== item)
        : [...prev, item]
    );
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (deviasi.length === 0) {
      alert("Pilih minimal satu jenis deviasi.");
      return;
    }

    // Proses pengajuan akan dihubungkan ke API.
  }

  return (
    <main className="min-h-[100dvh] w-full bg-slate-100">
      <div className="mx-auto w-full max-w-5xl px-4 py-4 md:px-6">

        {/* HEADER */}
        <header className="portal-header justify-between rounded-2xl bg-gradient-to-r from-[#142F4D] via-[#1D527D] to-[#286C91] px-4 text-white shadow-md">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/deviasi"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 transition hover:bg-white/25 active:scale-95"
              aria-label="Kembali"
            >
              <ArrowLeft size={21} />
            </Link>

            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-wide">
                Deviasi Lain-lain
              </h1>
              <p className="mt-1 truncate text-xs text-blue-100">
                Form pengajuan deviasi polis
              </p>
            </div>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">

          {/* INFORMASI POLIS */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-bold text-slate-800">
                Informasi Polis
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Cari nomor polis untuk mengambil data pemegang polis.
              </p>
            </div>

            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Nomor Polis
            </label>

            <div className="flex gap-2">
              <input
                value={noPolis}
                onChange={(e) => setNoPolis(e.target.value)}
                placeholder="Masukkan nomor polis"
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#286C91] focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="button"
                className="flex shrink-0 items-center gap-2 rounded-xl bg-[#1D527D] px-4 text-sm font-semibold text-white transition hover:bg-[#163F61] active:scale-95"
              >
                <Search size={17} />
                Cari
              </button>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              <label className="mb-1.5 block text-xs font-medium text-slate-500">
                Nama Pemegang Polis
              </label>

              <input
                value={namaPempol}
                readOnly
                placeholder="Otomatis terisi setelah nomor polis dicari"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none"
              />
            </div>
          </section>

          {/* PILIHAN DEVIASI */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-bold text-slate-800">
                Jenis Deviasi
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Pilih satu atau beberapa jenis deviasi yang diajukan.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {pilihanDeviasi.map((item) => {
                const checked = deviasi.includes(item);

                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleDeviasi(item)}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm transition ${
                      checked
                        ? "border-[#286C91] bg-blue-50 text-[#1D527D]"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        checked
                          ? "border-[#1D527D] bg-[#1D527D] text-white"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {checked && <Check size={13} />}
                    </span>

                    <span className={checked ? "font-semibold" : "font-medium"}>
                      {item}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 text-xs text-slate-400">
              {deviasi.length} jenis deviasi dipilih
            </div>
          </section>

          {/* ALASAN PENGAJUAN */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-bold text-slate-800">
                Alasan Pengajuan
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Jelaskan alasan dan detail pengajuan deviasi.
              </p>
            </div>

            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Keterangan
              <span className="ml-1 text-red-500">*</span>
            </label>

            <textarea
              rows={4}
              required
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              placeholder="Jelaskan alasan pengajuan deviasi..."
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#286C91] focus:ring-2 focus:ring-blue-100"
            />
          </section>

          {/* ACTION */}
          <div className="flex justify-end pb-6">
            <button
              type="submit"
              className="flex items-center gap-2 rounded-xl bg-[#1D527D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#163F61] active:scale-95"
            >
              <Send size={16} />
              Ajukan Deviasi
            </button>
          </div>

        </form>
      </div>
    </main>
  );
}
