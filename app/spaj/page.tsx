"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  Paperclip,
  FilePlus2,
  CalendarDays,
  UserRound,
} from "lucide-react";
import { useEffect, useState } from "react";

import { apiClient, ApiError } from "@/lib/apiClient";

type Submission = {
  submission_no: string;
  no_spaj: string;
  full_name: string;
  premi: string;
  mata_uang: string;
  tenor_code: string;
  submission_date: string;
  status_name: string;
  submission_status: string;
  reject_reason: string | null;
  rejected_at: string | null;
  has_proof: number | string;
  can_reapply: number | string;
};

const statusStyle: Record<string, string> = {
  POLIS_ISSUED: "bg-emerald-50 text-emerald-700",
  REJECTED_BY_MS: "bg-rose-50 text-rose-700",
  RETURNED_BY_MS: "bg-orange-50 text-orange-800",
  APPROVED_BY_MS: "bg-teal-50 text-teal-700",
  REJECTED_BY_PFA: "bg-amber-50 text-amber-700",
};

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function SpajPage() {
  const [recentSubmissions, setRecentSubmissions] = useState<Submission[]>([]);
  const [notice, setNotice] = useState("Memuat riwayat...");

  useEffect(() => {
    const controller = new AbortController();
    apiClient<{ data: Submission[] }>("/api/spaj", {
      signal: controller.signal,
    })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        setRecentSubmissions(data);
        setNotice("");
      })
      .catch((err) => {
        if (!controller.signal.aborted)
          setNotice(
            err instanceof ApiError
              ? err.message
              : "Riwayat tidak dapat dimuat.",
          );
      });
    return () => controller.abort();
  }, []);

  return (
    <main className="min-h-[100dvh] w-full bg-slate-100">
      <div className="mx-auto w-full max-w-5xl px-4 py-4 md:px-6">
        {/* HEADER */}
        <header className="portal-header justify-between rounded-2xl bg-gradient-to-r from-[#142F4D] via-[#1D527D] to-[#286C91] px-4 text-white shadow-md">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 transition hover:bg-white/25 active:scale-95"
              aria-label="Kembali ke dashboard"
            >
              <ArrowLeft size={21} />
            </Link>

            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-wide">
                Pengajuan SPAJ
              </h1>
              <p className="mt-1 truncate text-xs text-blue-100">
                Riwayat pengajuan
              </p>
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
          {/* HEADER DAFTAR PENGAJUAN */}
          <div className="mb-3 flex items-center justify-between px-1">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Daftar Pengajuan
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Diajukan atau ditolak dalam 14 hari terakhir
              </p>
            </div>

            <span className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm">
              {recentSubmissions.length} Pengajuan
            </span>
          </div>

          {/* LIST PENGAJUAN */}
          <div className="space-y-2.5">
            {notice ? (
              <p role="status" className="p-4 text-sm text-slate-600">
                {notice}
              </p>
            ) : recentSubmissions.length > 0 ? (
              recentSubmissions.map((item) => (
                <article
                  key={item.submission_no}
                  className="relative rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:border-blue-200 hover:shadow-md"
                >
                  {/* TANGGAL & STATUS */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <CalendarDays
                        size={14}
                        strokeWidth={1.8}
                        className="text-slate-400"
                      />
                      <span>{formatDate(item.submission_date)}</span>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        statusStyle[item.submission_status] ??
                        "bg-blue-50 text-blue-700"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {item.submission_status === "REJECTED_BY_PFA"
                        ? "Ditolak PFA"
                        : item.status_name}
                    </span>
                  </div>

                  {/* PEMEGANG POLIS */}
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1D527D]">
                      <UserRound size={21} strokeWidth={1.7} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] text-slate-400">
                        Pemegang Polis
                      </p>
                      <h3 className="mt-0.5 break-words text-sm font-semibold leading-snug text-slate-800">
                        {item.full_name || "-"}
                      </h3>
                    </div>
                  </div>

                  {/* INFORMASI PREMI */}
                  <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-3">
                    {/* PREMI */}
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] text-slate-500">Premi</p>
                      <p className="mt-1 break-words text-base font-bold tracking-tight text-[#1D527D] tabular-nums">
                        {Number(item.premi).toLocaleString("id-ID")}
                      </p>
                    </div>

                    <div className="h-8 w-px shrink-0 bg-slate-200" />

                    {/* MATA UANG */}
                    <div className="shrink-0">
                      <p className="text-[10px] text-slate-500">Valuta</p>
                      <p className="mt-1 text-xs font-semibold text-slate-700">
                        {item.mata_uang || "-"}
                      </p>
                    </div>

                    {/* TENOR */}
                    <div className="shrink-0 pl-1">
                      <p className="text-[10px] text-slate-500">Tenor</p>
                      <p className="mt-1 text-xs font-semibold text-slate-700">
                        {item.tenor_code || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span
                      className={
                        "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium " +
                        (Number(item.has_proof)
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-slate-100 text-slate-600")
                      }
                    >
                      <Paperclip size={14} />
                      Bukti PB ·{" "}
                      {Number(item.has_proof) ? "Tersedia" : "Belum tersedia"}
                    </span>
                    <Link
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-800 after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2"
                      aria-label={"Detail SPAJ " + item.no_spaj}
                      href={"/spaj/" + encodeURIComponent(item.submission_no)}
                    >
                      Detail <ChevronRight size={16} />
                    </Link>
                  </div>
                  {/* NOMOR REFERENSI */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-0.5 text-[10px] text-slate-400">
                    <span>SPAJ {item.no_spaj || "-"}</span>
                    <span>{item.submission_no}</span>
                  </div>
                  {["REJECTED_BY_MS", "REJECTED_BY_PFA"].includes(
                    item.submission_status,
                  ) && (
                    <div className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-900">
                      <strong>
                        Alasan penolakan
                        {item.rejected_at
                          ? " · " + formatDate(item.rejected_at.slice(0, 10))
                          : ""}
                      </strong>
                      <p className="mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
                        {item.reject_reason || "Tidak ada catatan."}
                      </p>
                      {Number(item.can_reapply) === 1 && (
                        <Link
                          href={
                            "/spaj/tambah?from=" +
                            encodeURIComponent(item.submission_no)
                          }
                          className="relative z-10 mt-3 inline-flex items-center gap-2 rounded-xl bg-[#1D527D] px-3 py-2 text-sm font-semibold text-white"
                        >
                          <FilePlus2 size={16} /> Buat pengajuan baru
                        </Link>
                      )}
                    </div>
                  )}
                </article>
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
