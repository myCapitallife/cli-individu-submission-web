"use client";

import { HistoryHint } from "@/app/HistoryControls";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  History,
  KeyRound,
  LogOut,
  RefreshCw,
  Search,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { isApprover } from "@/lib/approval";
import { apiClient } from "@/lib/apiClient";
import {
  List as RateList,
  BbcRequest as RateRequest,
} from "../deviasi/deviasi-obligor/Panel";
import {
  List as GeneralList,
  BbcRequest as GeneralRequest,
} from "../deviasi/deviasi-lain/Panel";

type View = "pending" | "request" | "decisions" | "history";
type Counts = { obligor: number; non_obligor: number };
const categories = [
  {
    key: "obligor",
    name: "Obligor",
    url: "/api/special-rates",
    List: RateList,
    Request: RateRequest,
  },
  {
    key: "non_obligor",
    name: "Non Obligor",
    url: "/api/general-deviations",
    List: GeneralList,
    Request: GeneralRequest,
  },
] as const;
const titles = {
  pending: "Approval Pengajuan",
  request: "Pengajuan Baru",
  decisions: "Riwayat",
  history: "Riwayat",
};
const navClass =
  "flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-semibold text-slate-600 hover:bg-slate-100 aria-current:bg-sky-50 aria-current:text-sky-900 sm:flex-row sm:gap-2 sm:text-sm";

