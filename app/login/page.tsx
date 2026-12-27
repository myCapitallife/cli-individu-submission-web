"use client";

import styles from "./login.module.css";
import { portalHome } from "@/lib/approval";
import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  UserRound,
} from "lucide-react";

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
      router.replace(portalHome(user.level_code));
    } catch (err) {
      setError(
        err instanceof Error && err.name === "Error"
          ? err.message
          : "Tidak dapat menghubungi server. Silakan coba lagi.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.portal}>
        <header className={styles.header}>
          <div className={styles.logo}>
            <span>
              CL<i>X</i>
            </span>
          </div>
          <div>
            <h1>Selamat datang</h1>
            <p>Individual Submission Portal</p>
          </div>
        </header>

        <div className={styles.card}>
          <div className={styles.edge} aria-hidden="true" />
          <form onSubmit={handleLogin} className="space-y-5">
            {!error && session === "expired" && (
              <p
                role="alert"
                className="rounded-xl bg-amber-50 px-3 py-2.5 text-sm text-amber-900"
              >
                Sesi Anda telah berakhir. Silakan login kembali.
              </p>
            )}
            {!error && session === "unavailable" && (
              <p
                role="alert"
                className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-800"
              >
                Sesi tidak dapat diperiksa. Silakan coba lagi.
              </p>
            )}
            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-sm font-semibold text-[#234760]"
              >
                Username
              </label>

              <div className={styles.field}>
                <span className={styles.icon}>
                  <UserRound size={17} strokeWidth={1.8} />
                </span>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  autoComplete="username"
                  className="h-full min-w-0 flex-1 rounded-lg text-base text-slate-800 outline-none placeholder:text-sm placeholder:text-slate-500"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#234760]"
              >
                Password
              </label>

              <div className={styles.field}>
                <span className={styles.icon}>
                  <LockKeyhole size={17} strokeWidth={1.8} />
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                  className="h-full min-w-0 flex-1 rounded-lg text-base text-slate-800 outline-none placeholder:text-sm placeholder:text-slate-500"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="grid size-11 shrink-0 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-800 focus-visible:outline-blue-600"
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Tampilkan password"
                  }
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-800"
              >
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading || pending}
              aria-busy={pending}
              className={`group ${styles.submit}`}
            >
              {pending ? (
                <>
                  <LoaderCircle
                    size={17}
                    className="motion-safe:animate-spin"
                  />
                  Memproses...
                </>
              ) : (
                <>
                  Login
                  <ArrowRight
                    size={17}
                    className="transition-transform motion-safe:group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          <p className={styles.footer}>© 2026 Capital Life Indonesia</p>
        </div>
      </div>
    </main>
  );
}
