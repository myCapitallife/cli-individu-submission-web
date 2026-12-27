"use client";
import { HistoryHint } from "@/app/HistoryControls";
import { useState, type FormEvent } from "react";
import {
  Search,
  FileText,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  Undo2,
} from "lucide-react";
import { apiClient, ApiError } from "@/lib/apiClient";
import { Header, money, dateText, usePortalQuery } from "../pfa/shared";
type Policy = {
  policy_no: string;
  no_spaj: string;
  holder: string;
  pr_user_code: string;
  branch_name: string;
  product_name: string;
  tenor_code: string;
  premi: string;
  mata_uang: string;
  effective_date: string;
  adjusted_maturity_date: string;
};
type Entry = Policy & {
  surrender_id: number;
  surrender_no: string;
  surrender_status: string;
  surrender_type: "ON_CYCLE" | "OFF_CYCLE";
  requested_by: string;
  requested_at: string;
  cutoff_date: string | null;
  reason: string | null;
  document_name: string | null;
  version: string;
  events: {
    history_id: number;
    action_code: string;
    action_by: string;
    action_at: string;
    remarks: string | null;
    to_status: string;
  }[];
};
type Result = { data: Entry[]; total: number; last_page: number };
type Done = (message: string) => void;
const base = "/api/surrender";
const card =
  "rounded-2xl bg-white p-4 sm:p-5 shadow-sm border border-slate-200 space-y-4";
const input =
  "w-full min-w-0 rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600";
const button =
  "inline-flex items-center justify-center gap-2 rounded-xl min-h-11 text-sm font-semibold px-4 disabled:opacity-50";
const blue = button + " bg-[#1D527D] text-white hover:bg-[#163f61]";
const blank = button + " border border-slate-200 bg-white text-[#1D527D]";
const statuses: Record<string, string> = {
  PENDING_MS: "Menunggu MS",
  RETURNED_TO_PR: "Retur ke PR",
  PENDING_POS: "Menunggu POS",
  IN_REVIEW: "Review POS",
  WAITING_CUTOFF: "Menunggu cutoff",
  PENDING_APPROVAL: "Menunggu approval",
  APPROVED: "Disetujui",
  PROCESSED: "Diproses",
  PAID: "Dibayar",
  CANCELLED: "Dibatalkan",
  ROLLBACK_REQUESTED: "Permintaan rollback",
  ROLLED_BACK: "Rollback selesai",
};
const actions: Record<string, string> = {
  SUBMIT: "Diajukan",
  MS_RETURN: "Retur MS",
  MS_VALIDATE: "Diteruskan ke POS",
  PR_RESUBMIT: "Diajukan ulang",
};
const message = (e: unknown) =>
  e instanceof ApiError
    ? e.status === 409
      ? "Pengajuan sudah berubah. Muat ulang daftar sebelum melanjutkan."
      : e.message
    : "Koneksi gagal. Periksa riwayat sebelum mencoba lagi.";
