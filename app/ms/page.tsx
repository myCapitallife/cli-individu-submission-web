"use client";
import { HistoryHint, HistoryPages, useHistoryFilter, type HistoryPage } from "@/app/HistoryControls";
import { LoadingFallback } from "@/components/GlobalLoading";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Inbox, FileOutput, History, RefreshCw, Search } from "lucide-react";
import UserProfileDropdown from "@/components/UserProfileDropdown";
import { Status, dateText, money, usePortalQuery } from "../pfa/shared";
import type { MsRow } from "./types";

import ReviewActions from "./ReviewActions";

const decisions = {
  REJECT: "Ditolak MS",
  RETURN_TO_PFA: "Dikembalikan ke PFA",
  APPROVE_RECON: "Rekonsiliasi disetujui",
};
function timestamp(value: string) {
  return [dateText(value), value?.slice(11, 16)].filter(Boolean).join(" · ");
}

export default function Page() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Portal />
    </Suspense>
  );
}
function Portal() {
  const params = useSearchParams();
  const history = params.get("tab") === "riwayat";
  const [result, setResult] = useState("");
  const [filter, setFilter] = useState("Semua");
  const {query, term: historyTerm, page, setPage, setQuery} = useHistoryFilter();
  const filtersQuery = new URLSearchParams({tab: "history", page: String(page), q: historyTerm});
  const { data, notice, retry } = usePortalQuery<HistoryPage<MsRow>>(
    `/api/ms?${history ? filtersQuery : "tab=active"}`
  );
  const [limit, setLimit] = useState(20);
  const pending =
    data?.data.filter((s) => s.submission_status === "SUBMITTED_BY_PFA") ?? [];
  const term = query.trim().toLowerCase();
  const matches = (s: MsRow) =>
    [s.submission_no, s.no_spaj, s.policyholder, s.pfa_full_name, s.pfa_user_code,
      s.product_name, s.product_code, s.nomor_slip_pb, s.company_account_no,
      s.company_bank_name, s.company_account_holder, s.premi, money(s)]
      .join(" ").toLowerCase().includes(term) ||
    (/^[0-9.,]+$/.test(term) && String(s.premi).includes(term.replace(/[.,]/g, "")));
  const worklist = pending.filter(matches);
  const filters = {
    Semua: worklist,
    Baru: worklist.filter((s) => !s.resubmitted),
    Resubmit: worklist.filter((s) => s.resubmitted),
  };
  const rows = history
    ? (data?.data ?? [])
    : filters[filter as keyof typeof filters];
  return (
    <main className="mx-auto min-h-dvh max-w-5xl space-y-4 px-3 py-4 sm:p-6">
      <header className="portal-header gap-3 rounded-2xl bg-gradient-to-r from-[#142F4D] via-[#1D527D] to-[#286C91] px-5 text-white shadow-md">
        <span className="border-r border-white/25 pr-3 text-base font-black tracking-tight">
          CL<i className="text-sky-300">X</i>
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-bold">Rekonsiliasi SPAJ</h1>
          <p className="mt-1 truncate text-xs text-blue-100">
            Marketing Support
          </p>
        </div>
        <UserProfileDropdown />
      </header>
      <nav
        aria-label="Menu rekonsiliasi"
        className="flex flex-wrap gap-1 rounded-2xl border border-slate-100 bg-white p-1.5 shadow-sm"
      >
        {[
          { title: "Worklist", icon: Inbox, href: "/ms", active: !history },
          {
            title: "Riwayat",
            icon: History,
            href: "/ms?tab=riwayat",
            active: history,
          },
          { title: "Surrender", icon: FileOutput, href: "/ms/surrender", active: false },
          { title: "Free Look", icon: FileOutput, href: "/ms/freelook", active: false },
        ].map(({ title, icon: Icon, href, active }) => (
          <Link
            key={title}
            href={href}
            aria-current={active ? "page" : undefined}
            onClick={() => {
              setQuery(""); setResult(""); setFilter("Semua");
              setLimit(20);
            }}
            className={
              "flex flex-1 items-center justify-center gap-1 rounded-xl px-1 py-3 text-xs sm:text-sm font-semibold " +
              (active
                ? "bg-[#1D527D] text-white"
                : "text-slate-600 hover:bg-sky-50")
            }
          >
            <Icon size={18} />
            {title}
            {title === "Worklist" && data && !history && (
              <span className="rounded-full bg-sky-100 px-2 text-xs text-sky-900">
                {pending.length}
              </span>
            )}
          </Link>
        ))}
      </nav>
      {history && <HistoryHint />}
      {result && (
        <p
          role="status"
          className="rounded-xl bg-teal-50 p-3 text-sm text-teal-900"
        >
          {result}
        </p>
      )}
      <div className="flex items-center gap-3 rounded-2xl bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
        <Search size={18} />
        <input
          className="h-10 min-w-0 flex-1 outline-none"
          type="search" maxLength={100}
          aria-label="Cari pengajuan"
          placeholder="Cari SPAJ, nama, slip PB, atau premi"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setLimit(20);
          }}
        />
        <button
          aria-label="Muat ulang"
          onClick={retry}
          className="rounded-lg p-2 hover:bg-sky-50"
        >
          <RefreshCw size={18} />
        </button>
      </div>
      {!history && data && (
        <div className="flex flex-wrap gap-2" aria-label="Filter pengajuan">
          {Object.entries(filters).map(([key, group]) => (
            <button key={key} type="button" aria-pressed={filter===key}
              onClick={() => {setFilter(key);setLimit(20);}}
              className={"rounded-full px-3 py-2 text-xs font-semibold " +
                (filter===key ? "bg-[#1D527D] text-white" : "bg-white text-slate-600 hover:bg-sky-50")}>
              {key} ({group.length})
            </button>
          ))}
        </div>
      )}
      {!data ? (
        notice
      ) : !rows.length ? (
        <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-600">
          {query
            ? "Tidak ada hasil pencarian."
            : history
              ? "Belum ada riwayat pengajuan."
              : "Belum ada pengajuan yang menunggu rekonsiliasi."}
        </p>
      ) : (
        <>
          <div className="flex justify-between px-1 text-xs text-slate-500">
            <span>{history ? data.total : rows.length} pengajuan</span>
            <span>Seluruh PFA</span>
          </div>
          {rows.slice(0, limit).map((s) => (
            <article key={s.submission_no} aria-label={s.no_spaj}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="break-all"><b className="text-sm text-[#1D527D]">{s.no_spaj}</b> · {s.submission_no}</span>
                {history ? <Status item={s}/> : (
                  <span className={"rounded-full px-2.5 py-1 font-semibold " + (s.resubmitted ? "bg-amber-100 text-amber-900" : "bg-sky-50 text-sky-800")}>
                    {s.resubmitted ? "Resubmit" : "Baru"}
                  </span>
                )}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="break-words text-base font-bold text-slate-900">{s.policyholder || "—"}</h2>
                  <p className="text-xs text-slate-500">{s.product_name}</p>
                </div>
                <div className="sm:text-right">
                  <p className="text-xs text-slate-500">Premi</p>
                  <b className="text-lg tabular-nums text-[#16577A]">{money(s)}</b>
                </div>
              </div>
              <dl className="my-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-4">
                {[
                  ["Kategori cashback", s.cashback_type === "KY" ? "KY – Karyawan" : s.cashback_type === "NB" ? "NB – Nasabah reguler" : "—"],
                  ["No. slip PB",s.nomor_slip_pb],
                  ["Bank tujuan",s.company_bank_name],
                  ["No. rekening",s.company_account_no],
                  ["Atas nama",s.company_account_holder],
                ].map(([label,value])=>(
                  <div key={label}><dt className="text-xs text-slate-500">{label}</dt>
                    <dd className="mt-1 break-words text-sm font-semibold text-slate-800">{value || "—"}</dd></div>
                ))}
              </dl>
              <div className="flex flex-wrap justify-between gap-1 text-xs text-slate-600">
                <span>PFA · {s.pfa_full_name || s.pfa_user_code}</span>
                <span>{s.resubmitted ? "Diajukan ulang" : "Masuk"} · {timestamp(s.submitted_at)}</span>
              </div>
              {s.submission_note && <p className="mt-3 whitespace-pre-wrap break-words text-sm text-slate-700">Catatan PFA: {s.submission_note}</p>}
              {(history ? s.decisions : s.decisions.slice(0,1)).map((log) => (
                <div key={log.log_id} className="mt-3 border-l-2 border-sky-200 pl-3 text-xs text-slate-600">
                  <strong>{decisions[log.action_code]}</strong> · {log.action_name || log.action_by} · {timestamp(log.action_at)}
                  {log.remarks && <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-800">{log.remarks}</p>}
                </div>
              ))}
              <ReviewActions key={s.version} s={s} history={history} refresh={retry}
                complete={(message) => {setResult(message); retry();}}/>
            </article>
          ))}

          {rows.length > limit && (
            <button
              className="w-full py-3 text-sm font-bold text-sky-800"
              onClick={() => setLimit(limit + 20)}
            >
              Tampilkan lebih banyak
            </button>
          )}
        </>
      )}
      {history && data && <HistoryPages result={data} go={setPage} />}
    </main>
  );
}
