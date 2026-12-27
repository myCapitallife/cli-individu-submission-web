import { beginLoading } from "@/lib/loading";
import { readSession } from "@/lib/sessionRead";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const expiredEvent = "auth:expired";
export const activeEvent = "auth:active";

export async function apiClient<T>(path: string, options: RequestInit = {}, format: "json" | "blob" = "json"): Promise<T> {
  const url = new URL(path, window.location.origin);
  if (url.origin !== window.location.origin || !url.pathname.startsWith("/api/")) {
    throw new Error("Alamat API tidak valid.");
  }
  const background = url.pathname === "/api/approvals/counts" || url.pathname === "/api/me";
  const finish = background ? undefined : beginLoading();
  const controller = new AbortController();
  const cancel = () => controller.abort(options.signal?.reason);
  if (options.signal?.aborted) cancel();
  else options.signal?.addEventListener("abort", cancel, { once: true });
  let timedOut = false;
  const limit = format === "blob" || options.body instanceof FormData ? 180000 : 60000;
  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, limit);
  try {
    return await perform<T>(url, { ...options, signal: controller.signal }, format);
  } catch (error) {
    if (timedOut) throw new ApiError(408, "Waktu tunggu habis. Periksa hasil transaksi sebelum mencoba lagi.");
    throw error;
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener("abort", cancel);
    finish?.();
  }
}

async function perform<T>(url: URL, options: RequestInit, format: "json" | "blob"): Promise<T> {
  const login = url.pathname === "/api/login";
  const logout = url.pathname === "/api/logout";
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  const method = (options.method ?? "GET").toUpperCase();
  const write = !["GET", "HEAD", "OPTIONS"].includes(method);

  async function send() {
    if (write) {
      const csrf = await readSession("/api/csrf-token", {
        headers: { Accept: "application/json" }, cache: "no-store", signal: options.signal,
      });
      if (!csrf.ok) throw new ApiError(csrf.status, "Tidak dapat membuka sesi. Periksa koneksi ke server dan coba lagi.");
      headers.set("X-CSRF-TOKEN", (await csrf.json()).token);
    }
    if (!write && method === "GET" && url.pathname === "/api/me") {
      return readSession(url, { ...options, headers, credentials: "same-origin" });
    }
    return fetch(url, { ...options, headers, cache: "no-store", credentials: "same-origin" });
  }

  let response = await send();
  if (write && response.status === 419) response = await send();
  const { status } = response;
  if (logout && status === 401) return undefined as T;
  if (!response.ok) {
    if (!login && (status === 401 || status === 419)) {
      window.dispatchEvent(new Event(expiredEvent));
    }
    const messages: Record<number, string> = {
      413: "Ukuran unggahan melebihi batas server.",
      409: "Data telah berubah. Silakan coba lagi.",
      401: login ? "Username atau password salah." : "Sesi Anda telah berakhir.",
      403: "Anda tidak memiliki akses.",
      419: "Token sesi tidak valid. Silakan coba lagi.",
      422: login ? "Periksa kembali username dan password." : "Periksa kembali data yang diisi.",
      429: "Terlalu banyak percobaan. Coba lagi dalam satu menit.",
    };
    if (status === 409) {
      const body = await response.json().catch(() => null);
      if (body?.code === "PROOF_CHANGED") throw new ApiError(status, body.message);
    }
    if (status === 422 && !login) {
      const body = await response.json().catch(() => null);
      const first = Object.values(body?.errors ?? {}).flat()[0];
      if (typeof first === "string") throw new ApiError(status, first);
    }
    throw new ApiError(status, messages[status] ?? "Layanan sedang tidak tersedia.");
  }
  if (!logout && url.pathname !== "/api/approvals/counts") window.dispatchEvent(new Event(activeEvent));
  if (format === "blob") return await response.blob() as T;
  return status === 204 ? undefined as T : response.json();
}
