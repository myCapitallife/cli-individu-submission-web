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
  const login = url.pathname === "/api/login";
  const logout = url.pathname === "/api/logout";
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  const method = (options.method ?? "GET").toUpperCase();
  const write = !["GET", "HEAD", "OPTIONS"].includes(method);

  async function send() {
    if (write) {
      const csrf = await fetch("/api/csrf-token", {
        headers: { Accept: "application/json" }, cache: "no-store", signal: options.signal,
      });
      if (!csrf.ok) throw new ApiError(csrf.status, "Gagal mengambil token sesi.");
      headers.set("X-CSRF-TOKEN", (await csrf.json()).token);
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
  if (!logout) window.dispatchEvent(new Event(activeEvent));
  if (format === "blob") return await response.blob() as T;
  return status === 204 ? undefined as T : response.json();
}
