"use client";

import { isApprover, portalHome } from "@/lib/approval";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
} from "lucide-react";
import { apiClient, ApiError } from "@/lib/apiClient";
import { useAuth } from "@/contexts/AuthContext";

const fields = [
  ["current_password", "Password saat ini"],
  ["password", "Password baru"],
  ["password_confirmation", "Konfirmasi password baru"],
] as const;

function PasswordField({ name, label }: { name: string; label: string }) {
  const [visible, setVisible] = useState(false);
  const current = name === "current_password";
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>
      <div className="flex h-12 items-center gap-3 rounded-xl border border-slate-200 pl-4 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100">
        <LockKeyhole size={17} className="shrink-0 text-slate-400" />
        <input
          id={name}
          name={name}
          required
          type={visible ? "text" : "password"}
          autoComplete={current ? "current-password" : "new-password"}
          aria-describedby={name === "password" ? "password-rule" : undefined}
          className="min-w-0 flex-1 text-sm text-slate-900 outline-none"
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={`${visible ? "Sembunyikan" : "Tampilkan"} ${label.toLowerCase()}`}
          className="p-3 text-slate-500 hover:text-blue-700"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {name === "password" && (
        <p id="password-rule" className="mt-2 text-xs text-slate-500">
          Minimal 8 karakter dan berbeda dari password saat ini.
        </p>
      )}
    </div>
  );
}

export default function ChangePasswordPage() {
  const { user } = useAuth();
  const isPfa = user?.level_code === "PFA";
  const home = portalHome(user?.level_code);
  const backLabel = isApprover(user?.level_code) ? "Kembali ke Approval" : user?.level_code==="MS"?"Kembali ke Portal MS":isPfa ? "Kembali ke Portal PFA" : "Kembali ke Dashboard";
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const password = String(data.get("password"));
    if (Array.from(password).length < 8)
      return setError("Password baru minimal 8 karakter.");
    if (password === data.get("current_password"))
      return setError("Gunakan password yang berbeda dari password saat ini.");
    if (password !== data.get("password_confirmation"))
      return setError("Konfirmasi password baru tidak cocok.");

    setError("");
    setPending(true);
    try {
      const result = await apiClient<{ message: string }>("/api/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      form.reset();
      setSuccess(result.message);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Tidak dapat menghubungi server. Silakan coba lagi.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="min-h-dvh bg-slate-100">
      <div className="mx-auto max-w-lg space-y-4 p-4 sm:p-6">
        <header className="portal-header gap-3 rounded-2xl bg-gradient-to-r from-[#142F4D] via-[#1D527D] to-[#286C91] px-4 text-white shadow-md">
          <Link
            href={home}
            aria-label={backLabel}
            className="rounded-xl bg-white/10 p-2.5 hover:bg-white/20"
          >
            <ArrowLeft size={21} />
          </Link>
          <div>
            <div className="text-xl font-bold tracking-tight">
              CL<span className="italic text-sky-300">X</span>
            </div>
            <div className="text-xs text-blue-100">Keamanan Akun</div>
          </div>
        </header>
        <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-7">
          {success ? (
            <div role="status" className="space-y-4 text-center">
              <CheckCircle2 className="mx-auto text-teal-600" size={42} />
              <h1 className="text-lg font-bold text-slate-800">{success}</h1>
              <p className="text-sm text-slate-600">
                Gunakan password baru saat login berikutnya.
              </p>
              <Link
                href={home}
                className="block rounded-xl bg-blue-700 p-3 text-sm font-semibold text-white"
              >
                {backLabel}
              </Link>
            </div>
          ) : (
            <form onSubmit={submit}>
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <KeyRound size={22} />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-slate-800">
                    Ubah Password
                  </h1>
                </div>
              </div>
              <fieldset disabled={pending} className="space-y-5">
                {fields.map(([name, label]) => (
                  <PasswordField key={name} name={name} label={label} />
                ))}
                {error && (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                  >
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="h-12 w-full rounded-xl bg-blue-700 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {pending ? "Menyimpan..." : "Simpan Password"}
                </button>
              </fieldset>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
