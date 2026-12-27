"use client";

import type { ReactNode } from "react";
import { Check, ChevronDown, History, X } from "lucide-react";
import { dateText } from "../pfa/shared";
import type { Past as Obligor } from "../deviasi/deviasi-obligor/Panel";
import type { Past as General } from "../deviasi/deviasi-lain/Panel";

type Entry = Obligor | General;

const stepLabels: Record<string, string> = {
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
  PENDING: "Menunggu",
  WAITING: "Belum tiba",
  CANCELLED: "Dibatalkan",
};
function tone(status: string) {
  if (status === "REJECTED") return "bg-rose-50 text-rose-800";
  if (status === "APPROVED") return "bg-emerald-50 text-emerald-800";
  if (status === "CANCELLED" || status === "WAITING")
    return "bg-slate-100 text-slate-600";
  return "bg-sky-50 text-sky-800";
}
function pct(value: string | number | null) {
  return value == null
    ? "—"
    : Number(value).toLocaleString("id-ID", { maximumFractionDigits: 6 }) + "%";
}

function Rates({ row }: { row: Obligor }) {
  const initial =
    row.policy_rate == null || row.cashback_rate == null
      ? null
      : Number(row.policy_rate) + Number(row.cashback_rate);
  const rates = [
    ["Polis", row.policy_rate],
    ["Cashback", row.cashback_rate],
    ["Total awal", initial],
    ["Subsidi CLI", row.rate_subsidy_cli],
    ["Subsidi PR", row.rate_subsidy_pr],
    ["Total subsidi", row.total_subsidy_rate],
  ] as const;
  return (
    <dl className="grid grid-cols-3 gap-y-2 rounded-xl bg-[#F3F8FA] py-2.5 sm:grid-cols-6">
      {rates.map(([label, value], i) => (
        <div
          key={label}
          className={
            "px-2 sm:px-3 " +
            (i % 3 === 0 ? "sm:border-l sm:first:border-0" : "border-l") +
            " border-slate-200"
          }
        >
          <dt className="text-[11px] leading-4 text-slate-600 sm:text-xs">
            {label}
          </dt>
          <dd
            className={
              "mt-0.5 text-[13px] font-semibold leading-4 tabular-nums sm:text-sm " +
              (i % 3 === 2 ? "text-teal-800" : "text-slate-800")
            }
          >
            {pct(value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Deviations({ row }: { row: General }) {
  return (
    <ul className="divide-y divide-indigo-100/70 rounded-xl bg-[#F5F6FC] px-3">
      {row.details.map((d) => (
        <li
          key={d.deviation_code}
          className="flex flex-wrap items-center gap-x-2 gap-y-1 py-2 text-[13px]"
        >
          <span className="size-1.5 shrink-0 rounded-full bg-indigo-400" />
          <span className="min-w-0 flex-1 basis-40 font-medium text-indigo-950">
            {d.deviation_name}
          </span>
          {d.due_date && (
            <span className="rounded-md bg-amber-100/70 px-2 py-1 text-xs font-semibold text-amber-900">
              Batas {dateText(d.due_date)}
            </span>
          )}
          {d.remarks && (
            <p className="w-full whitespace-pre-wrap pl-3.5 text-xs text-slate-600">
              {d.remarks}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

export function DecisionButtons({
  choose,
  disabled = false,
}: {
  choose: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => choose("REJECT")}
        className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl bg-rose-50 px-2 text-[13px] font-semibold text-rose-800 transition-colors hover:bg-rose-100 sm:px-5"
      >
        <X size={15} />
        Tolak
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => choose("APPROVE")}
        className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl bg-teal-700 px-2 text-[13px] font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-50 sm:px-5"
      >
        <Check size={15} />
        Setujui
      </button>
    </div>
  );
}

export function ApprovalCard({
  row,
  status,
  children,
}: {
  row: Entry;
  status: string;
  children?: ReactNode;
}) {
  return (
    <article className="min-w-0 space-y-2.5 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_3px_12px_rgba(31,74,90,0.04)] [overflow-wrap:anywhere] sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-medium text-slate-500 sm:text-xs">
        <div className="flex flex-wrap items-center gap-x-2">
          <span className="font-semibold text-slate-700">
            {row.deviation_no}
          </span>
          <time>{dateText(row.requested_at)}</time>
        </div>
        <span
          className={
            "rounded-full px-2 py-1 font-semibold " + tone(row.overall_status)
          }
        >
          {status}
        </span>
      </div>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-[15px] font-bold leading-5 text-[#193951] sm:text-base">
            {row.full_name}
          </h2>
          <div className="mt-1 flex flex-wrap gap-x-2 text-xs leading-[18px] text-slate-600">
            <span>SPAJ {row.no_spaj}</span>
            {row.policy_no && <span>Polis {row.policy_no}</span>}
          </div>
          <p className="text-xs leading-[18px] text-slate-600">
            {row.branch_name} · PR {row.pr_full_name}
          </p>
        </div>
        {"policy_rate" in row && (
          <div className="shrink-0 text-right">
            <span className="block text-[11px] font-medium text-teal-800">
              Total pengajuan
            </span>
            <strong className="text-lg font-bold tracking-tight text-teal-700 tabular-nums sm:text-xl">
              {pct(row.proposed_rate)}
            </strong>
          </div>
        )}
      </div>
      {"details" in row ? <Deviations row={row} /> : <Rates row={row} />}
      {row.justification && (
        <p className="whitespace-pre-wrap text-[13px] leading-5 text-slate-700">
          <span className="font-semibold text-slate-500">Alasan · </span>
          {row.justification}
        </p>
      )}
      {row.bbc_unassigned && (
        <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-900">
          Belum ada BBC aktif untuk cabang ini. Hubungi administrator.
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-1 border-t border-slate-100 pt-2">
        <details className="group min-w-0 text-xs open:w-full">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 font-semibold text-slate-600 hover:text-teal-800 [&::-webkit-details-marker]:hidden">
            <History size={15} />
            Riwayat
            <ChevronDown
              size={13}
              className="transition-transform group-open:rotate-180"
            />
          </summary>
          <div className="mb-2 rounded-xl bg-slate-50 px-3 text-slate-600">
            <div className="space-y-1 py-2">
              <p>
                Submission {row.submission_no} · PR {row.pr_user_code}
              </p>
              <p>
                Diajukan oleh {row.requested_by} ·{" "}
                {row.requester_level === "RM" ? "PR" : row.requester_level}
              </p>
            </div>
            <ol>
              {row.steps.map((step) => (
                <li
                  key={step.approver_level}
                  className="border-t border-slate-200/80 py-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong>{step.approver_level}</strong>
                    <span
                      className={
                        "rounded-lg px-2 py-1 " + tone(step.step_status)
                      }
                    >
                      {stepLabels[step.step_status] ?? step.step_status}
                    </span>
                  </div>
                  {step.action_by && (
                    <p>
                      {step.action_by} · {dateText(step.action_at)}{" "}
                      {step.action_at?.slice(11, 16)}
                    </p>
                  )}
                  {step.action_remarks && (
                    <p className="mt-1 whitespace-pre-wrap">
                      {step.action_remarks}
                    </p>
                  )}
                </li>
              ))}
            </ol>
            {!row.steps.length && <p className="pb-2">Belum ada riwayat.</p>}
          </div>
        </details>
        {children}
      </div>
    </article>
  );
}
