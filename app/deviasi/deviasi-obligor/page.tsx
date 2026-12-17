
"use client";

import Link from "next/link";
import { ArrowLeft, Search, Percent, Send } from "lucide-react";
import { useState } from "react";

export default function DeviasiObligorPage() {
  const [noSpaj, setNoSpaj] = useState("");
  const [rateCli, setRateCli] = useState("");
  const [ratePr, setRatePr] = useState("");
  const [alasan, setAlasan] = useState("");

  const Field = ({
    label,
    value,
  }: {
    label: string;
    value: string;
  }) => (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-slate-500">
        {label}
      </label>
      <input
        value={value}
        readOnly
        placeholder="-"
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none"
      />
    </div>
  );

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
                Deviasi Obligor
              </h1>
              <p className="mt-1 truncate text-xs text-blue-100">
                Form pengajuan deviasi
              </p>
            </div>
          </div>
        </header>

        {/* FORM */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="mt-5 space-y-4"
        >

          {/* INFORMASI SPAJ */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-bold text-slate-800">
                Informasi SPAJ
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Cari nomor SPAJ untuk mengambil data polis.
              </p>
            </div>

            {/* SEARCH SPAJ */}
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Nomor SPAJ
            </label>

            <div className="flex gap-2">
              <input
                value={noSpaj}
                onChange={(e) => setNoSpaj(e.target.value)}
                placeholder="Masukkan nomor SPAJ"
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#286C91] focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="button"
                className="flex shrink-0 items-center gap-2 rounded-xl bg-[#1D527D] px-4 text-sm font-semibold text-white transition hover:bg-[#163F61] active:scale-95"
              >
                <Search size={17} />
                Cari
              </button>
            </div>

            {/* AUTO FILL */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="mb-3 flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                <h3 className="text-xs font-semibold text-slate-700">
                  Data SPAJ
                </h3>
                <span className="text-[10px] text-slate-400">
                  Otomatis terisi
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="Nama Pemegang Polis" value="" />
                </div>

                <Field label="Premi" value="" />
                <Field label="Kode Valuta" value="" />
                <Field label="Tenor" value="" />
                <Field label="Tanggal Masuk" value="" />
                <Field label="Rate Polis (%)" value="" />
                <Field label="Rate Cashback (%)" value="" />
              </div>
            </div>
          </section>

          {/* DETAIL PENGAJUAN */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-bold text-slate-800">
                Detail Pengajuan Deviasi
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Masukkan rate subsidi dan alasan pengajuan.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {/* RATE CLI */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">
                  Rate Subsidi CLI (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={rateCli}
                    onChange={(e) => setRateCli(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-10 text-sm outline-none transition focus:border-[#286C91] focus:ring-2 focus:ring-blue-100"
                  />
                  <Percent
                    size={16}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>

              {/* RATE PR */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">
                  Rate Subsidi PR (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={ratePr}
                    onChange={(e) => setRatePr(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-10 text-sm outline-none transition focus:border-[#286C91] focus:ring-2 focus:ring-blue-100"
                  />
                  <Percent
                    size={16}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>

              {/* ALASAN */}
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-slate-600">
                  Alasan Pengajuan
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={alasan}
                  onChange={(e) => setAlasan(e.target.value)}
                  placeholder="Jelaskan alasan pengajuan deviasi..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#286C91] focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </section>

          {/* ACTION */}
          <div className="flex justify-end gap-2 pb-6">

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
