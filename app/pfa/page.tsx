"use client";
import { HistoryHint, HistoryPages, useHistoryFilter, type HistoryPage } from "@/app/HistoryControls";
import { useSearchParams } from "next/navigation";
import SpajForm from "@/components/SpajForm";
import { LoadingFallback } from "@/components/GlobalLoading";
import { Suspense, useState } from "react";
import Link from "next/link";
import {
  Search,
  ChevronRight,
  RefreshCw,
  Inbox,
  CirclePlus,
  History,
  Undo2,
  X,
  CalendarDays,
  UserRound,
} from "lucide-react";
import {
  Status,
  statuses,
  dateText,
  money,
  usePfa,
  type Submission,
} from "./shared";
import UserProfileDropdown from "@/components/UserProfileDropdown";

export default function PfaPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Portal />
    </Suspense>
  );
}
function Portal() {
  const params = useSearchParams();
  const tab = params.get("tab");
  const history = tab === "riwayat";
  const returns = tab === "retur";
  const [source, setSource] = useState("");
  const adding = tab === "tambah";
  const [success, setSuccess] = useState(
    params.get("submitted") === "1"
      ? "Pengajuan berhasil disubmit. Lihat detailnya di Riwayat."
      : "",
  );
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  function reset() {
    setQuery("");
    setSource("");
    setLimit(15); setPage(1);
    setStatus("");
    setStart("");
    setEnd("");
  }

  const [status, setStatus] = useState("");
  const {query, term: historyTerm, page, setPage, setQuery} = useHistoryFilter();
  const filtersQuery = new URLSearchParams({tab: "history", page: String(page), q: historyTerm, start, end, status});
  const { data, notice, retry } = usePfa<HistoryPage<Submission>>(
    `/api/pfa?${history ? filtersQuery : "tab=active"}`
  );
  const [limit, setLimit] = useState(15);
  const all = data?.data ?? [];
  const pending = all.filter((s) =>
    ["SUBMITTED_BY_PR", "IN_REVIEW_BY_PFA"].includes(s.submission_status),
  );
  const returned = all.filter((s) => s.return_source)
    .sort((a, b) => (a.return_at || "9999").localeCompare(b.return_at || "9999"));
  const rows = history ? all : returns ? returned : pending;
  const search = query.trim().toLowerCase();
  const matches = history ? rows : rows.filter((s) =>
    [
      s.no_spaj,
      s.submission_no,
      s.policyholder,
      s.insured,
      s.pr_full_name,
      s.pr_user_code,
      s.branch_name,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search),
  );
  const filtered = returns && source ? matches.filter(s => s.return_source === source) : matches;
  return (
    <main className="mx-auto min-h-dvh max-w-5xl space-y-4 px-3 py-4 sm:p-6">
      <header className="portal-header gap-3 rounded-2xl bg-gradient-to-r from-[#142F4D] via-[#1D527D] to-[#286C91] px-5 text-white shadow-md">
        <span className="border-r border-white/25 pr-3 text-base font-black tracking-tight">
          CL<i className="text-sky-300">X</i>
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-bold tracking-tight">
            Pengajuan SPAJ
          </h1>
          <p className="mt-1 text-xs text-blue-100">Portal PFA</p>
        </div>
        <UserProfileDropdown />
      </header>
      <nav
        aria-label="Menu pengajuan"
        className="flex gap-1.5 rounded-2xl border border-slate-100 bg-white p-1.5 shadow-sm"
      >
        {[
          {
            key: "tambah",
            label: "Tambah",
            icon: CirclePlus,
            activeStyle: "bg-emerald-100 text-emerald-700",
            iconStyle: "text-emerald-600",
            hoverStyle: "hover:bg-emerald-50",
          },
          {
            key: "",
            label: "Worklist",
            icon: Inbox,
            activeStyle: "bg-violet-100 text-violet-700",
            iconStyle: "text-violet-600",
            hoverStyle: "hover:bg-violet-50",
          },
          {
            key: "retur",
            label: "Retur",
            icon: Undo2,
            activeStyle: "bg-rose-100 text-rose-800",
            iconStyle: "text-rose-600",
            hoverStyle: "hover:bg-rose-50",
          },
          {
            key: "riwayat",
            label: "Riwayat",
            icon: History,
            activeStyle: "bg-orange-100 text-orange-700",
            iconStyle: "text-orange-600",
            hoverStyle: "hover:bg-orange-50",
          },
        ].map(
          ({ key, label, icon: Icon, activeStyle, iconStyle, hoverStyle }) => {
            const active =
              key === (adding ? "tambah" : history ? "riwayat" : returns ? "retur" : "");

            return (
              <Link
                key={key}
                href={key ? "/pfa?tab=" + key : "/pfa"}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  reset();
                  setSuccess("");
                }}
                className={`
            relative flex min-w-0 flex-1 flex-col items-center justify-center
            gap-1.5 rounded-xl px-2 py-3
            text-center text-xs font-semibold
            transition-all duration-200
            active:scale-[0.97]
            sm:flex-row sm:gap-2 sm:text-sm
            ${active ? activeStyle : `text-slate-500 ${hoverStyle}`}
          `}
              >
                <Icon
                  size={20}
                  strokeWidth={1.8}
                  className={iconStyle}
                  aria-hidden="true"
                />

                <span className="inline-flex flex-wrap items-center justify-center gap-1">
                  {label}

                  {key === "retur" && data && !history && (
                    <span className="absolute right-0.5 top-0.5 min-w-5 rounded-full sm:static bg-rose-200 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                      {returned.length}
                    </span>
                  )}
                  {!key && data && !history && (
                    <span className="absolute right-0.5 top-0.5 min-w-5 rounded-full sm:static bg-violet-200/80 px-1.5 py-0.5 text-[10px] font-bold text-violet-700">
                      {pending.length}
                    </span>
                  )}
                </span>
              </Link>
            );
          },
        )}
      </nav>
      {!adding && !history && success && (
        <p
          role="status"
          className="rounded-xl bg-teal-50 p-3 text-sm text-teal-900"
        >
          {success}
        </p>
      )}
      {adding ? (
        <SpajForm
          onCreated={({ submission_no }) => {
            reset();
            setSuccess(
              "Pengajuan " +
                submission_no +
                " berhasil disimpan dan masuk ke Worklist.",
            );
            window.history.replaceState(null, "", "/pfa");
            retry();
          }}
        />
      ) : (
        <>
          {history && <HistoryHint />}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 p-3 sm:p-4">
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:ring-2 focus-within:ring-sky-200">
                <Search size={18} className="shrink-0 text-slate-500" />
                <input
                  type="search" maxLength={100}
                  aria-label="Cari pengajuan"
                  placeholder={history ? "Cari SPAJ, polis, nama, PR, cabang" : "Cari SPAJ, nama, PR, cabang"}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setLimit(15); setPage(1);
                  }}
                  className="h-11 min-w-0 flex-1 text-sm outline-none"
                />
                {query && (
                  <button
                    aria-label="Hapus pencarian"
                    onClick={() => setQuery("")}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              <button
                onClick={retry}
                aria-label="Muat ulang"
                title="Muat ulang"
                className="rounded-xl border border-slate-200 p-3 text-[#1D527D] hover:bg-sky-50"
              >
                <RefreshCw size={18} />
              </button>
            </div>
            {returns && (
              <div className="flex flex-wrap gap-2 px-4 pb-4" aria-label="Sumber retur">
                {["", "MS", "NBUW"].map((key) => (
                  <button key={key} type="button" aria-pressed={source === key}
                    onClick={() => { setSource(key); setLimit(15); setPage(1); }}
                    className={"rounded-full px-3 py-2 text-xs font-semibold " +
                      (source === key ? "bg-rose-700 text-white" : "bg-slate-100 text-slate-700")}>
                    {key || "Semua"} ({matches.filter((s) => !key || s.return_source === key).length})
                  </button>
                ))}
              </div>
            )}
            {history && (
              <div className="grid gap-3 px-4 pb-4 text-xs text-slate-600 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
                <label>
                  Status
                  <select
                    className="mt-1 block h-10 w-full rounded-lg border border-slate-200 px-2"
                    value={status}
                    onChange={(e) => {
                      setStatus(e.target.value);
                      setLimit(15); setPage(1);
                    }}
                  >
                    <option value="">Semua status</option>
                    {Object.keys(statuses).map((code) => (
                      <option key={code} value={code}>
                        {statuses[code] ||
                          all.find((s) => s.submission_status === code)
                            ?.status_name ||
                          code}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Tanggal masuk dari
                  <input
                    type="date"
                    className="mt-1 block h-10 w-full rounded-lg border border-slate-200 px-2"
                    max={end || undefined}
                    value={start}
                    onChange={(e) => {
                      setStart(e.target.value);
                      setLimit(15); setPage(1);
                    }}
                  />
                </label>
                <label>
                  Sampai dengan
                  <input
                    type="date"
                    className="mt-1 block h-10 w-full rounded-lg border border-slate-200 px-2"
                    min={start || undefined}
                    value={end}
                    onChange={(e) => {
                      setEnd(e.target.value);
                      setLimit(15); setPage(1);
                    }}
                  />
                </label>
                <button
                  className="h-10 font-semibold text-sky-800"
                  onClick={reset}
                >
                  Atur ulang
                </button>
                {start && end && start > end && (
                  <p role="alert" className="text-red-700 sm:col-span-full">
                    Tanggal akhir harus sama dengan atau setelah tanggal awal.
                  </p>
                )}
              </div>
            )}
          </section>
          {!data ? notice : <>
          <div className="flex items-center justify-between px-1 text-xs text-slate-500">
            <span aria-live="polite">{history ? data.total : filtered.length} pengajuan</span>
            {returns && <span>Retur terlama dahulu</span>}
          </div>
          <div className="space-y-3">
            {filtered.slice(0, limit).map((s) => (
              <Link
                key={s.submission_no}
                href={
                  "/pfa/" +
                  encodeURIComponent(s.submission_no) +
                  (history ? "?history=1" : returns ? "?retur=1" : "")
                }
                className="group block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-sky-300 hover:shadow-md sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
                    <span className="break-all text-sm font-bold text-[#1D527D]">
                      {s.no_spaj}
                    </span>
                    <span className="text-xs text-slate-500">
                      {s.submission_no}
                    </span>
                  </div>
                  <Status item={s} />
                </div>
                <div className="mt-3 grid grid-cols-[1fr_auto] items-center gap-3 sm:grid-cols-[1fr_auto_auto]">
                  <div className="min-w-0">
                    <h2 className="break-words font-bold text-slate-900">
                      {s.policyholder || "Tanpa nama"}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {s.product_name} · {s.tenor_code}
                    </p>
                  </div>
                  <div className="col-start-1 sm:col-start-2 sm:text-right">
                    <p className="text-xs text-slate-500">Premi</p>
                    <p className="font-semibold tabular-nums text-slate-800">
                      {money(s)}
                    </p>
                  </div>
                  <ChevronRight
                    size={20}
                    className="col-start-2 row-start-1 text-slate-400 group-hover:text-sky-700 sm:col-start-3"
                  />
                </div>
                <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <UserRound size={14} />{" "}
                    <b className="rounded-md bg-sky-50 px-2 py-1 text-sky-900">
                      {s.source_role}
                    </b>{" "}
                    {s.pr_full_name} · {s.branch_name}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={14} /> Masuk{" "}
                    {dateText(s.submission_date)}
                  </span>
                </div>
                {returns && (
                  <div className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-950">
                    <div className="flex flex-wrap justify-between gap-1 text-xs">
                      <strong>{s.return_name || s.return_by || "—"} · {s.return_source}</strong>
                      <span>{dateText(s.return_at)} {s.return_at?.slice(11, 16)}</span>
                    </div>
                    <p className="my-2 whitespace-pre-wrap break-words">{s.return_reason || "Alasan tidak tersedia."}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-800">Perbaiki Data <ChevronRight size={14}/></span>
                  </div>
                )}
              </Link>
            ))}
            {!filtered.length && (
              <div className="rounded-2xl bg-white px-4 py-12 text-center text-sm text-slate-500">
                <Inbox className="mx-auto mb-3 text-slate-400" />
                {!rows.length
                  ? returns ? "Tidak ada retur yang perlu diperbaiki." : !history
                    ? "Tidak ada pengajuan yang menunggu pemeriksaan."
                    : "Belum ada pengajuan yang ditugaskan kepada Anda."
                  : "Tidak ada pengajuan yang sesuai dengan filter."}
              </div>
            )}
            {filtered.length > limit && (
              <button
                className="w-full py-3 text-sm font-bold text-[#1D527D]"
                onClick={() => setLimit(limit + 15)}
              >
                Tampilkan lebih banyak
              </button>
            )}
          </div>
          {history && <HistoryPages result={data} go={setPage} />}
          </>}
        </>
      )}
    </main>
  );
}
