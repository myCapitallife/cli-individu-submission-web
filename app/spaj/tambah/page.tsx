"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  UserRound,
  CalendarDays,
  Wallet,
  UploadCloud,
  FileCheck2,
  ShieldCheck,
  Paperclip,
} from "lucide-react";

function UploadField({
  title,
  description,
  id,
}: {
  title: string;
  description: string;
  id: string;
}) {
  const [fileName, setFileName] = useState("");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 transition hover:border-blue-200">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#286C91]">
          <FileText size={20} strokeWidth={1.8} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-700">{title}</p>
          <p className="mt-0.5 text-[11px] text-slate-400">{description}</p>

          <label
            htmlFor={id}
            className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1D527D] transition hover:bg-blue-100"
          >
            <UploadCloud size={15} />
            Pilih File
          </label>

          <input
            id={id}
            type="file"
            className="hidden"
            onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
          />

          {fileName && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700">
              <Paperclip size={13} />
              <span className="truncate">{fileName}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TambahSpajPage() {
  const [samePerson, setSamePerson] = useState(false);
  const [policyholder, setPolicyholder] = useState("");
  const [insured, setInsured] = useState("");
  const [premi, setPremi] = useState("");

  function handlePolicyholderChange(value: string) {
    setPolicyholder(value);

    if (samePerson) {
      setInsured(value);
    }
  }

  function handleSamePersonChange(checked: boolean) {
    setSamePerson(checked);
    setInsured(checked ? policyholder : "");
  }

  const documents = [
    {
      id: "spaj-halaman-1",
      title: "SPAJ Halaman 1",
      description: "Halaman pertama formulir SPAJ",
    },
    {
      id: "spaj-halaman-2",
      title: "SPAJ Halaman 2",
      description: "Halaman kedua formulir SPAJ",
    },
    {
      id: "sp2aj",
      title: "SP2AJ",
      description: "Surat pernyataan tambahan",
    },
    {
      id: "bukti-transfer",
      title: "Bukti Transfer",
      description: "Bukti pembayaran premi",
    },
    {
      id: "pemahaman-produk",
      title: "Pemahaman Produk",
      description: "Dokumen pemahaman produk",
    },
    {
      id: "ktp-pemegang-polis",
      title: "KTP Pemegang Polis",
      description: "Identitas pemegang polis",
    },
    {
      id: "ktp-tertanggung",
      title: "KTP Calon Tertanggung",
      description: "Identitas calon tertanggung",
    },
    {
      id: "dokumen-lain",
      title: "Dokumen Lain-lain",
      description: "Dokumen pendukung tambahan",
    },
  ];

  const inputClass =
    "mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

  const labelClass = "text-xs font-semibold text-slate-600";

  return (
    <main className="min-h-[100dvh] w-full bg-slate-100">
      <div className="mx-auto w-full max-w-5xl px-3 py-4 md:px-6">
        {/* HEADER */}
        <header className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#142F4D] via-[#1D527D] to-[#286C91] px-4 py-4 text-white shadow-md">
          <Link
            href="/spaj"
            aria-label="Kembali ke daftar SPAJ"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 transition hover:bg-white/25 active:scale-95"
          >
            <ArrowLeft size={21} />
          </Link>

          <div>
            <h1 className="text-base font-bold tracking-wide">
              Tambah Pengajuan SPAJ
            </h1>
            <p className="mt-0.5 text-xs text-blue-100">
              Lengkapi informasi dan dokumen pengajuan
            </p>
          </div>
        </header>

        {/* INFORMASI PENGAJUAN */}
        <section className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:p-5">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#286C91]">
              <UserRound size={20} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Informasi Pengajuan
              </h2>
              <p className="text-xs text-slate-400">
                Data pemegang polis dan calon tertanggung
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
            {/* NO SPAJ */}
            <div className="md:col-span-2">
              <label className={labelClass}>No. SPAJ</label>
              <input
                type="text"
                placeholder="Nomor SPAJ"
                className={inputClass}
              />
            </div>

            {/* PEMEGANG POLIS */}
            <div className="md:col-span-2">
              <label className={labelClass}>
                Nama Pemegang Polis (sesuai identitas)
              </label>
              <input
                type="text"
                value={policyholder}
                onChange={(e) => handlePolicyholderChange(e.target.value)}
                placeholder="Masukkan nama pemegang polis"
                className={inputClass}
              />
            </div>

            {/* CHECKBOX */}
            <div className="md:col-span-2">
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-blue-50/70 px-3 py-3">
                <input
                  type="checkbox"
                  checked={samePerson}
                  onChange={(e) => handleSamePersonChange(e.target.checked)}
                  className="h-4 w-4 accent-[#1D527D]"
                />
                <span className="text-xs font-medium text-slate-700">
                  Tertanggung dan pemegang polis adalah orang yang sama
                </span>
              </label>
            </div>

            {/* TERTANGGUNG */}
            <div className="md:col-span-2">
              <label className={labelClass}>
                Nama Tertanggung (sesuai identitas)
              </label>
              <input
                type="text"
                value={insured}
                onChange={(e) => setInsured(e.target.value)}
                disabled={samePerson}
                placeholder="Masukkan nama tertanggung"
                className={`${inputClass} disabled:bg-slate-50 disabled:text-slate-400`}
              />
            </div>

            {/* TANGGAL LAHIR */}
            <div>
              <label className={labelClass}>Tanggal Lahir Tertanggung</label>
              <div className="relative">
                <CalendarDays
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input type="date" className={`${inputClass} pl-10`} />
              </div>
            </div>

            {/* PREMI */}
            <div>
              <label className={labelClass}>Premi</label>
              <div className="relative">
                <Wallet
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={premi}
                  onChange={(e) => {
                    const angka = e.target.value.replace(/\D/g, "");
                    setPremi(
                      angka ? Number(angka).toLocaleString("en-US") : "",
                    );
                  }}
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            {/* VALUTA */}
            <div>
              <label className={labelClass}>Jenis Valuta</label>
              <select className={inputClass} defaultValue="IDR">
                <option value="IDR">IDR - Rupiah</option>
                <option value="USD">USD - US Dollar</option>
              </select>
            </div>

            {/* TANGGAL MASUK */}
            <div>
              <label className={labelClass}>Tanggal Masuk</label>
              <input type="date" className={inputClass} />
            </div>

            {/* TENOR */}
            <div>
              <label className={labelClass}>Tenor</label>
              <select className={inputClass} defaultValue="">
                <option value="" disabled>
                  Pilih tenor
                </option>
                <option value="12/12">12/12</option>
                <option value="6/12">6/12</option>
                <option value="3/12">3/12</option>
                <option value="1/12">1/12</option>
              </select>
            </div>

            {/* NO SLIP */}
            <div>
              <label className={labelClass}>No. Slip (sesuai PB)</label>
              <input
                type="text"
                placeholder="Masukkan nomor slip"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* DOKUMEN PENDUKUNG */}
        <section className="mt-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:p-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#286C91]">
              <FileCheck2 size={20} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Dokumen Pendukung
              </h2>
              <p className="text-xs text-slate-400">
                Upload dokumen yang diperlukan
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {documents.map((doc) => (
              <UploadField
                key={doc.id}
                id={doc.id}
                title={doc.title}
                description={doc.description}
              />
            ))}
          </div>
        </section>

        {/* CATATAN */}
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 p-3">
          <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#286C91]" />
          <p className="text-xs leading-relaxed text-slate-600">
            Pastikan data identitas, informasi premi, dan dokumen pendukung
            telah sesuai sebelum pengajuan diproses.
          </p>
        </div>

        {/* ACTION BUTTON */}
        <div className="mt-5 mb-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button
            type="button"
            className="flex h-11 items-center justify-center gap-2
               rounded-xl bg-[#1D527D] px-5 text-sm
               font-semibold text-white shadow-sm
               transition hover:bg-[#286C91]
               active:scale-[0.98]"
          >
            <ShieldCheck size={17} />
            Submit Pengajuan
          </button>
        </div>
      </div>
    </main>
  );
}
