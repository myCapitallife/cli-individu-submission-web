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
  FolderOpen,
  ArrowUpRight,
  ChartNoAxesCombined,
  Wallet,
  FileText,
  ZoomIn,
  ZoomOut,
  X,
} from "lucide-react";

import { useEffect, useRef, useState } from "react";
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
];

const spaj = {
  title: "Pengajuan SPAJ",
  icon: FilePlus,
  href: "/spaj",
  tone: "bg-blue-50 text-blue-700",
};
const prMenus = [
  {
    title: "Pengajuan Layanan",
    icon: FolderOpen,
    href: "/deviasi",
    tone: "bg-violet-50 text-violet-700",
  },
  {
    title: "Konfirmasi JTO",
    icon: CalendarCheck,
    href: "/jatuh-tempo",
    tone: "bg-teal-50 text-teal-700",
  },
];
const commonMenus = [
  {
    title: "Portofolio Nasabah",
    icon: ChartNoAxesCombined,
    href: "/portofolio",
    tone: "bg-indigo-50 text-indigo-700",
  },
  {
    title: "Informasi Komisi",
    icon: Wallet,
    href: "/komisi",
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Bukti Potong",
    icon: FileText,
    href: "/bukti-potong-pajak",
    tone: "bg-slate-100 text-slate-700",
  },
];
const helpdesk = {
  title: "Pengajuan Helpdesk",
  icon: Headset,
  href: "/deviasi",
  tone: "bg-violet-50 text-violet-700",
};

