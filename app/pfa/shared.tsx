"use client";
import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { apiClient, ApiError } from "@/lib/apiClient";

export type Submission = {
  pending: boolean;
  return_source?: "MS" | "NBUW";
  return_by?: string;
  return_name?: string;
  return_at?: string;
  return_reason?: string;
  source_role: "PR" | "PFA";
  submission_no: string;
  no_spaj: string;
  submission_date: string;
  created_at: string;
  submission_status: string;
  status_name: string;
  pr_full_name: string;
  pr_user_code: string;
  branch_name: string;
  product_name: string;
  mata_uang: string;
  premi: string;
  tenor_code: string;
  policyholder: string | null;
  insured: string | null;
};
export const statuses: Record<string, string> = {
  SUBMITTED_BY_PR: "Baru",
  SUBMITTED_BY_PFA: "Sudah disubmit PFA",
  IN_REVIEW_BY_PFA: "Dalam review",
  REJECTED_BY_PFA: "Ditolak PFA",
  REJECTED_BY_MS: "Ditolak MS",
  RETURNED_BY_MS: "Retur MS",
  RETURNED_BY_NBUW: "Retur NBUW",
  APPROVED_BY_MS: "Disetujui MS",
  IN_PROSES_NB_CORE: "Proses Core",
  POLIS_ISSUED: "Polis terbit",
};
export function Status({
  item,
}: {
  item: { submission_status: string; status_name?: string };
}) {
  const color =
    (
      {
        SUBMITTED_BY_PR: "bg-amber-50 text-amber-800",
        APPROVED_BY_MS: "bg-emerald-50 text-emerald-800",
        RETURNED_BY_NBUW: "bg-rose-100 text-rose-900",
        RETURNED_BY_MS: "bg-orange-100 text-orange-900",
        REJECTED_BY_MS: "bg-rose-50 text-rose-700",
        REJECTED_BY_PFA: "bg-rose-50 text-rose-700",
        POLIS_ISSUED: "bg-emerald-50 text-emerald-800",
      } as Record<string, string>
    )[item.submission_status] ?? "bg-sky-50 text-sky-800";
  return (
    <span
      className={
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold " +
        color
      }
    >
      <span className="size-1.5 rounded-full bg-current" />
      {statuses[item.submission_status] ?? item.status_name}
    </span>
  );
}
export function dateText(value?: string | null) {
  return value
    ? new Date(value.slice(0, 10) + "T00:00:00").toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
}
export function money(item: Pick<Submission, "premi" | "mata_uang">) {
  return item.mata_uang + " " + Number(item.premi).toLocaleString("id-ID");
}
export function Header({
  back,
  title,
  subtitle,
  unsaved = false,
}: {
  back: string;
  title: string;
  subtitle: string;
  unsaved?: boolean;
}) {
  return (
    <header className="portal-header gap-3 rounded-2xl bg-gradient-to-r from-[#142F4D] via-[#1D527D] to-[#286C91] px-4 text-white shadow-sm sm:px-6">
      <Link
        href={back}
        onNavigate={(event) => {
          if (
            unsaved &&
            !window.confirm(
              "Perubahan belum disimpan. Tetap kembali ke daftar?",
            )
          ) {
            event.preventDefault();
          }
        }}
        aria-label="Kembali"
        className="rounded-xl bg-white/10 p-2.5 hover:bg-white/20"
      >
        <ArrowLeft size={20} />
      </Link>
      <div className="min-w-0 flex-1">
        <h1
          title={title}
          className="truncate text-base font-bold tracking-tight"
        >
          {title}
        </h1>
        <p title={subtitle} className="mt-1 truncate text-xs text-blue-100">
          {subtitle}
        </p>
      </div>
      <span className="hidden text-2xl font-black sm:block">
        CL<i className="text-sky-300">X</i>
      </span>
    </header>
  );
}
export function usePortalQuery<T>(path: string) {
  const [response, setData] = useState<{path: string; result: T} | null>(null);
  const data = response?.path === path ? response.result : null;
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    apiClient<T>(path, { signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted) {
          setData({path, result});
          setError("");
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          setError(
            e instanceof ApiError
              ? e.status === 404
                ? "Pengajuan tidak ditemukan atau tidak ditugaskan kepada Anda."
                : e.message
              : "Gagal menghubungi server.",
          );
      });
    return () => controller.abort();
  }, [path, attempt]);
  const retry = () => {
    setError("");
    setData(null);
    setAttempt((v) => v + 1);
  };
  const notice = (
    <div
      role="status"
      className="my-5 rounded-2xl bg-white p-8 text-center text-sm text-slate-600"
    >
      {error || "Memuat pengajuan…"}
      {error && (
        <button
          type="button"
          onClick={retry}
          className="mx-auto mt-4 flex items-center gap-2 font-semibold text-[#1D527D]"
        >
          <RefreshCw size={16} /> Coba lagi
        </button>
      )}
    </div>
  );
  return { data, notice, retry };
}

export const usePfa = usePortalQuery;
