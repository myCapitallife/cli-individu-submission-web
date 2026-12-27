"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { activeEvent, apiClient, expiredEvent } from "@/lib/apiClient";
import { usePathname } from "next/navigation";
import { replaceDocument } from "@/lib/loading";
import { LoadingFallback } from "@/components/GlobalLoading";

export type User = {
  user_id: number;
  user_code: string;
  full_name: string | null;
  email: string | null;
  level_code: string | null;
};

type Auth = {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);
const lifetime = 30 * 60 * 1000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const internal = pathname !== "/" && pathname !== "/login";

  useEffect(() => {
    if (!internal) return;
    const controller = new AbortController();
    const { signal } = controller;
    let timer: number;
    let deadline = 0;
    let leaving = false;

    function expire() {
      if (leaving || signal.aborted) return;
      leaving = true;
      document.cookie = "portal_signed_in=; Path=/; Max-Age=0; SameSite=Lax";
      replaceDocument("/login?session=expired");
      setUser(null);
    }

    function checkDeadline() {
      if (deadline && Date.now() >= deadline) expire();
    }

    function renew() {
      // This flag only selects the login notice when the HttpOnly cookie has expired.
      document.cookie = "portal_signed_in=1; Path=/; SameSite=Lax";
      deadline = Date.now() + lifetime;
      window.clearTimeout(timer);
      timer = window.setTimeout(checkDeadline, lifetime);
    }

    window.addEventListener(expiredEvent, expire);
    window.addEventListener(activeEvent, renew);
    document.addEventListener("visibilitychange", checkDeadline);
    window.addEventListener("pageshow", checkDeadline);

    apiClient<{ user: User }>("/api/me", { signal })
      .then(({ user }) => {
        if (!signal.aborted && !leaving) setUser(user);
      })
      .catch(() => {
        if (!signal.aborted && !leaving) replaceDocument("/login?session=unavailable");
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });

    return () => {
      controller.abort();
      window.clearTimeout(timer);
      window.removeEventListener(expiredEvent, expire);
      window.removeEventListener(activeEvent, renew);
      document.removeEventListener("visibilitychange", checkDeadline);
      window.removeEventListener("pageshow", checkDeadline);
    };
  }, [internal]);

  async function login(username: string, password: string) {
    const data = await apiClient<{ user: User }>("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!data.user?.user_code) throw new Error("Profil pengguna tidak tersedia.");
    setUser(data.user);
    setLoading(false);
    return data.user;
  }

  async function logout() {
    await apiClient<void>("/api/logout", { method: "POST" });
    document.cookie = "portal_signed_in=; Path=/; Max-Age=0; SameSite=Lax";
    replaceDocument("/login");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading: internal && loading, login, logout }}>
      {internal && !user ? <LoadingFallback /> : children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth memerlukan AuthProvider.");
  return auth;
}
