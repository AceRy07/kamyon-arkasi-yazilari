import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { supabaseAyarli } from "./supabase/config";
import { supabaseSunucu } from "./supabase/server";

export type Profil = { id: string; email: string; kullanici_adi: string; rol: "user" | "admin"; engelli: boolean };

// İstek başına bir kez: oturumdaki kullanıcı ve profili
export const oturum = cache(async (): Promise<Profil | null> => {
  if (!supabaseAyarli) return null;
  const sb = await supabaseSunucu();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data } = await sb.from("profiles").select("kullanici_adi, rol, engelli").eq("id", user.id).single();
  if (!data) return null;
  return { id: user.id, email: user.email ?? "", ...data } as Profil;
});

export async function girisZorunlu(sonra: string) {
  const p = await oturum();
  if (!p) redirect(`/giris?sonra=${encodeURIComponent(sonra)}`);
  return p;
}

export async function adminZorunlu() {
  const p = await girisZorunlu("/admin");
  if (p.rol !== "admin" || p.engelli) redirect("/");
  return p;
}
