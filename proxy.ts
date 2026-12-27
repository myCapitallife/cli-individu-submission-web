import { isApprover, portalHome } from "@/lib/approval";
import { readSession } from "@/lib/sessionRead";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const cookie = request.cookies.get(
    process.env.LARAVEL_SESSION_COOKIE ?? "cli-individu-submission-api-session",
  );
  const login = new URL("/login", request.url);
  if (!cookie) {
    if (request.cookies.has("portal_signed_in"))
      login.searchParams.set("session", "expired");
    return NextResponse.redirect(login);
  }

  const api = process.env.LARAVEL_URL ?? "http://localhost:8000";
  try {
    const response = await readSession(`${api}/api/me`, {
      headers: {
        Accept: "application/json",
        Cookie: `${cookie.name}=${encodeURIComponent(cookie.value)}`,
      },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
    });
    if (response.status === 401) {
      login.searchParams.set("session", "expired");
      return NextResponse.redirect(login);
    }
    const user = response.ok ? (await response.json()).user : null;
    if (user?.user_code) {
      const path = request.nextUrl.pathname;
      const approver = isApprover(user.level_code);
      if (path === "/approval" && !approver) {
        return NextResponse.redirect(new URL(portalHome(user.level_code), request.url));
      }
      if (approver && (path === "/dashboard" || path === "/deviasi" || path.startsWith("/deviasi/"))) {
        return NextResponse.redirect(new URL("/approval", request.url));
      }
      const msPortal = path === "/ms" || path.startsWith("/ms/");
      if (msPortal && user.level_code !== "MS") {
        return NextResponse.redirect(
          new URL(
            user.level_code === "PFA" ? "/pfa" : "/dashboard",
            request.url,
          ),
        );
      }
      if (
        user.level_code === "MS" &&
        !msPortal &&
        !["/profil", "/ubah-password"].includes(path)
      ) {
        return NextResponse.redirect(new URL("/ms", request.url));
      }
      if (
        (["/jatuh-tempo", "/surrender","/freelook"].includes(path) &&
          user.level_code !== "RM") ||
        (["/deviasi/deviasi-obligor", "/deviasi/deviasi-lain"].includes(path) &&
          !["RM", "BM", "BBC", "BBH", "DIRBCI", "DIRCLI1", "DIRCLI2"].includes(
            user.level_code,
          ))
      ) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
      const next = NextResponse.next();
      next.headers.set("Cache-Control", "private, no-store");
      return next;
    }
  } catch {
    // Do not expose protected pages when Laravel cannot verify the session.
  }
  return new NextResponse(
    "Layanan autentikasi tidak tersedia. Silakan muat ulang.",
    { status: 503 },
  );
}

export const config = {
  matcher: [
    "/((?!api/|_next/|login$|favicon\\.ico$|(?:file|globe|next|vercel|window)\\.svg$).+)",
  ],
};
