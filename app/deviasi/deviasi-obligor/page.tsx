"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Percent,
  Search,
  Send,
} from "lucide-react";
import { apiClient, ApiError } from "@/lib/apiClient";
import { Header, dateText, money, usePortalQuery } from "../../pfa/shared";

type Spaj = {
  submission_no: string;
  no_spaj: string;
  full_name: string;
  premi: string;
  mata_uang: string;
  tenor_code: string;
  product_code: string;
  tgl_mulai_pertanggungan: string;
  tingkat_garansi_investasi: string;
};
type Quote = Spaj & {
  standard_rate: string;
  bonus_rate: string;
  version: string;
};
type Past = Pick<Spaj, "submission_no" | "no_spaj" | "full_name"> & {
  deviation_no: string;
  requested_at: string;
  overall_status: string;
  rate_subsidy_pr: string | null;
  rate_subsidy_cli: string | null;
  standard_rate: string;
  proposed_rate: string;
  justification: string;
};
type Result = { data: (Past | Spaj)[]; last_page: number; total: number };
const base = "/api/special-rates";
const card =
  "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";
const input =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-sky-700 focus:ring-2 focus:ring-sky-100";
const btn =
  "inline-flex min-h-11 justify-center items-center gap-2 rounded-xl bg-[#1D527D] px-4 text-sm font-semibold text-white hover:bg-[#163F61] disabled:opacity-50";
function pct(n: string | number) {
  return Number(n).toLocaleString("id-ID", { maximumFractionDigits: 6 }) + "%";
}
function rate(v: string) {
  return v.trim().replace(",", ".") || "0";
}

export default function SpecialRatePage() {
  const [number, select] = useState("");
  const [history, showHistory] = useState(false);
  const [sent, setSent] = useState("");
  const [search, setSearch] = useState("");
  const [q, filter] = useState("");
  const [page, go] = useState(1);
  function tab(past: boolean) {
    showHistory(past);
    setSearch("");
    filter("");
    go(1);
    select("");
    setSent("");
  }
  const path =
    base +
    "?" +
    new URLSearchParams({
      tab: history ? "history" : "open",
      q,
      page: String(page),
    });
  return (
    <main className="min-h-dvh bg-slate-100 text-slate-900">
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-4 sm:px-6">
        <Header
          back="/deviasi"
          title="Special Rate"
          subtitle="Pengajuan tambahan cashback"
        />
        {number ? (
          <Application
            key={number}
            number={number}
            cancel={() => select("")}
            done={(code) => {
              tab(true);
              setSent(code);
            }}
          />
        ) : (
          <>
            <div className="flex gap-1 rounded-xl bg-slate-200/80 p-1">
              {["Pilih SPAJ", "Riwayat pengajuan"].map((label, i) => (
                <button
                  key={label}
                  aria-pressed={history === !!i}
                  onClick={() => tab(!!i)}
                  className={
                    "flex-1 rounded-lg px-2 py-3 text-sm font-semibold " +
                    (history === !!i
                      ? "bg-white text-[#1D527D] shadow-sm"
                      : "text-slate-600")
                  }
                >
                  {label}
                </button>
              ))}
            </div>
            {sent && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"
              >
                <CheckCircle2 size={18} />
                Pengajuan {sent} berhasil dikirim.
              </p>
            )}
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                filter(search.trim());
                go(1);
                setSent("");
              }}
            >
              <input
                className={input}
                type="search"
                aria-label="Cari SPAJ"
                placeholder="No. SPAJ, submission, atau nama"
                maxLength={100}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button className={btn}>
                <Search size={16} />
                Cari
              </button>
            </form>
            {!history && (
              <p className="text-sm leading-6 text-slate-600">
                Pilih pengajuan sebelum rekonsiliasi MS. Special rate hanya
                untuk nasabah reguler dan dapat diajukan sekali per submission.
              </p>
            )}
            <List key={path} path={path} select={select} page={page} go={go} />
          </>
        )}
      </div>
    </main>
  );
}

function List({
  path,
  select,
  page,
  go,
}: {
  path: string;
  select: (n: string) => void;
  page: number;
  go: (p: number) => void;
}) {
  const { data, notice } = usePortalQuery<Result>(path);
  if (!data) return notice;
  if (!data.total)
    return (
      <p className={card + " text-center text-sm text-slate-600"}>
        Tidak ada pengajuan yang sesuai.
      </p>
    );
  return (
    <div className="space-y-3">
      {data.data.map((row) => {
        const identity = (
          <>
            <p className="break-all text-xs font-semibold text-[#1D527D]">
              SPAJ {row.no_spaj} · {row.submission_no}
            </p>
            <h2 className="mt-1 break-words font-bold">{row.full_name}</h2>
          </>
        );
        if ("deviation_no" in row)
          return (
            <article key={row.deviation_no} className={card}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold">
                  {row.deviation_no} · {dateText(row.requested_at)}
                </span>
                <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-900">
                  {row.overall_status === "SUBMITTED"
                    ? "Diajukan"
                    : row.overall_status}
                </span>
              </div>
              {identity}
              {row.rate_subsidy_pr != null && row.rate_subsidy_cli != null && (
                <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-sm sm:grid-cols-4">
                  {[
                    ["Reguler", row.standard_rate],
                    ["Subsidi PR", row.rate_subsidy_pr],
                    ["Subsidi CLI", row.rate_subsidy_cli],
                    ["Total usulan", row.proposed_rate],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <p className="text-xs text-slate-500">{k}</p>
                      <strong>{pct(v)}</strong>
                    </div>
                  ))}
                </div>
              )}
              <p className="mt-3 whitespace-pre-wrap break-words text-sm text-slate-600">
                {row.justification}
              </p>
            </article>
          );
        return (
          <button
            key={row.submission_no}
            onClick={() => select(row.submission_no)}
            className={
              card +
              " flex w-full items-center justify-between gap-3 text-left transition hover:border-sky-600"
            }
          >
            <span className="min-w-0">
              {identity}
              <span className="mt-1 block text-sm text-slate-600">
                {money(row)} · Tenor {row.tenor_code}
              </span>
            </span>
            <ChevronRight className="shrink-0 text-sky-800" size={20} />
          </button>
        );
      })}
      {data.last_page > 1 && (
        <div className="flex items-center justify-between text-sm">
          <button
            className={btn}
            disabled={page <= 1}
            onClick={() => go(page - 1)}
          >
            Sebelumnya
          </button>
          {page} / {data.last_page}
          <button
            className={btn}
            disabled={page >= data.last_page}
            onClick={() => go(page + 1)}
          >
            Berikutnya
          </button>
        </div>
      )}
    </div>
  );
}

