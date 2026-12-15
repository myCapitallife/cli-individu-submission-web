"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (username.trim() && password.trim()) {
      router.push("/dashboard");
    }
  }

  return (
    <main className="min-h-[100dvh] w-full bg-slate-100 flex items-center justify-center overflow-y-auto p-4">
      <div className="w-full max-w-sm">
        {/* Logo & Branding - Outside Card */}
        {/* Branding Header - Outside Login Card */}
<div className="mb-5 rounded-3xl bg-gradient-to-br from-blue-50 to-slate-50 border border-white px-5 py-5 shadow-sm">

  <div className="flex items-center gap-4">

    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-700 text-white text-xl font-extrabold tracking-tight shadow-md shadow-blue-200">
      <span>
        CL<span className="text-sky-300 italic">X</span>
      </span>
    </div>

    <div>
      <h1 className="text-xl font-extrabold tracking-tight text-slate-700">
        Login Portal
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Silakan masuk untuk melanjutkan
      </p>
    </div>

  </div>

  <div className="mt-4 h-1 w-12 rounded-full bg-blue-300/70" />

</div>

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

            <button
              type="submit"
              className="mt-3 flex h-12 w-full items-center justify-center rounded-xl bg-blue-700 text-sm font-semibold text-white transition duration-200 hover:bg-blue-800 active:scale-[0.98]"
            >
              Login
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
