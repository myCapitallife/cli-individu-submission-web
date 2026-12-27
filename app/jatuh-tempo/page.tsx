"use client";

import { HistoryHint } from "@/app/HistoryControls";
import { useState } from "react";
import {
  CalendarCheck,
  Check,
  Search,
  RefreshCw,
  CalendarDays,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { apiClient, ApiError } from "@/lib/apiClient";
import { Header, dateText, money, usePortalQuery } from "../pfa/shared";

type Item = {
  confirmation_id: number;
  policy_no: string;
  no_spaj: string;
  full_name: string;
  product_code: string;
  tenor_code: string;
  period_no: number;
  initial_premium: string;
  currency_code: string;
  adjusted_end_date: string;
  confirmation_start_date: string;
  confirmation_end_date: string;
  confirmation_status: string;
  decision: "BREAK" | "CONTINUE" | null;
  confirmed_at: string | null;
  surrender_id: number | null;
  surrender_status: string | null;
};
type Result = { data: Item[]; total: number; last_page: number };
type Choice = { id: number; decision: "CONTINUE" | "BREAK" };
const button =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2";

export default function Page() {
  const [history, setHistory] = useState(false);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const params = new URLSearchParams({
    tab: history ? "history" : "active",
    page: String(page),
    q: search,
  });

  return (
    <main className="min-h-dvh bg-slate-100 text-slate-900">
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-4 sm:px-6">
        <Header
          back="/dashboard"
          title="Konfirmasi Jatuh Tempo"
          subtitle="Perpanjangan dan pencairan polis"
        />
        <div className="flex flex-col justify-between gap-3 md:flex-row">
          <div className="flex rounded-xl bg-slate-200/80 p-1">
            {["Perlu konfirmasi", "Riwayat"].map((label, i) => (
              <button
                key={label}
                disabled={busy}
                aria-pressed={history === !!i}
                onClick={() => {
                  setPage(1);
                  setHistory(!!i);
                  setMessage("");
                }}
                className={
                  button +
                  " flex-1 whitespace-nowrap " +
                  (history === !!i
                    ? "bg-white text-[#1D527D] shadow-sm"
                    : "text-slate-600")
                }
              >
                {label}
              </button>
            ))}
          </div>
          {history && <HistoryHint />}
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              setSearch(query.trim());
              setMessage("");
            }}
          >
            <input
              type="search"
              maxLength={100}
              aria-label="Nomor polis, nomor SPAJ, atau nama pemegang polis"
              placeholder="Polis, SPAJ, atau nama"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={busy}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm md:w-64"
            />
            <button
              disabled={busy}
              className={button + " bg-[#1D527D] text-white"}
            >
              <Search size={16} />
              Cari
            </button>
          </form>
        </div>
        {message && (
          <p
            role="status"
            className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"
          >
            <Check size={18} />
            {message}
          </p>
        )}
        {!history && (
          <p className="text-sm leading-6 text-slate-600">
            Tanpa keputusan hingga akhir tanggal batas konfirmasi (WIB), polis
            otomatis lanjut. Pilih Cair untuk mengajukan pencairan pada jatuh
            tempo.
          </p>
        )}
        <List
          key={params.toString()}
          path={"/api/jatuh-tempo?" + params}
          history={history}
          busy={busy}
          setBusy={setBusy}
          page={page}
          setPage={setPage}
          setMessage={setMessage}
          filtered={!!search}
        />
      </div>
    </main>
  );
}

