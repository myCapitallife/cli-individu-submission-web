"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  FilePenLine,
  FileOutput,
  FileX2,
} from "lucide-react";

const options = [
  {
    title: "Obligor",
    description:
      "Pengajuan Obligor",
    icon: Building2,
    iconStyle: "bg-blue-50 text-[#286C91]",
    href: "/deviasi/deviasi-obligor",
  },
  {
    title: "Deviasi Lainnya",
    description:
      "Pengajuan Deviasi Lainnya",
    icon: FilePenLine,
    iconStyle: "bg-violet-50 text-violet-600",
    href: "/deviasi/deviasi-lain",
  },
];

const policyServices = [
  {
    title: "Surrender",
    description: "Ajukan pencairan polis sebelum jatuh tempo.",
    icon: FileOutput,
    iconStyle: "bg-amber-50 text-amber-700",
    href: "/surrender",
  },
  {
    title: "Free Look",
    description: "Ajukan pembatalan penempatan polis dalam masa Free Look.",
    icon: FileX2,
    iconStyle: "bg-rose-50 text-rose-700",
    href: "/freelook",
  },
];

export default function DeviasiPage() {
  const { user } = useAuth();
  const isPr = user?.level_code === "RM";
  const services = isPr
    ? [...options, ...policyServices]
    : ["BM", "BBC", "BBH", "DIRBCI", "DIRCLI1", "DIRCLI2"].includes(
          user?.level_code ?? "",
        )
      ? options
      : [];
  return (
    <main className="min-h-[100dvh] w-full bg-slate-100">
      <div className="mx-auto w-full max-w-5xl px-4 py-4 md:px-6">
        {/* HEADER */}
        <header className="portal-header justify-between rounded-2xl bg-gradient-to-r from-[#142F4D] via-[#1D527D] to-[#286C91] px-4 text-white shadow-md">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 transition hover:bg-white/25 active:scale-95"
              aria-label="Kembali ke dashboard"
            >
              <ArrowLeft size={21} />
            </Link>

            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-wide">
                {isPr ? "Pengajuan Layanan" : "Helpdesk"}
              </h1>
              <p className="mt-1 truncate text-xs text-blue-100">
                {isPr ? "Deviasi dan layanan polis" : "Pengajuan Deviasi"}
              </p>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <section className="mt-6">
          <div className="mb-4 px-1">
            <h2 className="text-base font-bold text-slate-800">
              Pilih Jenis Pengajuan
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isPr
                ? "Pilih layanan untuk membuat atau memantau pengajuan."
                : "Silakan pilih kategori deviasi yang ingin diajukan."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {services.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md active:scale-[0.99]"
                >
                  {/* ICON */}
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.iconStyle}`}
                  >
                    <Icon size={23} strokeWidth={1.8} />
                  </div>

                  {/* TEXT */}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-slate-800">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {item.description}
                    </p>

                    <p className="mt-3 text-xs font-semibold text-[#286C91]">
                      {isPr ? "Buka layanan" : "Buat Pengajuan"}
                    </p>
                  </div>

                  {/* ARROW */}
                  <ArrowRight
                    size={19}
                    className="shrink-0 text-slate-300 transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#286C91]"
                  />
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
