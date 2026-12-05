"use server";

import { revalidatePath } from "next/cache";
import { oturum, type Profil } from "@/lib/auth";
import { supabaseAyarli } from "@/lib/supabase/config";
import { supabaseSunucu } from "@/lib/supabase/server";

export type Sonuc = { ok: boolean; hata?: string; girisGerekli?: boolean };

const KAPALI: Sonuc = { ok: false, hata: "Hesap sistemi henüz açılmadı." };

type Hazir = { p: Profil; sb: Awaited<ReturnType<typeof supabaseSunucu>> };

async function hazirlik(): Promise<Hazir | Sonuc> {
  if (!supabaseAyarli) return KAPALI;
  const p = await oturum();
  if (!p) return { ok: false, girisGerekli: true };
  if (p.engelli) return { ok: false, hata: "Hesabın kısıtlanmış." };
  return { p, sb: await supabaseSunucu() };
}

export async function begeniDegistir(postId: string, begen: boolean): Promise<Sonuc> {
  const h = await hazirlik();
  if (!("sb" in h)) return h;
  const { error } = begen
    ? await h.sb.from("likes").upsert({ user_id: h.p.id, post_id: postId }, { ignoreDuplicates: true })
    : await h.sb.from("likes").delete().eq("user_id", h.p.id).eq("post_id", postId);
  if (error) return { ok: false, hata: "Beğeni kaydedilemedi." };
  return { ok: true };
}

export async function favoriDegistir(postId: string, ekle: boolean): Promise<Sonuc> {
  const h = await hazirlik();
  if (!("sb" in h)) return h;
  const { error } = ekle
    ? await h.sb.from("favorites").upsert({ user_id: h.p.id, post_id: postId }, { ignoreDuplicates: true })
    : await h.sb.from("favorites").delete().eq("user_id", h.p.id).eq("post_id", postId);
  if (error) return { ok: false, hata: "Favori kaydedilemedi." };
  revalidatePath("/hesap");
  return { ok: true };
}

export async function yorumEkle(postId: string, slug: string, metin: string): Promise<Sonuc> {
  const t = metin.trim();
  if (t.length < 2 || t.length > 500) return { ok: false, hata: "Yorum 2–500 karakter olmalı." };
  const h = await hazirlik();
  if (!("sb" in h)) return h;
  const { error } = await h.sb.from("comments").insert({ post_id: postId, user_id: h.p.id, metin: t });
  if (error) return { ok: false, hata: error.message.includes("hızlı") ? error.message : "Yorum gönderilemedi." };
  revalidatePath(`/yazi/${slug}`);
  return { ok: true };
}

export async function yorumSil(yorumId: string, slug: string): Promise<Sonuc> {
  const h = await hazirlik();
  if (!("sb" in h)) return h;
  const { error } = await h.sb.from("comments").delete().eq("id", yorumId);
  if (error) return { ok: false, hata: "Yorum silinemedi." };
  revalidatePath(`/yazi/${slug}`);
  return { ok: true };
}
