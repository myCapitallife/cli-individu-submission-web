"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, KeyRound, LogOut, UserRound } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function UserProfileDropdown() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const initial = (user?.full_name?.trim() || user?.user_code || "?")
    .charAt(0)
    .toUpperCase();

  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  async function signOut() {
    if (
      pending ||
      !window.confirm("Apakah Anda yakin ingin keluar dari aplikasi?")
    )
      return;
    setPending(true);
    setFailed(false);
    try {
      await logout();
    } catch {
      setPending(false);
      setFailed(true);
      setOpen(true);
    }
  }

  const item =
    "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-slate-50 focus-visible:bg-slate-100";
  return (
    <div ref={root} className="relative shrink-0">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-label="Menu akun"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full p-1 focus-visible:outline-2"
      >
          <span className="grid size-9 place-items-center rounded-full bg-teal-100 text-sm font-bold text-teal-700 shadow-sm ring-2 ring-white/20">
          {initial}
        </span>
        <ChevronDown size={16} className={open ? "rotate-180" : ""} />
      </button>
      {open && (
        <nav
          aria-label="Akun"
          className="absolute right-0 z-30 mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-2 text-slate-700 shadow-xl"
        >
          <Link className={item} href="/profil" onClick={() => setOpen(false)}>
            <UserRound size={18} />
            Profil Saya
          </Link>
          <Link
            className={item}
            href="/ubah-password"
            onClick={() => setOpen(false)}
          >
            <KeyRound size={18} />
            Ubah Password
          </Link>
          <hr className="my-1 border-slate-100" />
          <button
            type="button"
            className={item + " text-rose-700"}
            disabled={pending}
            onClick={signOut}
          >
            <LogOut size={18} />
            {pending ? "Keluar..." : "Logout"}
          </button>
          {failed && (
            <p role="alert" className="px-3 py-2 text-xs text-rose-700">
              Logout gagal. Silakan coba lagi.
            </p>
          )}
        </nav>
      )}
    </div>
  );
}