export default function DashboardPage() {
  const viewer = useRef<HTMLDialogElement>(null);
  const [ratio, setRatio] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [activeBanner, setActiveBanner] = useState(0);
  const [failed, setFailed] = useState<number[]>([]);
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [touching, setTouching] = useState(false);
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null);
  const suppressTap = useRef(false);

  useEffect(() => {
    if (!user || previewOpen || touching || banners.length < 2) return;

    const timer = window.setTimeout(() => {
      setActiveBanner((current) => (current + 1) % banners.length);
    }, 10_000);

    return () => window.clearTimeout(timer);
  }, [activeBanner, previewOpen, touching, user]);

  if (!user)
    return (
      <p role="status" className="p-6 text-center">
        Memeriksa sesi...
      </p>
    );

  async function handleLogout() {
    if (!window.confirm("Apakah Anda yakin ingin keluar dari aplikasi?"))
      return;

    setLoggingOut(true);
    try {
      await logout();
    } catch {
      setLoggingOut(false);
      window.alert("Logout gagal. Silakan coba lagi.");
    }
  }

  const bottomMenus = [
    { title: "Home", icon: Home, href: "/dashboard" },
    { title: "Profil", icon: UserRound, href: "/profil" },
    { title: "Notifikasi", icon: Bell, href: "/notifikasi" },
    { title: "Password", icon: KeyRound, href: "/ubah-password" },
  ];

  const name = user.full_name?.trim() || user.user_code;
  const banner = banners[activeBanner];
  const isPr = user.level_code === "RM";
  const visibleMenus = isPr
    ? [spaj, ...prMenus, ...commonMenus]
    : [spaj, ...commonMenus, helpdesk];

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-3 px-3 py-3 text-slate-900 sm:gap-4 sm:px-6 sm:py-4">
      <header className="portal-header justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#142F4D] via-[#1D527D] to-[#286C91] px-4 text-white shadow-sm sm:px-6">
        <div className="flex shrink-0 flex-col sm:flex-row sm:items-center sm:gap-4">
          <span className="text-xl font-black leading-tight tracking-tight sm:text-2xl">
            CL<span className="italic text-sky-300">X</span>
          </span>
          <span className="text-[11px] text-blue-100 sm:border-l sm:border-white/25 sm:pl-4 sm:text-sm">
            Individual Submission Portal
          </span>
        </div>
        <Link
          href="/profil"
          className="flex min-w-0 items-center gap-3 rounded-lg"
          aria-label={`Profil ${name}`}
        >
          <div className="hidden min-w-0 text-right sm:block">
            <p className="truncate text-sm font-semibold">{name}</p>
            <p className="text-xs text-blue-100">
              {user.level_code === "RM" ? "PR" : user.level_code} ·{" "}
              {user.user_code}
            </p>
          </div>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sky-100 text-sm font-bold text-sky-900 ring-2 ring-white/25">
            {name
              .split(/\s+/)
              .slice(0, 2)
              .map((w) => w.charAt(0).toUpperCase())
              .join("")}
          </span>
        </Link>
      </header>

      <section
        aria-label="Informasi Capital Life"
        aria-roledescription="carousel"
        style={{ touchAction: "pan-y pinch-zoom" }}
        onPointerDown={(event) => {
          suppressTap.current = false;
          if (event.pointerType !== "touch") return;
          if (!event.isPrimary) {
            swipe.current = null;
            suppressTap.current = true;
            setTouching(false);
            return;
          }
          swipe.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
          };
          setTouching(true);
        }}
        onPointerCancel={() => {
          swipe.current = null;
          setTouching(false);
        }}
        onPointerUp={(event) => {
          const start = swipe.current;
          if (!start || start.id !== event.pointerId) return;
          swipe.current = null;
          setTouching(false);

          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          suppressTap.current = Math.hypot(dx, dy) > 10;
          if (Math.abs(dx) < 36 || Math.abs(dx) <= Math.abs(dy)) return;

          const step = dx < 0 ? 1 : -1;
          setActiveBanner(
            (current) => (current + step + banners.length) % banners.length,
          );
        }}
        onClickCapture={(event) => {
          // A swipe can also produce a click on the full-size preview button.
          if (suppressTap.current && event.detail > 0) {
            event.preventDefault();
            event.stopPropagation();
          }
          suppressTap.current = false;
        }}
        className="relative isolate flex min-h-32 flex-[1_0_0px] items-center justify-center overflow-hidden rounded-2xl bg-linear-to-r from-[#EAF4FF] via-white to-[#EAF4FF] ring-1 ring-inset ring-[#D7E6F6]"
      >
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 size-full"
          viewBox="0 0 1000 400"
          preserveAspectRatio="none"
        >
          <defs>
            <radialGradient id="banner-glow">
              <stop stopColor="#B6D9FF" stopOpacity="0.36" />
              <stop offset="1" stopColor="#B6D9FF" stopOpacity="0" />
            </radialGradient>
            <g id="banner-waves">
              {Array.from({ length: 8 }, (_, i) => (
                <circle
                  key={i}
                  cx="-38"
                  cy="448"
                  r={110 + i * 29}
                  fill="none"
                  stroke="#669FE6"
                  strokeOpacity={0.22 - i * 0.025}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>
          </defs>
          <ellipse cx="45" cy="5" rx="310" ry="265" fill="url(#banner-glow)" />
          <ellipse cx="955" cy="395" rx="310" ry="265" fill="url(#banner-glow)" />
          <use href="#banner-waves" />
          <use href="#banner-waves" transform="rotate(180 500 200)" />
        </svg>
        <div
          className="absolute inset-0 flex transition-transform duration-700 ease-in-out motion-reduce:transition-none"
          style={{ transform: `translate3d(-${activeBanner * 100}%, 0, 0)` }}
        >
          {banners.map((slide, index) => (
            <div
              key={slide.image}
              aria-hidden={activeBanner !== index}
              className="flex size-full shrink-0 items-center justify-center"
            >
              {failed.includes(index) ? (
                <div className="px-12 text-center text-slate-800">
                  <h2 className="text-base font-bold sm:text-2xl">{slide.title}</h2>
                  <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                    {slide.subtitle}
                  </p>
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- Keep both external slides mounted during transitions.
                <img
                  src={slide.image}
                  alt={slide.title}
                  loading="eager"
                  onError={() => setFailed((prev) => [...prev, index])}
                  className="size-full object-contain"
                />
              )}
            </div>
          ))}
        </div>
        {!failed.includes(activeBanner) && (
          <button
            type="button"
            aria-label="Perbesar banner"
            aria-haspopup="dialog"
            className="absolute inset-0 cursor-zoom-in focus-visible:outline-offset-[-4px]"
            onClick={() => {
              setZoom(1);
              setPreviewOpen(true);
              viewer.current?.showModal();
            }}
          >
            <span className="absolute right-2 top-2 flex items-center gap-1.5 rounded-full bg-slate-950/65 px-3 py-2 text-xs font-semibold text-white sm:right-4 sm:top-3">
              <ZoomIn size={16} />
            </span>
          </button>
        )}
        <div className="absolute bottom-2 flex rounded-full bg-slate-950/40 px-1">
          {banners.map((b, i) => (
            <button
              key={b.image}
              aria-label={`Banner ${i + 1}`}
              aria-pressed={activeBanner === i}
              onClick={() => setActiveBanner(i)}
              className="grid h-6 min-w-6 place-items-center px-1"
            >
              <span
                className={`h-1.5 rounded-full transition-all ${activeBanner === i ? "w-5 bg-white" : "w-1.5 bg-white/60"}`}
              />
            </button>
          ))}
        </div>
      </section>

      <dialog
        ref={viewer}
        onClose={() => setPreviewOpen(false)}
        aria-label="Pratinjau banner"
        className="fixed inset-0 m-auto h-dvh max-h-none w-full max-w-none bg-slate-950 text-white backdrop:bg-slate-950"
      >
        <div className="flex h-full flex-col">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/15 px-3 py-2 sm:px-5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Perkecil"
                disabled={zoom <= 1}
                onClick={() => setZoom(zoom - 0.5)}
                className="grid size-11 place-items-center rounded-full hover:bg-white/15 disabled:opacity-40"
              >
                <ZoomOut size={20} />
              </button>
              <output className="w-14 text-center text-sm tabular-nums">{zoom * 100}%</output>
              <button
                type="button"
                aria-label="Perbesar lagi"
                disabled={zoom >= 4}
                onClick={() => setZoom(zoom + 0.5)}
                className="grid size-11 place-items-center rounded-full hover:bg-white/15 disabled:opacity-40"
              >
                <ZoomIn size={20} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => viewer.current?.close()}
              className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium hover:bg-white/15"
            >
              <X size={18} /> Tutup
            </button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-auto overscroll-contain [container-type:size]" tabIndex={0} aria-label="Gambar banner">
            {/* eslint-disable-next-line @next/next/no-img-element -- The viewer uses the same source as the slider. */}
            <img
              src={banner.image}
              alt={banner.title}
              onLoad={({ currentTarget }) => {
                setRatio(currentTarget.naturalWidth / currentTarget.naturalHeight);
              }}
              className="m-auto h-auto max-w-none shrink-0"
              style={{ width: `min(${zoom * 100}cqw, ${zoom * 100 * ratio}cqh)` }}
            />
          </div>
        </div>
      </dialog>

      <section aria-labelledby="services" className="pb-1">
        <h1 id="services" className="sr-only">Menu layanan</h1>
        <div
          className={`grid grid-cols-2 gap-2 sm:gap-3 sm:grid-cols-3 ${isPr ? "" : "lg:grid-cols-4"}`}
        >
          {visibleMenus.map((entry) => {
            const menu =
              entry.href === "/spaj" && user.level_code === "PFA"
                ? { ...entry, title: "Review SPAJ", href: "/pfa" }
                : entry;
            const Icon = menu.icon;
            return (
              <Link
                key={menu.href}
                href={menu.href}
                className="group flex min-h-14 items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 sm:min-h-16 sm:gap-3 shadow-sm transition hover:border-sky-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-sky-700 sm:px-4"
              >
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-lg sm:size-9 ${menu.tone}`}
                >
                  <Icon size={19} strokeWidth={1.8} />
                </span>
                <span className="min-w-0 text-xs font-semibold leading-4 text-slate-800 sm:text-sm">
                  {menu.title}
                </span>
                <ArrowUpRight
                  className="ml-auto hidden shrink-0 text-slate-400 group-hover:text-sky-700 md:block"
                  size={15}
                />
              </Link>
            );
          })}
        </div>
      </section>

      <footer className="pb-[env(safe-area-inset-bottom)]">
        <nav
          aria-label="Navigasi akun"
          className="grid grid-cols-5 rounded-2xl border border-slate-200 bg-white p-1 shadow-sm sm:p-2"
        >
          {bottomMenus.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.href === "/dashboard" ? "page" : undefined}
                className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium text-slate-600 hover:bg-slate-50 aria-[current=page]:bg-sky-50 aria-[current=page]:text-sky-800 sm:flex-row sm:gap-2 sm:text-sm"
              >
                <Icon size={18} />
                {item.title}
              </Link>
            );
          })}
          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50 sm:flex-row sm:gap-2 sm:text-sm"
          >
            <LogOut size={18} />
            Logout
          </button>
        </nav>
      </footer>
    </main>
  );
}
