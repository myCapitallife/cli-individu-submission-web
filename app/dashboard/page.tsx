"use client";

import {
  Home,
  UserRound,
  Bell,
  KeyRound,
  LogOut,
  FilePlus,
  Headset,
  CalendarCheck,
  ChartNoAxesCombined,
  Wallet,
  FileText,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";

const banners = [
  {
    title: "Welcome to Capital Life",
    subtitle: "Individual Submission Portal",
    image: "https://sicepot.capitallife.co.id/images/Teaser1.png",
  },
  {
    title: "Your Business, Our Priority",
    subtitle: "Memberikan layanan terbaik untuk Anda",
    image: "https://sicepot.capitallife.co.id/images/Teaser2.png",
  },
  //   {
  //     title: "Grow Together",
  //     subtitle: "Bersama membangun masa depan",
  //     image:
  //       "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200",
  //   },
];

const menus = [
  { title: "Pengajuan SPAJ", icon: FilePlus, href: "/spaj" },
  { title: "Pengajuan Helpdesk", icon: Headset, href: "/deviasi" },
  {
    title: "Konfirmasi Jatuh Tempo",
    icon: CalendarCheck,
    href: "/jatuh-tempo",
  },
  {
    title: "Portofolio Nasabah",
    icon: ChartNoAxesCombined,
    href: "/portofolio",
  },
  { title: "Informasi Komisi", icon: Wallet, href: "/komisi" },
  {
    title: "Bukti Potong Pajak",
    icon: FileText,
    href: "/bukti-potong-pajak",
  },
];

export default function DashboardPage() {
  const [activeBanner, setActiveBanner] = useState(0);
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  if (!user)
    return (
      <p role="status" className="p-6 text-center">
        Memeriksa sesi...
      </p>
    );

  async function handleLogout() {
    if (!window.confirm("Apakah Anda yakin ingin keluar dari aplikasi?")) return;

    setLoggingOut(true);
    try {
      await logout();
    } catch {
      setLoggingOut(false);
      window.alert("Logout gagal. Silakan coba lagi.");
    }
  }

  function prevBanner() {
    setActiveBanner((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
  }

  function nextBanner() {
    setActiveBanner((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
  }

  const bottomMenus = [
    { title: "Home", icon: Home, href: "/dashboard" },
    { title: "Profil", icon: UserRound, href: "/profil" },
    { title: "Notifikasi", icon: Bell, href: "/notifikasi" },
    { title: "Password", icon: KeyRound, href: "/ubah-password" },
  ];

  return (
    <main className="h-[100dvh] w-full overflow-hidden bg-slate-100 flex flex-col">
      {/* HEADER */}

      <header className="portal-header mx-3 mt-3 rounded-2xl bg-gradient-to-r from-[#142F4D] via-[#1D527D] to-[#286C91] text-white px-5 shadow-md">
        <div className="flex w-full justify-between items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black tracking-tight">
                CL<span className="text-sky-300 italic">X</span>
              </span>
            </div>
            <p className="text-xs text-blue-100 mt-1">
              Individual Submission Portal
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700 text-sm font-bold shadow-sm ring-2 ring-white/20">
              {user.full_name
                ?.trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((word) => word.charAt(0).toUpperCase())
                .join("") || "?"}
            </div>
          </div>
        </div>
      </header>

      {/* IMAGE SLIDER */}
      <section className="shrink-0 px-3 pt-3">
        <div
          className="relative w-full overflow-hidden rounded-xl bg-slate-300"
          style={{ height: "clamp(130px, 30vh, 260px)" }}
        >
          <img
            src={banners[activeBanner].image}
            alt="Banner Capital Life"
            className="w-full h-full object-cover object-top"
          />

          {/* <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 to-transparent flex flex-col justify-center px-6">
            <h2 className="text-white text-lg md:text-2xl font-bold">
              {banners[activeBanner].title}
            </h2>
            <p className="text-white/90 text-xs md:text-sm mt-1">
              {banners[activeBanner].subtitle}
            </p>
          </div> */}

          <button
            onClick={prevBanner}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full"
            aria-label="Banner sebelumnya"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            onClick={nextBanner}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full"
            aria-label="Banner berikutnya"
          >
            <ChevronRight size={20} />
          </button>

          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-2">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveBanner(index)}
                className={`h-2 rounded-full transition-all ${
                  activeBanner === index ? "w-6 bg-white" : "w-2 bg-white/60"
                }`}
                aria-label={`Banner ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* MENU UTAMA */}
      <section className="flex-1 min-h-0 overflow-y-auto px-3 py-3 flex flex-col">
        {/* <div className="mb-2 shrink-0">
          <h2 className="text-base font-bold text-slate-800">
            Menu Layanan
          </h2>
          <p className="text-xs text-slate-500">
            Silakan pilih layanan yang Anda butuhkan
          </p>
        </div> */}

        <div className="grid grid-cols-2 grid-rows-3 gap-2.5 min-h-[280px] flex-1">
          {menus.filter((entry) => entry.href !== "/jatuh-tempo" || user.level_code === "RM").map((entry) => {
            const menu = entry.href === "/spaj" && user.level_code === "PFA"
              ? { ...entry, title: "Review SPAJ", href: "/pfa" }
              : entry;
            const Icon = menu.icon;

            return (
              <Link
                key={menu.href}
                href={menu.href}
                className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 shadow-sm flex flex-col items-center justify-center gap-3 p-3 transition-all duration-200 hover:shadow-md active:scale-[0.98]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-white to-blue-100/80 text-blue-800 shadow-sm border border-white">
                  <Icon size={26} strokeWidth={1.8} />
                </div>

                <span className="text-center text-xs md:text-sm font-semibold text-slate-700">
                  {menu.title}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* BOTTOM NAVIGATION */}
      <footer className="shrink-0 bg-white border-t border-slate-200 px-2 py-2 pb-[max(8px,env(safe-area-inset-bottom))]">
        <div className="flex justify-around items-center">
          {bottomMenus.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                href={item.href}
                className="flex flex-col items-center justify-center gap-1 text-slate-500 hover:text-blue-700 min-w-0 flex-1"
              >
                <Icon size={21} />
                <span className="text-[10px] font-medium">{item.title}</span>
              </Link>
            );
          })}

          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className="flex flex-col items-center justify-center gap-1 text-red-500 min-w-0 flex-1"
          >
            <LogOut size={21} />
            <span className="text-[10px] font-medium">Logout</span>
          </button>
        </div>
      </footer>
    </main>
  );
}
