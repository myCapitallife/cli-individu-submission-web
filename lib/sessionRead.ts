// Only idempotent session reads. Never replay login, uploads or business actions.
export async function readSession(url: string | URL, options: RequestInit): Promise<Response> {
  const get = () => fetch(url, { ...options, method: "GET", cache: "no-store" });
  try {
    const response = await get();
    // The Next rewrite can return a plain 500 on a reset upstream socket.
    const proxyFailure = response.status === 500 &&
      !response.headers.get("content-type")?.includes("application/json");
    if (!proxyFailure && ![502, 503, 504].includes(response.status)) return response;
    await response.body?.cancel();
  } catch (error) {
    if (options.signal?.aborted || !(error instanceof TypeError)) throw error;
  }
  options.signal?.throwIfAborted();
  return get();
}
