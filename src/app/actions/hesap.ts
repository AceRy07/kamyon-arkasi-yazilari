"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { oturum } from "@/lib/auth";
import { siteUrl, supabaseAyarli } from "@/lib/supabase/config";
import { supabaseSunucu } from "@/lib/supabase/server";

export type FormDurumu = { hata?: string; mesaj?: string } | null;

const KAPALI = { hata: "Hesap sistemi henüz açılmadı. (Supabase ayarları eksik)" };
const ADI_RE = /^[a-zA-Z0-9_.çğıöşüÇĞİÖŞÜ]{3,24}$/;

// Yalnızca site içi yollara yönlendir
function guvenliYol(s: FormDataEntryValue | null) {
  const y = typeof s === "string" ? s : "";
  return y.startsWith("/") && !y.startsWith("//") ? y : "/";
}

function hataCevir(m: string) {
  if (/invalid login credentials/i.test(m)) return "E-posta ya da şifre hatalı.";
  if (/email not confirmed/i.test(m)) return "E-postanı henüz doğrulamadın. Gelen kutunu (ve spam klasörünü) kontrol et.";
  if (/already registered|already been registered/i.test(m)) return "Bu e-posta ile zaten bir hesap var.";
  if (/password should be at least|weak/i.test(m)) return "Şifre en az 8 karakter olmalı, harf ve rakam içermeli.";
  if (/rate limit|too many|security purposes/i.test(m)) return "Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.";
  if (/same password|different from the old/i.test(m)) return "Yeni şifre eskisinden farklı olmalı.";
  if (/sending|not authorized|smtp/i.test(m)) return "Doğrulama e-postası şu an gönderilemedi. Biraz sonra tekrar dene.";
  return "Bir şeyler ters gitti, tekrar dene.";
}

export async function kayitOl(_: FormDurumu, f: FormData): Promise<FormDurumu> {
  if (!supabaseAyarli) return KAPALI;
  if (f.get("web_sitesi")) return { mesaj: "Kayıt alındı." };
  const email = String(f.get("email") ?? "").trim().toLowerCase();
  const sifre = String(f.get("sifre") ?? "");
  const ad = String(f.get("kullanici_adi") ?? "").trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { hata: "Geçerli bir e-posta adresi gir." };
  if (!ADI_RE.test(ad)) return { hata: "Kullanıcı adı 3–24 karakter olmalı; harf, rakam, nokta ve alt çizgi kullanabilirsin." };
  if (sifre.length < 8 || !/[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(sifre) || !/\d/.test(sifre)) return { hata: "Şifre en az 8 karakter olmalı, harf ve rakam içermeli." };
  if (sifre !== String(f.get("sifre2") ?? "")) return { hata: "Şifreler eşleşmiyor." };
  if (!f.get("onay")) return { hata: "Devam etmek için gizlilik metnini onaylamalısın." };

  const sb = await supabaseSunucu();
  const { data: musait } = await sb.rpc("kullanici_adi_musait", { ad });
  if (musait === false) return { hata: "Bu kullanıcı adı alınmış, başka bir tane dene." };

  const { data, error } = await sb.auth.signUp({
    email,
    password: sifre,
    options: { data: { kullanici_adi: ad }, emailRedirectTo: `${siteUrl()}/auth/callback?sonra=/hesap` },
  });
  if (error) return { hata: hataCevir(error.message) };
  // E-posta doğrulaması kapalıysa oturum hemen açılır
  if (data.session) redirect("/hesap");
  return { mesaj: `Neredeyse bitti! ${email} adresine bir doğrulama bağlantısı gönderdik. Bağlantıya tıklayınca hesabın açılacak.` };
}

export async function girisYap(_: FormDurumu, f: FormData): Promise<FormDurumu> {
  if (!supabaseAyarli) return KAPALI;
  const sb = await supabaseSunucu();
  const { error } = await sb.auth.signInWithPassword({
    email: String(f.get("email") ?? "").trim().toLowerCase(),
    password: String(f.get("sifre") ?? ""),
  });
  if (error) return { hata: hataCevir(error.message) };
  revalidatePath("/", "layout");
  redirect(guvenliYol(f.get("sonra")));
}

export async function cikisYap() {
  if (supabaseAyarli) {
    const sb = await supabaseSunucu();
    await sb.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect("/");
}

export async function sifreSifirlamaIste(_: FormDurumu, f: FormData): Promise<FormDurumu> {
  if (!supabaseAyarli) return KAPALI;
  const email = String(f.get("email") ?? "").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { hata: "Geçerli bir e-posta adresi gir." };
  const sb = await supabaseSunucu();
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl()}/auth/callback?sonra=/sifre-yenile` });
  if (error && /rate limit|security purposes/i.test(error.message)) return { hata: hataCevir(error.message) };
  // Hesabın var olup olmadığını belli etme
  return { mesaj: "Bu e-postaya kayıtlı bir hesap varsa şifre yenileme bağlantısı gönderdik." };
}

export async function sifreYenile(_: FormDurumu, f: FormData): Promise<FormDurumu> {
  if (!supabaseAyarli) return KAPALI;
  if (!(await oturum())) return { hata: "Bağlantının süresi dolmuş. Yeniden şifre sıfırlama iste." };
  const sifre = String(f.get("sifre") ?? "");
  if (sifre.length < 8 || !/[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(sifre) || !/\d/.test(sifre)) return { hata: "Şifre en az 8 karakter olmalı, harf ve rakam içermeli." };
  if (sifre !== String(f.get("sifre2") ?? "")) return { hata: "Şifreler eşleşmiyor." };
  const sb = await supabaseSunucu();
  const { error } = await sb.auth.updateUser({ password: sifre });
  if (error) return { hata: hataCevir(error.message) };
  return { mesaj: "Şifren güncellendi." };
}
