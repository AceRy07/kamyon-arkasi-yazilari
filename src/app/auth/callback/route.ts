import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseSunucu } from "@/lib/supabase/server";
import { supabaseAyarli } from "@/lib/supabase/config";

// E-posta doğrulama ve şifre sıfırlama bağlantılarının döndüğü adres.
// Hem PKCE (?code=) hem de token_hash (?token_hash=&type=) biçimini destekler.
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const sonraHam = url.searchParams.get("sonra") ?? "/hesap";
  const sonra = sonraHam.startsWith("/") && !sonraHam.startsWith("//") ? sonraHam : "/hesap";
  if (!supabaseAyarli) return NextResponse.redirect(new URL("/", url));

  const sb = await supabaseSunucu();
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  let hata = true;
  if (code) hata = Boolean((await sb.auth.exchangeCodeForSession(code)).error);
  else if (tokenHash && type) hata = Boolean((await sb.auth.verifyOtp({ token_hash: tokenHash, type })).error);

  const hedef = hata ? "/giris?hata=baglanti" : type === "recovery" ? "/sifre-yenile" : sonra;
  return NextResponse.redirect(new URL(hedef, url));
}