export default function ApprovalPage() {
  const { user, logout } = useAuth();
  const level = user?.level_code;
  const bbc = level === "BBC";
  const [view, setView] = useState<View>("pending");
  const [index, setIndex] = useState(0);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [revision, refresh] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const history = view === "history" || view === "decisions";
  const { key, name, url, List, Request } = categories[index];
  const path =
    url + "?" + new URLSearchParams({ tab: view, page: String(page), q });

  useEffect(() => {
    if (!isApprover(level)) return;
    let current: AbortController | undefined;
    async function load() {
      if (document.hidden) return;
      current?.abort();
      const controller = new AbortController();
      current = controller;
      try {
        const data = await apiClient<Counts>("/api/approvals/counts", {
          signal: controller.signal,
        });
        if (!controller.signal.aborted) setCounts(data);
      } catch {
        if (!controller.signal.aborted) setCounts(null);
      }
    }
    void load();
    const timer = window.setInterval(load, 60000);
    document.addEventListener("visibilitychange", load);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
      current?.abort();
    };
  }, [level, revision, view]);

  if (!user || !isApprover(level)) return null;
  function change(next: View, nextIndex = index) {
    if (next === view && nextIndex === index) return;
    setView(next);
    setIndex(nextIndex);
    setPage(1);
    setSearch("");
    setQ("");
    setNotice("");
    setError("");
  }
  async function signOut() {
    if (!window.confirm("Keluar dari aplikasi?")) return;
    setLeaving(true);
    try {
      await logout();
    } catch {
      setLeaving(false);
      setError("Gagal keluar. Silakan coba lagi.");
    }
  }
  function decided(message: string, lastItem: boolean) {
    if (lastItem && page > 1) setPage(page - 1);
    setCounts((prev) =>
      prev ? { ...prev, [key]: Math.max(0, prev[key] - 1) } : null,
    );
    refresh((n) => n + 1);
    setNotice(message);
  }
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-4 bg-slate-100 px-3 pt-3 text-slate-900 sm:px-6 sm:pt-5">
      <header className="portal-header gap-1.5 min-[375px]:gap-3 rounded-2xl bg-gradient-to-r from-[#142F4D] via-[#1D527D] to-[#286C91] px-2 text-white shadow-sm min-[375px]:px-4 sm:px-6">
        <span className="shrink-0 border-r border-white/25 pr-1.5 text-lg font-black leading-tight tracking-tight min-[375px]:pr-3 min-[375px]:text-xl sm:text-2xl">
          CL<span className="italic text-sky-300">X</span>
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-[13px] font-bold leading-tight min-[375px]:text-sm sm:text-xl">
            {titles[view]}
          </h1>
          <p className="truncate text-xs text-blue-100">
            {user.full_name || user.user_code} · {level}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {bbc && (
            <Link
              href="/ubah-password"
              aria-label="Ubah password"
              title="Ubah password"
              className="rounded-xl p-3 hover:bg-white/15"
            >
              <KeyRound size={18} />
            </Link>
          )}
          <button
            aria-label="Logout"
            title="Logout"
            disabled={leaving}
            onClick={signOut}
            className="rounded-xl bg-white/10 p-3 hover:bg-white/20"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>
      {history && bbc && (
        <div
          role="group"
          aria-label="Jenis riwayat"
          className="relative grid grid-cols-2 border-b border-slate-200 text-xs font-semibold text-slate-500 sm:text-sm"
        >
          {(["decisions", "history"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              className="min-h-11 rounded-t-xl px-2 transition-colors hover:text-teal-800 focus-visible:outline-teal-600 aria-pressed:text-teal-800"
              aria-pressed={view === mode}
              onClick={() => change(mode)}
            >
              {mode === "decisions" ? "Riwayat Approval" : "Pengajuan Saya"}
            </button>
          ))}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 flex w-1/2 justify-center transition-transform duration-300 ease-out motion-reduce:transition-none"
            style={{ transform: view === "history" ? "translateX(100%)" : "translateX(0)" }}
          >
            <span className="h-0.5 w-20 rounded-full bg-teal-500" />
          </span>
        </div>
      )}
      <div
        role="group"
        aria-label="Jenis pengajuan"
        className="rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-[0_3px_12px_rgba(31,74,90,0.04)]"
      >
        <div className="relative isolate grid grid-cols-2">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 -z-10 w-1/2 rounded-xl bg-linear-to-r from-[#DCF4EC] to-[#E2F2F7] ring-1 ring-inset ring-teal-600/10 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
            style={{ transform: `translateX(${index * 100}%)` }}
          />
          {categories.map((c, i) => (
            <button
              key={c.key}
              type="button"
              aria-pressed={index === i}
              onClick={() => change(view, i)}
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-1 py-2 text-[13px] font-semibold text-slate-500 transition-colors duration-200 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-teal-600 aria-pressed:text-[#12645F] sm:gap-2.5 sm:text-sm"
            >
              {c.name}
              {view === "pending" && (
                <span
                  className={
                    "min-w-6 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums transition-colors duration-200 " +
                    (index === i
                      ? "bg-white/90 text-teal-800 shadow-sm"
                      : "bg-slate-100 text-slate-600")
                  }
                >
                  {counts?.[c.key] ?? "–"}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm text-rose-700">
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"
        >
          <CheckCircle2 size={18} />
          {notice}
        </p>
      )}
      <section className="flex-1 space-y-4" aria-label={name}>
        {view === "request" && bbc ? (
          <Request
            key={key}
            done={(code) => {
              change("history");
              setNotice("Pengajuan " + code + " berhasil dikirim ke BBH.");
            }}
          />
        ) : (
          <>
            {history && <HistoryHint />}
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                setQ(search.trim());
                setPage(1);
                setNotice("");
                refresh((n) => n + 1);
              }}
            >
              <input
                type="search"
                aria-label="Cari pengajuan"
                placeholder="SPAJ, polis, submission, atau nama"
                maxLength={100}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2"
              />
              <button
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#1D527D] px-4 text-sm font-semibold text-white"
                aria-label="Cari"
              >
                <Search size={17} />
                <span className="hidden sm:inline">Cari</span>
              </button>
              <button
                type="button"
                aria-label="Muat ulang daftar dan jumlah pengajuan"
                onClick={() => {
                  setNotice("");
                  refresh((n) => n + 1);
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 text-sky-900"
              >
                <RefreshCw size={17} />
              </button>
            </form>
            <List
              compact
              key={path + ":" + revision}
              pending={view === "pending"}
              done={decided}
              path={path}
              page={page}
              go={(p) => {
                setPage(p);
                setNotice("");
                window.scrollTo(0, 0);
              }}
            />
          </>
        )}
      </section>
      <nav
        aria-label="Menu approval"
        className="sticky bottom-0 z-10 flex gap-1 rounded-t-2xl border border-slate-200 bg-white p-2 pb-[max(8px,env(safe-area-inset-bottom))] shadow-sm"
      >
        <button
          className={navClass}
          aria-current={view === "pending" ? "page" : undefined}
          onClick={() => change("pending")}
        >
          <ClipboardCheck size={19} />
          Approval
        </button>
        {bbc && (
          <button
            className={navClass}
            aria-current={view === "request" ? "page" : undefined}
            onClick={() => change("request")}
          >
            <FilePlus2 size={19} />
            Pengajuan
          </button>
        )}
        <button
          className={navClass}
          aria-current={history ? "page" : undefined}
          onClick={() => change("decisions")}
        >
          <History size={19} />
          Riwayat
        </button>
        <Link className={navClass} href="/profil">
          <UserRound size={19} />
          Profil
        </Link>
        {!bbc && (
          <Link className={navClass} href="/ubah-password">
            <KeyRound size={19} />
            Password
          </Link>
        )}
      </nav>
    </main>
  );
}
