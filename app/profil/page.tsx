"use client";

import { isApprover, portalHome } from "@/lib/approval";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  UserRound,
  Mail,
  BriefcaseBusiness,
  Phone,
  Building2,
  Network,
  RefreshCw,
} from "lucide-react";
import { useAuth, type User } from "@/contexts/AuthContext";
import { apiClient, ApiError } from "@/lib/apiClient";

type Profile = User & {
  phone_number: string | null;
  level_name: string | null;
  branch_code: string | null;
  branch_name: string | null;
  bbc_code: string | null;
  bbc_name: string | null;
};

function description(name: string | null, code: string | null) {
  return name && code && name !== code
    ? name + " (" + code + ")"
    : name || code;
}

export default function ProfilPage() {
  const { user } = useAuth();
  const isPfa = user?.level_code === "PFA";
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    apiClient<{ user: Profile }>("/api/profile", { signal })
      .then(({ user }) => {
        if (!signal.aborted) setProfile(user);
      })
      .catch((err) => {
        if (!signal.aborted)
          setError(
            err instanceof ApiError
              ? err.message
              : "Profil tidak dapat dimuat.",
          );
      });
    return () => controller.abort();
  }, [attempt]);

  const items = profile
    ? [
        { icon: UserRound, label: "Kode pengguna", value: profile.user_code },
        { icon: Mail, label: "Email", value: profile.email },
        { icon: Phone, label: "Nomor telepon", value: profile.phone_number },
        {
          icon: BriefcaseBusiness,
          label: "Level",
          value: description(profile.level_name, profile.level_code),
        },
        {
          icon: Building2,
          label: "Cabang",
          value: description(profile.branch_name, profile.branch_code),
          optional: true,
        },
        {
          icon: Network,
          label: "BBC",
          value: description(profile.bbc_name, profile.bbc_code),
          optional: true,
        },
      ]
    : [];

  return (
    <main className="min-h-dvh bg-slate-100">
      <div className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6">
        <header className="portal-header gap-3 rounded-2xl bg-gradient-to-r from-[#142F4D] via-[#1D527D] to-[#286C91] px-4 text-white shadow-md">
          <Link
            href={portalHome(user?.level_code)}
            aria-label={
              isApprover(user?.level_code) ? "Kembali ke Approval" : user?.level_code==="MS"?"Kembali ke Portal MS":isPfa ? "Kembali ke Portal PFA" : "Kembali ke Dashboard"
            }
            className="rounded-xl bg-white/10 p-2.5 transition hover:bg-white/20"
          >
            <ArrowLeft size={21} />
          </Link>
          <div>
            <span className="text-xl font-bold tracking-tight">
              CL<i className="text-sky-300">X</i>
            </span>
            <h1 className="text-xs tracking-wide text-blue-100">Profil Saya</h1>
          </div>
        </header>
        <section className="rounded-2xl border border-white bg-white p-5 shadow-sm sm:px-8">
          {error ? (
            <div
              role="alert"
              className="py-6 text-center text-sm text-slate-600"
            >
              {error}
              <button
                onClick={() => {
                  setError("");
                  setAttempt((v) => v + 1);
                }}
                className="mx-auto mt-4 flex items-center gap-2 font-semibold text-[#1D527D]"
              >
                <RefreshCw size={16} /> Coba lagi
              </button>
            </div>
          ) : !profile ? (
            <p
              role="status"
              className="py-6 text-center text-sm text-slate-600"
            >
              Memuat profil...
            </p>
          ) : (
            <>
              <div className="flex flex-col items-center gap-4 py-6 text-center">
                <div
                  aria-hidden="true"
                  className="grid size-20 place-items-center rounded-full bg-gradient-to-br from-teal-100 to-emerald-200 text-3xl font-bold text-teal-700 ring-4 ring-teal-50"
                >
                  {(profile.full_name?.trim() || profile.user_code)
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <h2 className="w-full break-words text-lg font-semibold text-slate-800">
                  {profile.full_name || profile.user_code}
                </h2>
              </div>
              <dl className="divide-y divide-slate-100 border-t border-slate-100">
                {items
                  .filter((item) => !item.optional || item.value)
                  .map(({ icon: Icon, label, value }) => (
                    <div key={label} className="relative py-4 pl-14">
                      <dt className="text-xs text-slate-500">
                        <span className="absolute left-0 top-4 grid size-10 place-items-center rounded-xl bg-slate-100">
                          <Icon size={19} strokeWidth={1.8} />
                        </span>
                        {label}
                      </dt>
                      <dd className="mt-1 break-words text-sm font-medium text-slate-800">
                        {value || "Belum tersedia"}
                      </dd>
                    </div>
                  ))}
              </dl>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
