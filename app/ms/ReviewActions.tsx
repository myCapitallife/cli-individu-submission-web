"use client";
import { useRef, useState } from "react";
import { Download, CheckCircle2, Undo2, XCircle } from "lucide-react";
import { apiClient, ApiError } from "@/lib/apiClient";
import { money } from "../pfa/shared";
import type { MsRow } from "./types";

const actions = {
  reject: {
    label: "Reject", success: "Pengajuan ditolak.",
    icon: XCircle,
    color: "bg-rose-50 text-rose-800 hover:bg-rose-100",
    message:
      "Pengajuan akan ditutup permanen. Pengaju harus membuat pengajuan baru.",
  },
  return: {
    label: "Return", success: "Pengajuan dikembalikan ke PFA.",
    icon: Undo2,
    color: "bg-amber-50 text-amber-900 hover:bg-amber-100",
    message:
      "Pengajuan akan kembali ke tab Retur PFA untuk diperbaiki dengan nomor submission yang sama.",
  },
  approve: {
    label: "Approve", success: "Rekonsiliasi disetujui. Pengajuan masuk ke Incoming Submission di Core.",
    icon: CheckCircle2,
    color: "bg-teal-700 text-white hover:bg-teal-800",
    message:
      "Pastikan Bukti PB dan mutasi rekening koran sesuai dengan nominal, mata uang, serta rekening tujuan produk. Setelah disetujui, pengajuan langsung masuk ke Incoming Submission di Core.",
  },
};
type Decision = keyof typeof actions;
export default function ReviewActions({ s, history, complete, refresh }: {
  s: MsRow;
  history: boolean;
  complete: (message: string) => void;
  refresh: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [decision, setDecision] = useState<Decision>("approve");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [conflict, setConflict] = useState(false);
  const path = "/api/ms/" + encodeURIComponent(s.submission_no);
  const action = actions[decision];
  const canApprove = !!s.proof_ext && !!s.company_account_no?.trim();
  const editable = !history && s.submission_status === "SUBMITTED_BY_PFA";
  const button = "inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold sm:px-4 sm:text-sm disabled:cursor-not-allowed disabled:opacity-50 ";

  async function download() {
    setBusy(true);
    setError("");
    try {
      const blob = await apiClient<Blob>(path + "/bukti-pb", {}, "blob");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = s.submission_no + "-BUKTI_PB." + s.proof_ext;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 404
          ? "Bukti PB tidak tersedia."
          : "Gagal mengunduh Bukti PB. Coba lagi.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function confirm() {
    if (!editable || busy || conflict || (decision === "approve" ? !canApprove : !reason.trim())) return;
    setBusy(true);
    setError("");
    try {
      await apiClient(path + "/" + decision, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          version: s.version,
          reason: decision === "approve" ? undefined : reason.trim(),
        }),
      });
      dialog.current?.close();
      complete(s.no_spaj + " · " + action.success);
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setConflict(true);
        dialog.current?.close();
      }
      setError(e instanceof Error ? e.message : "Gagal menyimpan keputusan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 border-t border-slate-100 pt-3">
      {editable && !canApprove && (
        <p className="mb-2 text-xs text-amber-900">
          {!s.proof_ext ? "Bukti PB belum tersedia." : "Rekening tujuan belum tersedia."} Approve dinonaktifkan.
        </p>
      )}
      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-900">
          {error} {conflict && <button onClick={refresh} className="font-bold underline">Muat ulang Worklist</button>}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={!s.proof_ext || busy}
          onClick={download} className={button + "w-full bg-sky-50 text-sky-800 hover:bg-sky-100 sm:mr-auto sm:w-auto"}>
          <Download size={16}/> {s.proof_ext ? "Download Bukti PB" : "Bukti PB tidak tersedia"}
        </button>
        {editable && (Object.keys(actions) as Decision[]).map((key) => {
          const a = actions[key];
          return (
            <button key={key} type="button"
              disabled={busy || conflict || (key === "approve" && !canApprove)}
              className={button + "flex-1 sm:flex-none " + a.color}
              onClick={() => {
                setDecision(key);
                setReason("");
                setError("");
                dialog.current?.showModal();
              }}>
              <a.icon className="hidden min-[380px]:block" size={16}/>{a.label}
            </button>
          );
        })}
      </div>
      {editable && (
        <dialog ref={dialog} aria-label="Konfirmasi keputusan MS"
          onCancel={(event) => { if (busy) event.preventDefault(); }}
          className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-5 text-slate-900 shadow-xl backdrop:bg-slate-950/50">
          <form onSubmit={(event) => { event.preventDefault(); void confirm(); }}>
            <h2 className="text-lg font-bold">{decision === "approve" ? "Konfirmasi rekonsiliasi" : action.label + " pengajuan?"}</h2>
            <dl className="my-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-xl bg-slate-50 p-3 text-sm">
              {[["SPAJ",s.no_spaj],["Pemegang polis",s.policyholder],["Premi",money(s)],["Kategori cashback",s.cashback_type ?? "—"],["No. slip PB",s.nomor_slip_pb],["Rekening",s.company_account_no]].map(([key,value])=>(
                <div key={key} className="contents"><dt className="text-slate-500">{key}</dt><dd className="break-all font-semibold">{value||"—"}</dd></div>
              ))}
            </dl>
            <p className="text-sm leading-relaxed text-slate-600">{action.message}</p>
            {decision !== "approve" && (
              <label className="mt-4 block text-sm font-semibold">
                Alasan {action.label} (wajib)
                <textarea required disabled={busy} maxLength={500} rows={3} value={reason}
                  className="mt-2 w-full rounded-xl border border-slate-300 p-3 font-normal"
                  onChange={(event) => setReason(event.target.value)}/>
              </label>
            )}
            {error && <p role="alert" className="mt-3 text-sm text-rose-800">{error}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" disabled={busy} className={button+"text-slate-600"}
                onClick={() => {dialog.current?.close();setError("");}}>Batal</button>
              <button type="submit" disabled={busy || (decision !== "approve" && !reason.trim())}
                className={button+action.color}>{busy ? "Memproses…" : "Ya, "+action.label}</button>
            </div>
          </form>
        </dialog>
      )}
    </div>
  );
}