function ErrorText({ text }: { text: string }) {
  return text ? (
    <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
      {text}
    </p>
  ) : null;
}
function Info({ policy: p }: { policy: Policy }) {
  return (
    <div>
      <p className="break-words text-xs font-semibold text-sky-800">
        Polis {p.policy_no} · SPAJ {p.no_spaj}
      </p>
      <h2 className="mt-1 text-lg font-bold">{p.holder}</h2>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl bg-slate-50 p-3 text-sm sm:grid-cols-3">
        {[
          ["Produk · Tenor", p.product_name + " · " + p.tenor_code],
          ["Premi awal", money(p)],
          ["Cabang", p.branch_name],
          ["PR pemilik polis", p.pr_user_code],
          ["Mulai", dateText(p.effective_date)],
          ["Jatuh tempo akhir", dateText(p.adjusted_maturity_date)],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-slate-500">{k}</dt>
            <dd className="mt-1 break-words font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
function RequestForm({
  policy,
  row,
  done,
}: {
  policy: Policy;
  row?: Entry;
  done: Done;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const file = form.get("file");
    if (!(file instanceof File) || !file.size || file.size > 2097152) {
      setError("Pilih satu dokumen berukuran maksimal 2 MB.");
      return;
    }
    if (!String(form.get("reason")).trim()) {
      setError("Alasan wajib diisi.");
      return;
    }
    if (row) form.set("version", row.version);
    else form.set("policy_no", policy.policy_no);
    setBusy(true);
    setError("");
    try {
      const result = await apiClient<{ surrender_no: string }>(
        row ? base + "/" + row.surrender_id + "/resubmit" : base,
        { method: "POST", body: form },
      );
      done(
        result.surrender_no +
          (row
            ? " dikirim ulang ke MS yang melakukan retur."
            : " dikirim ke MS untuk validasi."),
      );
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }
  return (
    <form
      className="space-y-4 border-t border-slate-100 pt-4 text-sm"
      onSubmit={send}
    >
      <label className="block font-semibold">
        Alasan surrender
        <textarea
          className={input + " mt-2 font-normal"}
          name="reason"
          required
          rows={3}
          disabled={busy}
          defaultValue={row?.reason ?? ""}
          maxLength={1000}
          placeholder="Tuliskan alasan nasabah mengajukan pencairan sebelum jatuh tempo"
        />
      </label>
      <label className="block font-semibold">
        {row ? "Ganti formulir pengajuan" : "Formulir pengajuan"}
        <input
          name="file"
          type="file"
          required
          disabled={busy}
          accept=".pdf,.jpg,.jpeg,.png"
          className={
            input +
            " mt-2 font-normal file:mr-2 file:font-semibold file:text-sky-800"
          }
        />
      </label>
      <p className="text-xs text-slate-600">
        Unggah satu foto atau scan formulir yang terbaca. PDF, JPG atau PNG,
        maksimal 2 MB. Formulir boleh belum ditandatangani nasabah.
      </p>
      <ErrorText text={error} />
      <div className="flex justify-end">
        <button className={blue} disabled={busy}>
          {busy ? "Mengirim…" : row ? "Kirim ulang" : "Ajukan"}
          <ArrowRight size={16} />
        </button>
      </div>
    </form>
  );
}
function Inquiry({ done }: { done: Done }) {
  const [policy, setPolicy] = useState<Policy | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function lookup(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const number = String(new FormData(e.currentTarget).get("number")).trim();
    if (!number) return;
    setError("");
    setBusy(true);
    try {
      setPolicy(
        await apiClient<Policy>(
          base + "/inquiry?" + new URLSearchParams({ number }),
        ),
      );
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 404
          ? "Polis aktif tidak ditemukan di cabang Anda. Periksa kembali nomor polis atau SPAJ."
          : message(e),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={card}>
      {policy ? (
        <>
          <button
            className="text-sm font-semibold text-sky-800"
            onClick={() => setPolicy(null)}
          >
            ← Cari polis lain
          </button>
          <Info policy={policy} />
          <RequestForm policy={policy} done={done} />
        </>
      ) : (
        <>
          <h2 className="font-bold">Surrender di luar jatuh tempo</h2>
          <p className="text-sm text-slate-600">
            Cari polis aktif di cabang Anda. Untuk pencairan sesuai jatuh tempo,
            pilih Cair di menu Konfirmasi Jatuh Tempo.
          </p>
          <form onSubmit={lookup}>
            <label className="text-sm font-semibold" htmlFor="number">
              Nomor polis atau SPAJ
            </label>
            <div className="mt-2 flex gap-2">
              <input
                className={input}
                required
                autoComplete="off"
                name="number"
                id="number"
                maxLength={50}
                readOnly={busy}
                placeholder="Masukkan nomor lengkap"
              />
              <button className={blue} disabled={busy}>
                <Search size={16} />
                {busy ? "Mencari…" : "Inquiry"}
              </button>
            </div>
          </form>
          <ErrorText text={error} />
        </>
      )}
    </section>
  );
}
function Review({ row, done }: { row: Entry; done: Done }) {
  const [action, setAction] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const returns = action === "RETURN";
  async function decide(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || !action) return;
    const remarks = String(
      new FormData(e.currentTarget).get("remarks") ?? "",
    ).trim();
    if (returns && !remarks) {
      setError("Alasan retur wajib diisi.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await apiClient(base + "/" + row.surrender_id + "/decision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          version: row.version,
          decision: action,
          remarks,
        }),
      });
      done(
        row.surrender_no +
          (returns
            ? " dikembalikan ke " + row.requested_by + "."
            : " diteruskan ke POS."),
      );
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }
  if (!action)
    return (
      <div className="flex flex-wrap justify-end gap-2">
        {row.surrender_type === "OFF_CYCLE" && (
          <button className={blank} onClick={() => setAction("RETURN")}>
            <Undo2 size={16} />
            Retur ke PR
          </button>
        )}
        <button className={blue} onClick={() => setAction("VALIDATE")}>
          Validasi & teruskan <ArrowRight size={16} />
        </button>
      </div>
    );
  return (
    <form
      onSubmit={decide}
      className="space-y-3 rounded-xl bg-slate-50 p-3 text-sm"
    >
      <h3 className="font-semibold">
        {returns
          ? "Kembalikan ke PR " + row.requested_by + "?"
          : "Teruskan " + row.surrender_no + " ke POS?"}
      </h3>
      <label className="block">
        {returns ? "Alasan retur (wajib)" : "Catatan validasi (opsional)"}
        <textarea
          name="remarks"
          disabled={busy}
          rows={2}
          className={input + " mt-2"}
          required={returns}
          maxLength={1000}
        />
      </label>
      <ErrorText text={error} />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          disabled={busy}
          className={blank}
          onClick={() => {
            setAction("");
            setError("");
          }}
        >
          Batal
        </button>
        <button
          className={returns ? button + " bg-amber-700 text-white" : blue}
          disabled={busy}
        >
          {busy ? "Menyimpan…" : returns ? "Konfirmasi retur" : "Kirim ke POS"}
        </button>
      </div>
    </form>
  );
}

function Download({ row }: { row: Entry }) {
  const [busy, setBusy] = useState(false),
    [failed, setFailed] = useState(false);
  async function download() {
    setBusy(true);
    setFailed(false);
    try {
      const blob = await apiClient<Blob>(
        base + "/" + row.surrender_id + "/document",
        {},
        "blob",
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download =
        row.surrender_no + "." + (row.document_name?.split(".").pop() || "pdf");
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <button
        className="inline-flex items-center gap-2 text-sm font-semibold text-sky-800"
        disabled={busy}
        onClick={download}
      >
        <FileText size={17} />
        {busy ? "Mengunduh…" : "Unduh formulir"}
      </button>
      {failed && (
        <ErrorText text="Dokumen tidak dapat diunduh. Periksa akses atau muat ulang daftar." />
      )}
    </div>
  );
}
function List({
  url,
  tab,
  page,
  go,
  done,
}: {
  url: string;
  tab: string;
  page: number;
  go: (p: number) => void;
  done: Done;
}) {
  const { data, notice } = usePortalQuery<Result>(url);
  if (!data) return notice;
  return (
    <>
      <p className="text-sm text-slate-600">{data.total} pengajuan</p>
      {!data.data.length && (
        <p className={card + " text-sm text-slate-600"}>
          Tidak ada pengajuan pada daftar ini.
        </p>
      )}
      {data.data.map((row) => {
        const off = row.surrender_type === "OFF_CYCLE";
        const latest = row.events[0];
        return (
          <article className={card} key={row.surrender_id}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span>
                {row.surrender_no} · {dateText(row.requested_at)}
              </span>
              <span className="rounded-full bg-sky-50 px-3 py-1.5 text-sky-900">
                {latest?.action_code === "PR_RESUBMIT"
                  ? "Diajukan ulang · "
                  : ""}
                {statuses[row.surrender_status] || row.surrender_status}
              </span>
            </div>
            <Info policy={row} />
            <div className="space-y-2 text-sm">
              <strong>
                {off ? "Di luar jatuh tempo" : "Sesuai jatuh tempo"} · Pengaju{" "}
                {row.requested_by}
              </strong>
              {row.cutoff_date && <p>Cutoff {dateText(row.cutoff_date)}</p>}
              {off && (
                <>
                  <p className="whitespace-pre-wrap break-words text-slate-700">
                    {row.reason}
                  </p>
                  <Download row={row} />
                </>
              )}
            </div>
            {latest?.action_code === "MS_RETURN" && (
              <p className="whitespace-pre-wrap break-words rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
                <strong>Catatan retur dari {latest.action_by}</strong>
                <br />
                {latest.remarks}
              </p>
            )}
            <details className="border-t border-slate-100 pt-3 text-sm">
              <summary className="cursor-pointer font-semibold text-sky-900">
                Riwayat proses
              </summary>
              <ol className="mt-2 divide-y divide-slate-100">
                {row.events.map((event) => (
                  <li className="py-2" key={event.history_id}>
                    <p className="font-medium">
                      {actions[event.action_code] ||
                        statuses[event.to_status] ||
                        event.to_status}{" "}
                      · {event.action_by}
                    </p>
                    <p className="text-xs text-slate-500">
                      {dateText(event.action_at)} ·{" "}
                      {event.action_at.slice(11, 16)}
                    </p>
                    {event.remarks && (
                      <p className="whitespace-pre-wrap break-words text-slate-600">
                        {event.remarks}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </details>
            {tab === "pending" && <Review row={row} done={done} />}
            {tab === "returned" && off && (
              <RequestForm policy={row} row={row} done={done} />
            )}
          </article>
        );
      })}
      {data.last_page > 1 && (
        <div className="flex items-center justify-between text-sm">
          <button
            className={blank}
            disabled={page === 1}
            onClick={() => go(page - 1)}
          >
            Sebelumnya
          </button>
          {page} / {data.last_page}
          <button
            className={blank}
            disabled={page >= data.last_page}
            onClick={() => go(page + 1)}
          >
            Berikutnya
          </button>
        </div>
      )}
    </>
  );
}
export default function SurrenderPortal({ ms = false }: { ms?: boolean }) {
  const [tab, select] = useState(ms ? "pending" : "new"),
    [sent, setSent] = useState(""),
    [page, go] = useState(1),
    [q, filter] = useState(""),
    [rev, refresh] = useState(0);
  const tabs = ms
    ? [
        ["pending", "Worklist"],
        ["history", "Riwayat MS"],
      ]
    : [
        ["new", "Pengajuan"],
        ["returned", "Retur"],
        ["history", "Riwayat"],
      ];
  function change(key: string) {
    select(key);
    setSent("");
    go(1);
    filter("");
    refresh((n) => n + 1);
  }
  function done(msg: string) {
    change(ms ? "pending" : "history");
    setSent(msg);
  }
  const url = base + "?" + new URLSearchParams({ tab, q, page: String(page) });
  return (
    <main className="min-h-dvh bg-slate-100 text-slate-900">
      <div className="mx-auto max-w-4xl space-y-4 px-3 py-4 sm:p-6">
        <Header
          title={ms ? "Validasi Surrender" : "Pengajuan Surrender"}
          subtitle={
            ms
              ? "Marketing Support · Verifikasi pengajuan PR"
              : "Pencairan polis sebelum maturity"
          }
          back={ms ? "/ms" : "/deviasi"}
        />
        <nav
          className="flex gap-1 rounded-xl bg-slate-200/80 p-1"
          aria-label="Surrender"
        >
          {tabs.map(([k, label]) => (
            <button
              key={k}
              aria-pressed={tab === k}
              onClick={() => {
                if (tab !== k) change(k);
              }}
              className={
                "flex-1 rounded-lg px-1 py-3 text-sm font-semibold " +
                (tab === k
                  ? "bg-white text-[#1D527D] shadow-sm"
                  : "text-slate-600")
              }
            >
              {label}
            </button>
          ))}
        </nav>
        {sent && (
          <p
            role="status"
            className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"
          >
            <CheckCircle2 size={18} />
            {sent}
          </p>
        )}
        {tab === "new" ? (
          <Inquiry done={done} />
        ) : (
          <>
            {tab === "history" && <HistoryHint />}
            <form
              key={tab + rev}
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                filter(String(new FormData(e.currentTarget).get("q")).trim());
                go(1);
                setSent("");
              }}
            >
              <input
                className={input}
                type="search"
                name="q"
                placeholder="Polis, SPAJ, surrender, nama atau PR"
                aria-label="Cari pengajuan"
                maxLength={100}
                defaultValue={q}
              />
              <button className={blue}>
                <Search size={16} />
                Cari
              </button>
              <button
                type="button"
                className={blank}
                aria-label="Muat ulang"
                onClick={() => refresh((n) => n + 1)}
              >
                <RefreshCw size={16} />
              </button>
            </form>
            <List
              key={url + ":" + rev}
              url={url}
              page={page}
              go={go}
              tab={tab}
              done={done}
            />
          </>
        )}
      </div>
    </main>
  );
}
