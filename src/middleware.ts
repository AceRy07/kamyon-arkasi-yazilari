import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

// Oturum çerezini yeniler, giriş gerektiren sayfaları korur.
export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  if (!URL_ || !KEY) return res;

  const sb = createServerClient(URL_, KEY, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll(liste, basliklar) {
        liste.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        liste.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        Object.entries(basliklar ?? {}).forEach(([k, v]) => res.headers.set(k, v));
      },
    },
  });

  const { data: { user } } = await sb.auth.getUser();
  const yol = req.nextUrl.pathname;
  if (!user && (yol.startsWith("/admin") || yol.startsWith("/hesap") || yol.startsWith("/sifre-yenile"))) {
    const giris = req.nextUrl.clone();
    giris.pathname = "/giris";
    giris.search = `?sonra=${encodeURIComponent(yol)}`;
    return NextResponse.redirect(giris);
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|yazilar/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
