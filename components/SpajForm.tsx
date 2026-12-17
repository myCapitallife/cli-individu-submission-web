"use client";

import { apiClient, ApiError } from "@/lib/apiClient";
import { useState, useEffect, type FormEvent } from "react";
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

type Product = {
  product_code: string;
  product_name: string;
  currency_code: string;
  min_premi: string;
  tenor_code: string;
  tenor_name: string;
};
type DocumentType = {
  doc_code: string;
  doc_name: string;
  allowed_extensions: string;
  max_size_mb: number;
  required_at_stage: string;
};
type Options = {
  previous: { no_spaj: string; reject_reason: string | null } | null;
  products: Product[];
  documents: DocumentType[];
  assigned: boolean;
};
type Receipt = { submission_no: string; no_spaj: string };

function UploadField({
  title,
  description,
  id,
  accept,
}: {
  title: string;
  description: string;
  id: string;
  accept: string;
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
            name={`documents[${id}]`}
            accept={accept}
            type="file"
            className="sr-only"
            onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
          />

          {fileName && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700">
              <Paperclip size={13} />
              <span className="truncate">{fileName}</span>
              <button
                type="button"
                className="ml-auto text-red-600"
                onClick={() => {
                  const field = document.getElementById(id) as HTMLInputElement;
                  field.value = "";
                  setFileName("");
                }}
              >
                Hapus
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SpajForm({
  from = null,
  onCreated,
}: {
  from?: string | null;
  onCreated?: (receipt: Receipt) => void;
}) {
  const isPfa = !!onCreated;
  const base = isPfa ? "/api/pfa" : "/api/spaj";
  const [samePerson, setSamePerson] = useState(false);
  const [policyholder, setPolicyholder] = useState("");
  const [insured, setInsured] = useState("");
  const [premi, setPremi] = useState("");
  const [remarks, setRemarks] = useState("");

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

  const [options, setOptions] = useState<Options | null>(null);
  const [productCode, setProductCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const query = from ? "?from=" + encodeURIComponent(from) : "";
    apiClient<Options>(base + "/options" + query, {
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return;
        setOptions(result);
        setProductCode(result.products[0]?.product_code ?? "");
      })
      .catch((err) => {
        if (!controller.signal.aborted)
          setError(
            err instanceof ApiError
              ? err.message
              : "Data pengajuan tidak dapat dimuat.",
          );
      });
    return () => controller.abort();
  }, [base, from]);

  const products = [
    ...new Map(options?.products.map((p) => [p.product_code, p])).values(),
  ];
  const tenors =
    options?.products.filter((p) => p.product_code === productCode) ?? [];
  const product = tenors[0];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!options?.assigned || pending || !product) return;
    const body = new FormData(event.currentTarget);
    body.set("same_person", samePerson ? "1" : "0");
    body.set("premi", premi.replaceAll(",", ""));
    if (Number(body.get("premi")) < Number(product.min_premi)) {
      return setError("Premi kurang dari batas minimum produk.");
    }
    for (const doc of options.documents) {
      const key = `documents[${doc.doc_code}]`;
      const file = body.get(key);
      if (!(file instanceof File) || !file.name) {
        if (doc.required_at_stage === "PR")
          return setError(`Unggah ${doc.doc_name}.`);
        body.delete(key);
      } else if (!file.size || file.size > doc.max_size_mb * 1024 * 1024) {
        return setError(
          `${doc.doc_name}: file harus berisi data dan maksimal ${doc.max_size_mb} MB.`,
        );
      }
    }
    setPending(true);
    setError("");
    try {
      const result = await apiClient<Receipt>(base, { method: "POST", body });
      if (onCreated) onCreated(result);
      else setReceipt(result);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Koneksi terputus. Periksa riwayat sebelum mencoba lagi.",
      );
    } finally {
      setPending(false);
    }
  }

  if (receipt)
    return (
      <main className="min-h-dvh bg-slate-100 px-4 py-12">
        <section
          role="status"
          className="mx-auto max-w-md rounded-2xl bg-white p-7 text-center shadow-sm"
        >
          <FileCheck2 className="mx-auto text-teal-600" size={44} />
          <h1 className="mt-4 text-xl font-bold text-slate-800">
            Pengajuan berhasil dikirim
          </h1>
          <p className="mt-2 break-words text-sm text-slate-600">
            SPAJ {receipt.no_spaj} menunggu pemeriksaan PFA.
          </p>
          <p className="my-5 rounded-xl bg-blue-50 p-4 font-semibold text-blue-900">
            {receipt.submission_no}
          </p>
          <Link
            href="/spaj"
            onClick={() => setReceipt(null)}
            className="block rounded-xl bg-[#1D527D] p-3 text-sm font-semibold text-white"
          >
            Lihat daftar pengajuan
          </Link>
        </section>
      </main>
    );

  const inputClass =
    "mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

  const labelClass = "text-xs font-semibold text-slate-600";

  return (
    <div
      role={isPfa ? undefined : "main"}
      className={isPfa ? undefined : "min-h-dvh w-full bg-slate-100"}
    >
      <div
        className={
          isPfa ? undefined : "mx-auto w-full max-w-5xl px-3 py-4 md:px-6"
        }
      >
        {!isPfa && (
          <header className="portal-header gap-3 rounded-2xl bg-gradient-to-r from-[#142F4D] via-[#1D527D] to-[#286C91] px-4 text-white shadow-md">
            <Link
              href="/spaj"
              aria-label="Kembali ke daftar SPAJ"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 transition hover:bg-white/25 active:scale-95"
            >
              <ArrowLeft size={21} />
            </Link>

            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-wide">
                Tambah Pengajuan SPAJ
              </h1>
              <p className="mt-1 truncate text-xs text-blue-100">
                Lengkapi informasi dan dokumen pengajuan
              </p>
            </div>
          </header>
        )}

        {!options && (
          <p role="status" className="mt-4 text-sm text-slate-700">
            {error || "Memuat data pengajuan..."}
          </p>
        )}
        {options && !options.assigned && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
          >
            PFA belum ditentukan atau tidak aktif. Hubungi administrator sebelum
            mengirim pengajuan.
          </p>
        )}
        {options && !product && (
          <p role="alert">Produk aktif tidak tersedia.</p>
        )}
        {options && (
          <form onSubmit={submit}>
            {options.previous && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                <strong>
                  Pengajuan baru untuk SPAJ {options.previous.no_spaj}
                </strong>
                <p className="mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
                  Alasan penolakan sebelumnya:{" "}
                  {options.previous.reject_reason || "Tidak ada catatan."}
                </p>
                <p className="mt-2">
                  Lengkapi kembali data dan unggah dokumen. Nomor pengajuan baru
                  dibuat saat submit.
                </p>
              </div>
            )}
            <fieldset disabled={pending}>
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
                      required
                      name="no_spaj"
                      defaultValue={options.previous?.no_spaj ?? ""}
                      maxLength={50}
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
                      required
                      name="policyholder"
                      maxLength={150}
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
                        onChange={(e) =>
                          handleSamePersonChange(e.target.checked)
                        }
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
                      required
                      name="insured"
                      maxLength={150}
                      value={insured}
                      onChange={(e) => setInsured(e.target.value)}
                      disabled={samePerson}
                      placeholder="Masukkan nama tertanggung"
                      className={`${inputClass} disabled:bg-slate-50 disabled:text-slate-400`}
                    />
                  </div>

                  {/* TANGGAL LAHIR */}
                  <div>
                    <label className={labelClass}>
                      Tanggal Lahir Tertanggung
                    </label>
                    <div className="relative">
                      <CalendarDays
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        required
                        name="birth_date"
                        type="date"
                        className={`${inputClass} pl-10`}
                      />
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
                        required
                        maxLength={21}
                        inputMode="numeric"
                        placeholder="0"
                        value={premi}
                        onChange={(e) => {
                          const angka = e.target.value.replace(/\D/g, "");
                          setPremi(
                            angka
                              ? BigInt(angka.slice(0, 16)).toLocaleString(
                                  "en-US",
                                )
                              : "",
                          );
                        }}
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                    {product && (
                      <p className="mt-1 text-xs text-slate-500">
                        Minimum {product.currency_code}{" "}
                        {Number(product.min_premi).toLocaleString("en-US")}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className={labelClass}>Jenis Valuta</label>
                    <select
                      required
                      name="product_code"
                      className={inputClass}
                      value={productCode}
                      onChange={(e) => setProductCode(e.target.value)}
                    >
                      {products.map((p) => (
                        <option key={p.product_code} value={p.product_code}>
                          {p.currency_code}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* TANGGAL MASUK */}
                  <div>
                    <label className={labelClass}>Tanggal Masuk</label>
                    <input
                      required
                      name="submission_date"
                      type="date"
                      className={inputClass}
                    />
                  </div>

                  {/* TENOR */}
                  <div>
                    <label className={labelClass}>Tenor</label>
                    <select
                      required
                      key={productCode}
                      name="tenor_code"
                      className={inputClass}
                      defaultValue=""
                    >
                      <option value="" disabled>
                        Pilih tenor
                      </option>
                      {tenors.map((t) => (
                        <option key={t.tenor_code} value={t.tenor_code}>
                          {t.tenor_code}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* NO SLIP */}
                  <div>
                    <label className={labelClass}>No. Slip (sesuai PB)</label>
                    <input
                      type="text"
                      required
                      name="nomor_slip_pb"
                      maxLength={100}
                      placeholder="Masukkan nomor slip"
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              {/* DOKUMEN PENDUKUNG */}
              {!isPfa && (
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
                    {options.documents.map((doc) => (
                      <UploadField
                        key={doc.doc_code}
                        id={doc.doc_code}
                        title={doc.doc_name}
                        accept={doc.allowed_extensions
                          .split(",")
                          .map((ext) => "." + ext)
                          .join(",")}
                        description={`${doc.required_at_stage === "PR" ? "Wajib" : "Opsional"} · ${doc.allowed_extensions} · maks. ${doc.max_size_mb} MB`}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* CATATAN */}
              <section className="mt-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:p-5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="remarks"
                    className="text-sm font-bold text-slate-800"
                  >
                    Catatan{" "}
                    <span className="font-normal text-slate-500">
                      (opsional)
                    </span>
                  </label>
                  <span
                    id="remarks-count"
                    className="text-xs tabular-nums text-slate-500"
                  >
                    {remarks.length}/500 karakter
                  </span>
                </div>
                <textarea
                  id="remarks"
                  name="remarks"
                  rows={3}
                  maxLength={500}
                  aria-describedby="remarks-count"
                  value={remarks}
                  onChange={(event) => setRemarks(event.target.value)}
                  placeholder={
                    isPfa
                      ? "Tambahkan catatan pengajuan"
                      : "Tambahkan catatan untuk PFA"
                  }
                  className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </section>

              <div className="mt-4 flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 p-3">
                <ShieldCheck
                  size={17}
                  className="mt-0.5 shrink-0 text-[#286C91]"
                />
                <p className="text-xs leading-relaxed text-slate-600">
                  {isPfa
                    ? "Pengajuan akan masuk ke Worklist atas nama Anda. Dokumen dapat dilengkapi di sana."
                    : "Pastikan data identitas, informasi premi, dan dokumen pendukung telah sesuai sebelum pengajuan diproses."}
                </p>
              </div>

              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}
              <div className="mt-5 mb-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                <button
                  type="submit"
                  disabled={!options.assigned || !product || pending}
                  className="disabled:opacity-50 flex h-11 items-center justify-center gap-2
               rounded-xl bg-[#1D527D] px-5 text-sm
               font-semibold text-white shadow-sm
               transition hover:bg-[#286C91]
               active:scale-[0.98]"
                >
                  <ShieldCheck size={17} />
                  {pending
                    ? "Menyimpan..."
                    : isPfa
                      ? "Simpan Pengajuan"
                      : "Submit Pengajuan"}
                </button>
              </div>
            </fieldset>
          </form>
        )}
      </div>
    </div>
  );
}