function List({
  path,
  history,
  busy,
  setBusy,
  page,
  setPage,
  setMessage,
  filtered,
}: {
  path: string;
  history: boolean;
  busy: boolean;
  setBusy: (v: boolean) => void;
  page: number;
  setPage: (p: number) => void;
  setMessage: (v: string) => void;
  filtered: boolean;
}) {
  const { data, notice, retry } = usePortalQuery<Result>(path);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [error, setError] = useState("");
  async function decide(item: Item, action: Choice) {
    if (busy || action.id !== item.confirmation_id) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await apiClient("/api/jatuh-tempo/" + action.id, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision: action.decision }),
      });
      setMessage(
        "Polis " +
          item.policy_no +
          (action.decision === "BREAK"
            ? " · Pengajuan cair menunggu validasi MS."
            : " · Keputusan lanjut tersimpan."),
      );
      setChoice(null);
      if (page > 1 && data?.data.length === 1) setPage(page - 1);
      else retry();
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.status === 409
            ? "Konfirmasi sudah diproses atau waktunya berakhir. Muat ulang daftar."
            : e.message
          : "Gagal menyimpan keputusan. Periksa riwayat sebelum mencoba lagi.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (!data) return notice;
  return (
    <>
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">{data.total} konfirmasi</span>
        <button
          disabled={busy}
          className="flex items-center gap-2 font-medium text-[#1D527D]"
          onClick={() => {
            setChoice(null);
            setError("");
            retry();
          }}
        >
          <RefreshCw size={15} /> Muat ulang
        </button>
      </div>
      {!data.data.length && (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center">
          <CalendarCheck className="mx-auto mb-3 text-[#1D527D]" size={32} />
          <h2 className="font-semibold">
            {filtered
              ? "Pencarian tidak menemukan polis"
              : history
                ? "Belum ada riwayat konfirmasi"
                : "Belum ada polis yang perlu dikonfirmasi"}
          </h2>
          {!filtered && !history && (
            <p className="mt-1 text-sm text-slate-500">
              Polis akan muncul saat periode konfirmasi dibuka.
            </p>
          )}
        </div>
      )}
      {data.data.map((item) => {
        const selected = choice?.id === item.confirmation_id ? choice : null;
        const cash = selected?.decision === "BREAK";
        return (
          <article
            key={item.confirmation_id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wide text-[#1D527D]">
                  POLIS {item.policy_no}
                </p>
                <p className="mt-1 break-all text-xs text-slate-600">
                  No. SPAJ · {item.no_spaj || "—"}
                </p>
                <h2 className="mt-1 break-words font-bold">{item.full_name}</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {item.product_code} · Tenor {item.tenor_code} · Periode{" "}
                  {item.period_no}
                </p>
              </div>
              {history ? (
                <div className="text-sm">
                  <span className="rounded-full bg-sky-50 px-3 py-1 font-semibold text-sky-900">
                    {item.decision === "BREAK"
                      ? "Cair"
                      : item.confirmation_status === "AUTO_CONTINUE"
                        ? "Lanjut otomatis"
                        : "Lanjut"}
                  </span>
                  <p className="mt-2 text-slate-500">
                    {dateText(item.confirmed_at)}
                  </p>
                </div>
              ) : (
                <span className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                  <CalendarDays size={15} /> Batas{" "}
                  {dateText(item.confirmation_end_date)}
                </span>
              )}
            </div>
            <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-3 text-sm sm:grid-cols-3">
              {[
                [
                  "Premi awal",
                  money({
                    premi: item.initial_premium,
                    mata_uang: item.currency_code,
                  }),
                ],
                ["Jatuh tempo", dateText(item.adjusted_end_date)],
                [
                  "Periode konfirmasi",
                  dateText(item.confirmation_start_date) +
                    " – " +
                    dateText(item.confirmation_end_date),
                ],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-slate-500">{k}</dt>
                  <dd className="mt-1 font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            {history && item.surrender_id && (
              <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">
                Pengajuan cair #{item.surrender_id} ·{" "}
                {item.surrender_status === "PENDING_MS"
                  ? "Menunggu validasi MS"
                  : item.surrender_status}
              </p>
            )}
            {!history &&
              (selected ? (
                <div className="mt-4 rounded-xl bg-slate-50 p-3">
                  <p className="text-sm font-semibold">
                    {cash ? "Ajukan pencairan" : "Lanjutkan polis"}{" "}
                    {item.policy_no} pada {dateText(item.adjusted_end_date)}?
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {cash
                      ? "Renewal diblokir dan pengajuan dikirim ke MS. Dana tidak langsung dibayarkan."
                      : "Polis akan dilanjutkan ke periode berikutnya."}{" "}
                    Keputusan tidak dapat diubah dari daftar ini.
                  </p>
                  {error && (
                    <p
                      role="alert"
                      className="mt-2 flex items-center gap-1 text-sm text-red-700"
                    >
                      <AlertCircle size={16} />
                      {error}
                    </p>
                  )}
                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      disabled={busy}
                      className={button + " border border-slate-200 bg-white"}
                      onClick={() => setChoice(null)}
                    >
                      Batal
                    </button>
                    <button
                      disabled={busy}
                      className={
                        button +
                        " text-white " +
                        (cash ? "bg-amber-800" : "bg-[#1D527D]")
                      }
                      onClick={() => decide(item, selected)}
                    >
                      {busy
                        ? "Menyimpan…"
                        : cash
                          ? "Ya, ajukan cair"
                          : "Ya, lanjut"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    disabled={busy}
                    className={
                      button +
                      " flex-1 border border-[#1D527D] text-[#1D527D] sm:flex-none sm:min-w-28"
                    }
                    onClick={() => {
                      setError("");
                      setChoice({
                        id: item.confirmation_id,
                        decision: "BREAK",
                      });
                    }}
                  >
                    Cair
                  </button>
                  <button
                    disabled={busy}
                    className={
                      button +
                      " flex-1 bg-[#1D527D] text-white sm:flex-none sm:min-w-28"
                    }
                    onClick={() => {
                      setError("");
                      setChoice({
                        id: item.confirmation_id,
                        decision: "CONTINUE",
                      });
                    }}
                  >
                    Lanjut
                  </button>
                </div>
              ))}
          </article>
        );
      })}
      {data.last_page > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm">
          <button
            className={button + " bg-white"}
            aria-label="Sebelumnya"
            disabled={busy || page === 1}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft size={16} />
          </button>
          {page} / {data.last_page}
          <button
            className={button + " bg-white"}
            aria-label="Berikutnya"
            disabled={busy || page >= data.last_page}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </>
  );
}
