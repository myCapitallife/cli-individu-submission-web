"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const session = useSearchParams().get("session");
  const { login, loading } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || loading) return;
    setPending(true);
    setError("");
    try {
      const user = await login(username.trim(), password);
      setPassword("");
      router.replace(user.level_code === "MS" ? "/ms" : user.level_code === "PFA" ? "/pfa" : "/dashboard");
    } catch (err) {
      setError(err instanceof Error && err.name === "Error"
        ? err.message : "Tidak dapat menghubungi server. Silakan coba lagi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="min-h-[100dvh] w-full bg-slate-100 flex items-center justify-center overflow-y-auto p-4">
      <div className="w-full max-w-sm">
        <header className="portal-header mb-5 gap-3 rounded-2xl border border-white bg-gradient-to-br from-blue-50 to-slate-50 px-4 shadow-sm">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-700 text-sm font-extrabold tracking-tight text-white shadow-sm">
            <span>CL<i className="text-sky-300">X</i></span>
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-extrabold tracking-tight text-slate-700">Login Portal</h1>
            <p className="mt-1 truncate text-xs text-slate-500">Silakan masuk untuk melanjutkan</p>
          </div>
        </header>

        {/* Login Card */}
        <div className="rounded-2xl bg-white p-7 shadow-xl shadow-slate-200/70">
          {/* Logo & Header */}
          {/* <div className="mb-7 flex items-center justify-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-700 text-white text-xl font-extrabold tracking-tight">
              <span>
                CL<span className="text-sky-300 italic">X</span>
              </span>
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-700">
                Login Portal
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                Silakan masuk untuk melanjutkan
              </p>
            </div>
          </div> */}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {!error && session === "expired" && (
              <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                Sesi Anda telah berakhir. Silakan login kembali.
              </p>
            )}
            {!error && session === "unavailable" && (
              <p role="alert" className="text-sm text-red-600">Sesi tidak dapat diperiksa. Silakan coba lagi.</p>
            )}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Username
              </label>

              <div className="flex h-12 items-center gap-3 rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100">
                <UserRound size={18} className="text-slate-400" />

                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  autoComplete="username"
                  className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </label>

              <div className="flex h-12 items-center gap-3 rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100">
                <LockKeyhole size={18} className="text-slate-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                  className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400"
                  aria-label="Tampilkan password"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={loading || pending}
              className="mt-3 flex h-12 w-full items-center justify-center rounded-xl bg-blue-700 text-sm font-semibold text-white transition duration-200 hover:bg-blue-800 active:scale-[0.98]"
            >
              {pending ? "Memproses..." : "Login"}
            </button>
          </form>

          <p className="mt-7 text-center text-xs text-slate-400">
            © 2026 Capital Life Indonesia
          </p>
        </div>
      </div>
    </main>
  );
}
