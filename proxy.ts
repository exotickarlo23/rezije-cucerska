import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, authToken } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const password = process.env.DASHBOARD_PASSWORD;
  // Bez postavljene lozinke dashboard je otvoren (lokalni razvoj).
  if (!password) return NextResponse.next();

  const cookie = request.cookies.get(AUTH_COOKIE)?.value;
  if (cookie && cookie === (await authToken(password))) return NextResponse.next();

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Nisi prijavljen" }, { status: 401 });
  }
  const url = request.nextUrl.clone();
  url.pathname = "/prijava";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!prijava|api/prijava|_next/static|_next/image|favicon.ico).*)"],
};