function Application({
  number,
  cancel,
  done,
}: {
  number: string;
  cancel: () => void;
  done: (code: string) => void;
}) {
  const url = base + "/" + encodeURIComponent(number);
  const { data, notice } = usePortalQuery<Quote>(url);
  const [pr, setPr] = useState("");
  const [cli, setCli] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const valid = [pr, cli].every((v) => /^\d{1,6}(\.\d{1,6})?$/.test(rate(v)));
  const a = Number(rate(pr)),
    b = Number(rate(cli));
  const back = (
    <button
      type="button"
      disabled={busy}
      onClick={cancel}
      className="flex items-center gap-2 py-1 text-sm font-semibold text-sky-900"
    >
      <ArrowLeft size={16} />
      Pilih SPAJ lain
    </button>
  );
  if (!data)
    return (
      <>
        {back}
        {notice}
      </>
    );
  const exceeded = a > Number(data.bonus_rate);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || !data) return;
    setBusy(true);
    setError("");
    try {
      const result = await apiClient<{ deviation_no: string }>(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          version: data.version,
          rate_subsidy_pr: rate(pr),
          rate_subsidy_cli: rate(cli),
          justification: note.trim(),
        }),
      });
      done(result.deviation_no);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? [404, 409].includes(err.status)
            ? "Data SPAJ berubah atau telah diajukan. Periksa riwayat dan pilih ulang SPAJ."
            : err.message
          : "Gagal mengirim. Periksa riwayat sebelum mencoba lagi.",
      );
      setBusy(false);
    }
  }
  return (
    <>
      {back}
      <section className={card}>
        <p className="text-xs font-semibold text-sky-900">
          SPAJ {data.no_spaj} · {data.submission_no}
        </p>
        <h2 className="mt-1 font-bold">{data.full_name}</h2>
        <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
          {[
            ["Premi", money(data)],
            ["Tenor", data.tenor_code],
            ["Mulai pertanggungan", dateText(data.tgl_mulai_pertanggungan)],
            ["Bunga polis", pct(data.tingkat_garansi_investasi)],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-slate-500">{k}</dt>
              <dd className="mt-1 text-sm font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <form onSubmit={submit} className={card + " space-y-5"}>
        <div>
          <h2 className="font-bold">Sumber tambahan cashback</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Isi salah satu atau kedua subsidi. Bunga polis tetap. Subsidi PR
            mengurangi cashbonus PR.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["PR", "CLI (obligor)"] as const).map((label, i) => (
            <label key={label} className="text-sm font-medium">
              Subsidi {label}
              <span className="relative mt-1.5 block">
                <input
                  inputMode="decimal"
                  disabled={busy}
                  className={input + " pr-10"}
                  value={i ? cli : pr}
                  placeholder="0,00"
                  maxLength={13}
                  onChange={(e) => (i ? setCli : setPr)(e.target.value)}
                />
                <Percent
                  size={16}
                  className="absolute right-3 top-3 text-slate-400"
                />
              </span>
            </label>
          ))}
        </div>
        {(!valid || exceeded) && (
          <p role="alert" className="text-sm text-red-700">
            {!valid
              ? "Gunakan angka positif atau nol, maksimal enam desimal."
              : "Subsidi PR maksimal " + pct(data.bonus_rate) + "."}
          </p>
        )}
        <dl className="grid gap-3 rounded-xl bg-sky-50 p-4 text-sm text-sky-950 sm:grid-cols-3">
          {[
            ["Cashback reguler", pct(data.standard_rate)],
            [
              "Usulan cashback",
              valid ? pct(Number(data.standard_rate) + a + b) : "—",
            ],
            [
              "Sisa cashbonus PR",
              valid && !exceeded ? pct(Number(data.bonus_rate) - a) : "—",
            ],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd className="mt-1 text-lg font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        <label className="block text-sm font-medium">
          Alasan pengajuan
          <textarea
            required
            rows={3}
            maxLength={500}
            disabled={busy}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={input + " mt-1.5 resize-y"}
            placeholder="Jelaskan alasan pengajuan special rate"
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="flex justify-end">
          <button
            disabled={busy || !valid || exceeded || a + b <= 0 || !note.trim()}
            className={btn + " w-full sm:w-auto"}
          >
            <Send size={16} />
            {busy ? "Mengirim…" : "Ajukan Special Rate"}
          </button>
        </div>
      </form>
    </>
  );
}
