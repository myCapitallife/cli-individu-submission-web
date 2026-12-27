"use client";

import { HistoryHint } from "@/app/HistoryControls";
import { ApprovalCard, DecisionButtons } from "../../approval/ApprovalCard";
import { useAuth } from "@/contexts/AuthContext";
import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, Search, Send } from "lucide-react";
import { apiClient, ApiError } from "@/lib/apiClient";
import { Header, dateText, money, usePortalQuery } from "../../pfa/shared";

type Spaj = {
  branch_code: string;
  branch_name: string;
  pr_user_code: string;
  pr_full_name: string;
  product_name: string;
  submission_no: string;
  no_spaj: string;
  policy_no: string | null;
  insured: string | null;
  submission_status: string;
  full_name: string;
  premi: string;
  mata_uang: string;
  tenor_code: string;
  tgl_mulai_pertanggungan: string;
};
type Kind = {
  deviation_code: string;
  deviation_name: string;
};
type Quote = Spaj & {
  types: Kind[];
  blocked: string[];
  levels: string[];
  today: string;
};
export type Past = Pick<
  Spaj,
  | "submission_no"
  | "no_spaj"
  | "full_name"
  | "branch_name"
  | "pr_full_name"
  | "pr_user_code"
> & {
  deviation_no: string;
  policy_no: string | null;
  requested_at: string;
  overall_status: string;
  requested_by: string;
  requester_level: string;
  bbc_unassigned: boolean;
  steps: {
    approver_level: string;
    step_status: string;
    action_at: string | null;
    action_by: string | null;
    action_remarks: string | null;
  }[];
  details: {
    deviation_code: string;
    deviation_name: string;
    due_date: string | null;
    remarks: string | null;
  }[];
  justification: string | null;
};
type Result = { data: Past[]; last_page: number; total: number };
const base = "/api/general-deviations";
const card =
  "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";
const input =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-sky-700 focus:ring-2 focus:ring-sky-100";
const btn =
  "inline-flex min-h-11 justify-center items-center gap-2 rounded-xl bg-[#1D527D] px-4 text-sm font-semibold text-white hover:bg-[#163F61] disabled:opacity-50";
export default function GeneralDeviationPage() {
  const [selected, select] = useState<Quote | null>(null);
  const { user } = useAuth();
  const level = user?.level_code ?? "";
  const canRequest = ["RM", "BM", "BBC"].includes(level);
  const canApprove = [
    "BM",
    "BBC",
    "BBH",
    "DIRBCI",
    "DIRCLI1",
    "DIRCLI2",
  ].includes(level);
  const [choice, setChoice] = useState("");
  const view = choice || (canRequest ? "request" : "pending");
  const [revision, refresh] = useState(0);
  const tabs = [
    ...(canRequest
      ? [
          ["request", "Pengajuan"],
          ["history", "Riwayat pengajuan"],
        ]
      : []),
    ...(canApprove
      ? [
          ["pending", "Menunggu approval"],
          ["decisions", "Riwayat approval"],
        ]
      : []),
  ];
  const [sent, setSent] = useState("");
  const [search, setSearch] = useState("");
  const [q, filter] = useState("");
  const [page, go] = useState(1);
  function tab(key: string) {
    setChoice(key);
    setSearch("");
    filter("");
    go(1);
    select(null);
    setSent("");
  }
  const path =
    base +
    "?" +
    new URLSearchParams({
      tab: view,
      q,
      page: String(page),
    });
  if (!canRequest && !canApprove) return null;
  return (
    <main className="min-h-dvh bg-slate-100 text-slate-900">
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-4 sm:px-6">
        <Header
          back="/deviasi"
          title="Deviasi Lainnya"
          subtitle={
            view === "pending" || view === "decisions"
              ? "Approval deviasi administratif"
              : "Pengajuan deviasi administratif"
          }
        />
        {selected ? (
          <Application
            data={selected}
            cancel={() => select(null)}
            done={(code) => {
              tab("history");
              setSent(`Pengajuan ${code} berhasil dikirim.`);
            }}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-200/80 p-1 sm:flex">
              {tabs.map(([key, label]) => (
                <button
                  key={label}
                  aria-pressed={view === key}
                  onClick={() => tab(key)}
                  className={
                    "flex-1 rounded-lg px-2 py-3 text-sm font-semibold " +
                    (view === key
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
                {sent}
              </p>
            )}
            {view !== "request" ? (
              <>
                {view !== "pending" && <HistoryHint />}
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
                    aria-label="Cari polis atau SPAJ"
                    placeholder="No. polis, SPAJ, submission, atau nama"
                    maxLength={100}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <button className={btn}>
                    <Search size={16} />
                    Cari
                  </button>
                </form>
                <List
                  key={path + ":" + revision}
                  path={path}
                  page={page}
                  go={go}
                  pending={view === "pending"}
                  done={(message) => {
                    go(1);
                    refresh((v) => v + 1);
                    setSent(message);
                  }}
                />
              </>
            ) : (
              <Inquiry select={select} />
            )}
          </>
        )}
      </div>
    </main>
  );
}

function Inquiry({ select }: { select: (quote: Quote) => void }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function lookup(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (busy || !value.trim()) return;
    setBusy(true);
    setError("");
    try {
      const q = await apiClient<Quote>(
        base + "/inquiry?" + new URLSearchParams({ number: value.trim() }),
      );
      if (form.isConnected) select(q);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.status === 409
            ? "Nomor SPAJ terdaftar lebih dari sekali."
            : err.status === 404
              ? "Nomor SPAJ tidak ditemukan atau di luar akses cabang Anda."
              : err.message
          : "Inquiry gagal. Silakan coba lagi.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={card + " space-y-3"}>
      <form onSubmit={lookup}>
        <label className="text-sm font-semibold" htmlFor="spaj">
          Nomor SPAJ
        </label>
        <div className="mt-2 flex gap-2">
          <input
            disabled={busy}
            id="spaj"
            className={input + " min-w-0"}
            placeholder="Masukkan nomor SPAJ lengkap"
            autoComplete="off"
            required
            maxLength={50}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError("");
            }}
          />
          <button className={btn} disabled={busy || !value.trim()}>
            <Search size={16} />
            Inquiry
          </button>
        </div>
      </form>
      <p className="text-sm text-slate-600">
        Gunakan nomor SPAJ sebelum atau sesudah polis terbit. Jenis deviasi yang
        sedang diproses akan terkunci sampai ada keputusan akhir.
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {busy && <p role="status">Memeriksa data…</p>}
    </section>
  );
}
export function BbcRequest({ done }: { done: (code: string) => void }) {
  const [selected, select] = useState<Quote | null>(null);
  return selected ? (
    <Application data={selected} cancel={() => select(null)} done={done} />
  ) : (
    <Inquiry select={select} />
  );
}

export function List({
  compact = false,
  pending,
  done,
  path,
  page,
  go,
}: {
  compact?: boolean;
  pending: boolean;
  done: (message: string, lastItem: boolean) => void;
  path: string;
  page: number;
  go: (p: number) => void;
}) {
  const { data, notice } = usePortalQuery<Result>(path);
  if (!data) return notice;
  if (page > data.last_page)
    return (
      <button
        type="button"
        className={btn}
        onClick={() => go(data.last_page || 1)}
      >
        Kembali ke halaman terakhir
      </button>
    );
  if (!data.total)
    return (
      <p className={card + " text-center text-sm text-slate-600"}>
        Tidak ada pengajuan yang sesuai.
      </p>
    );
  return (
    <div className="space-y-3">
      {data.data.map((row) => {
        if (compact) {
          return (
            <ApprovalCard
              key={row.deviation_no}
              row={row}
              status={statusLabel(row)}
            >
              {pending && (
                <Decision
                  compact
                  row={row}
                  done={(message) => done(message, data.data.length === 1)}
                />
              )}
            </ApprovalCard>
          );
        }
        const identity = (
          <>
            <p className="break-all text-xs font-semibold text-[#1D527D]">
              {row.policy_no && `Polis ${row.policy_no} · `} SPAJ {row.no_spaj}{" "}
              · {row.submission_no}
            </p>
            <h2 className="mt-1 break-words font-bold">{row.full_name}</h2>
            <p className="text-sm text-slate-600">
              {row.branch_name} · PR {row.pr_full_name} ({row.pr_user_code})
            </p>
          </>
        );
        return (
          <article key={row.deviation_no} className={card}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold">
                {row.deviation_no} · {dateText(row.requested_at)}
              </span>
              <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-900">
                {statusLabel(row)}
              </span>
            </div>
            {identity}
            <p className="mt-1 text-xs text-slate-600">
              Diajukan oleh {row.requested_by} ·{" "}
              {row.requester_level === "RM" ? "PR" : row.requester_level}
            </p>
            <ul className="mt-3 divide-y divide-sky-100 rounded-xl bg-sky-50 px-3 text-sm">
              {row.details.map((d) => (
                <li key={d.deviation_code} className="py-2">
                  <strong>{d.deviation_name}</strong>
                  {d.due_date && (
                    <span className="block text-sky-900">
                      Batas pemenuhan {dateText(d.due_date)}
                    </span>
                  )}
                  {d.remarks && (
                    <p className="whitespace-pre-wrap break-words">
                      {d.remarks}
                    </p>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-3 whitespace-pre-wrap break-words text-sm text-slate-600">
              {row.justification}
            </p>
            {row.bbc_unassigned && (
              <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                Belum ada BBC aktif untuk cabang ini. Hubungi administrator
                untuk memeriksa pemetaan cabang.
              </p>
            )}
            <details className="mt-3 border-t border-slate-100 pt-3 text-sm">
              <summary className="cursor-pointer font-semibold text-sky-900">
                Riwayat approval
              </summary>
              <ol className="mt-2 divide-y divide-slate-100">
                {row.steps.map((step) => (
                  <li key={step.approver_level} className="py-2">
                    <div className="flex justify-between gap-2">
                      <strong>{step.approver_level}</strong>
                      <span
                        className={
                          step.step_status === "REJECTED"
                            ? "text-red-700"
                            : step.step_status === "APPROVED"
                              ? "text-emerald-700"
                              : step.step_status === "PENDING"
                                ? "font-semibold text-sky-800"
                                : "text-slate-500"
                        }
                      >
                        {labels[step.step_status] ?? step.step_status}
                      </span>
                    </div>
                    {step.action_by && (
                      <p className="text-xs text-slate-500">
                        {step.action_by} · {dateText(step.action_at)}{" "}
                        {step.action_at?.slice(11, 16)}
                      </p>
                    )}
                    {step.action_remarks && (
                      <p className="mt-1 whitespace-pre-wrap break-words">
                        {step.action_remarks}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
              {!row.steps.length && <p>Belum ada riwayat.</p>}
            </details>
            {pending && (
              <Decision
                row={row}
                done={(message) => done(message, data.data.length === 1)}
              />
            )}
          </article>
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

const labels: Record<string, string> = {
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
  CANCELLED: "Dibatalkan",
  PENDING: "Menunggu keputusan",
  WAITING: "Belum tiba",
  SUBMITTED: "Diajukan",
  IN_PROGRESS: "Dalam proses",
};
function statusLabel(row: Past) {
  const pending = row.steps.find((step) => step.step_status === "PENDING");
  return pending
    ? "Menunggu " + pending.approver_level
    : (labels[row.overall_status] ?? row.overall_status);
}
function Decision({
  compact = false,
  row,
  done,
}: {
  compact?: boolean;
  row: Past;
  done: (message: string) => void;
}) {
  const [decision, choose] = useState("");
  const [remarks, note] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const reject = decision === "REJECT";
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || !decision || (reject && !remarks.trim())) return;
    setBusy(true);
    setError("");
    try {
      const result = await apiClient<{ overall_status: string }>(
        base + "/approval/" + encodeURIComponent(row.deviation_no),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision, remarks: remarks.trim() }),
        },
      );
      done(
        row.deviation_no +
          (reject
            ? " ditolak."
            : result.overall_status === "APPROVED"
              ? " disetujui pada tahap akhir."
              : " disetujui dan diteruskan ke tahap berikutnya."),
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Gagal menyimpan keputusan. Periksa riwayat sebelum mencoba lagi.",
      );
      setBusy(false);
    }
  }
  return (
    <div
      className={
        compact
          ? decision
            ? "w-full space-y-2"
            : "ml-auto flex-1 max-w-60"
          : "mt-4 space-y-3"
      }
    >
      {(!compact || decision) && (
        <p className="text-xs text-slate-600">
          Keputusan berlaku untuk seluruh jenis deviasi dalam pengajuan ini.
        </p>
      )}
      {!decision && compact ? (
        <DecisionButtons choose={choose} />
      ) : !decision ? (
        <div className="flex justify-end gap-2">
          <button
            onClick={() => choose("REJECT")}
            className="rounded-xl border border-red-200 px-5 text-sm font-semibold text-red-700"
          >
            Tolak
          </button>
          <button className={btn} onClick={() => choose("APPROVE")}>
            Setujui
          </button>
        </div>
      ) : (
        <form
          onSubmit={submit}
          className="space-y-3 rounded-xl bg-slate-50 p-3 text-sm"
        >
          <label className="block font-medium">
            {reject
              ? "Alasan penolakan (wajib)"
              : "Catatan persetujuan (opsional)"}
            <textarea
              className={input + " mt-2"}
              rows={2}
              maxLength={500}
              required={reject}
              value={remarks}
              disabled={busy}
              onChange={(e) => note(e.target.value)}
            />
          </label>
          {error && (
            <p role="alert" className="text-red-700">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                choose("");
                note("");
                setError("");
              }}
            >
              Batal
            </button>
            <button
              className={btn + (reject ? " !bg-red-700" : "")}
              disabled={busy || (reject && !remarks.trim())}
            >
              {busy
                ? "Menyimpan…"
                : reject
                  ? "Konfirmasi penolakan"
                  : "Konfirmasi persetujuan"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
function Application({
  data,
  cancel,
  done,
}: {
  data: Quote;
  cancel: () => void;
  done: (code: string) => void;
}) {
  const url = base + "/" + encodeURIComponent(data.submission_no);

  const [codes, setCodes] = useState<string[]>([]);
  const [due, setDue] = useState("");
  const docs = codes.includes("DEV_DOC_SUSUL");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const back = (
    <button
      type="button"
      disabled={busy}
      onClick={cancel}
      className="flex items-center gap-2 py-1 text-sm font-semibold text-sky-900"
    >
      <ArrowLeft size={16} />
      Cari SPAJ lain
    </button>
  );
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
          codes,
          due_date: docs ? due : null,
          justification: note.trim(),
        }),
      });
      done(result.deviation_no);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? [404, 409].includes(err.status)
            ? "Periksa riwayat dan ulangi inquiry. Jenis yang masih diproses tidak dapat diajukan lagi."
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
          {data.policy_no ? "Polis " + data.policy_no : "Belum terbit"} · SPAJ{" "}
          {data.no_spaj} · {data.submission_no}
        </p>
        <h2 className="mt-1 font-bold">{data.full_name}</h2>
        <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
          {[
            ["Cabang", data.branch_code + " · " + data.branch_name],
            ["Produk", data.product_name || "—"],
            ["PR", data.pr_full_name + " (" + data.pr_user_code + ")"],
            ["Premi", money(data)],
            ["Tenor", data.tenor_code],
            ["Tertanggung", data.insured || "—"],
            ["Status SPAJ", data.submission_status],
            ["Mulai pertanggungan", dateText(data.tgl_mulai_pertanggungan)],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-slate-500">{k}</dt>
              <dd className="mt-1 text-sm font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <form onSubmit={submit} className={card + " space-y-5"}>
        <fieldset disabled={busy} className="space-y-3">
          <legend className="font-bold">Jenis deviasi</legend>
          <p className="text-sm text-slate-600">
            Pilih satu atau beberapa jenis. Semua pilihan mendapat satu
            keputusan di setiap tahap.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {data.types.map((t) => {
              const code = t.deviation_code,
                checked = codes.includes(code),
                blocked = data.blocked.includes(code);
              return (
                <label
                  key={code}
                  className={
                    "flex items-start gap-3 rounded-xl border p-3 text-sm " +
                    (blocked
                      ? "bg-slate-50 text-slate-500"
                      : checked
                        ? "cursor-pointer border-sky-600 bg-sky-50 text-sky-950"
                        : "cursor-pointer border-slate-200 hover:border-sky-400")
                  }
                >
                  <input
                    className="mt-1 size-4 shrink-0 accent-sky-800"
                    type="checkbox"
                    disabled={blocked}
                    checked={checked}
                    onChange={() =>
                      setCodes(
                        checked
                          ? codes.filter((c) => c !== code)
                          : [...codes, code],
                      )
                    }
                  />
                  <span className="font-semibold">
                    {t.deviation_name}
                    {blocked && (
                      <span className="mt-1 block text-xs font-normal">
                        Sedang diproses
                      </span>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
          {!data.types.length && <p>Jenis deviasi belum tersedia.</p>}
          {docs && (
            <label className="block text-sm font-semibold">
              Batas pemenuhan dokumen
              <input
                className={input + " mt-2"}
                required
                type="date"
                min={data.today}
                value={due}
                onChange={(e) => setDue(e.target.value)}
              />
            </label>
          )}
          <label className="block text-sm font-semibold">
            Alasan pengajuan
            <textarea
              required
              rows={4}
              maxLength={500}
              className={input + " mt-2 font-normal"}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Jelaskan kondisi dan pengecualian yang dimohon untuk seluruh pilihan."
            />
          </label>
        </fieldset>
        <div className="rounded-xl bg-slate-50 p-4 text-sm">
          <strong>Jalur approval untuk semua pilihan</strong>
          <p className="my-1 font-semibold text-sky-900">
            {data.levels.join(" → ")}
          </p>
          <p className="text-xs text-slate-600">
            Persetujuan bersifat administratif. Data SPAJ dan ketentuan polis
            tetap sama.
          </p>
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="flex justify-end">
          <button
            className={btn}
            disabled={busy || !note.trim() || !codes.length || (docs && !due)}
          >
            <Send size={16} />
            {busy ? "Mengirim…" : "Ajukan deviasi"}
          </button>
        </div>
      </form>
    </>
  );
}
