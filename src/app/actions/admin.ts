"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { oturum } from "@/lib/auth";
import { kategoriMi, slugify, type Durum } from "@/lib/posts";
import { FOTO_BUCKET, supabaseAyarli } from "@/lib/supabase/config";
import { supabaseSunucu } from "@/lib/supabase/server";

type Sb = Awaited<ReturnType<typeof supabaseSunucu>>;
export type AdminSonuc = { ok: boolean; hata?: string };

async function admin() {
  if (!supabaseAyarli) throw new Error("Supabase yapılandırılmadı");
  const p = await oturum();
  if (!p || p.rol !== "admin" || p.engelli) throw new Error("Yetkisiz");
  return { p, sb: await supabaseSunucu() };
}

function yenile(slug?: string | null) {
  revalidatePath("/");
  revalidatePath("/admin", "layout");
  if (slug) revalidatePath(`/yazi/${slug}`);
}

async function benzersizSlug(sb: Sb, baslik: string, haricId?: string) {
  const temel = slugify(baslik);
  for (let i = 0; i < 50; i++) {
    const aday = i ? `${temel}-${i + 1}` : temel;
    let q = sb.from("posts").select("id").eq("slug", aday);
    if (haricId) q = q.neq("id", haricId);
    const { data } = await q.maybeSingle();
    if (!data) return aday;
  }
  return `${temel}-${crypto.randomUUID().slice(0, 6)}`;
}

export type YaziGirdisi = {
  id?: string;
  baslik: string;
  kategori: string;
  konum: string;
  gonderen_ad: string;
  foto_path: string | null;
  durum: Durum;
  slug?: string;
};

function dogrula(g: YaziGirdisi): string | null {
  const b = g.baslik.trim();
  if (b.length < 3 || b.length > 140) return "Yazı 3–140 karakter olmalı.";
  if (!kategoriMi(g.kategori)) return "Kategori seç.";
  if (!["beklemede", "yayinda", "reddedildi"].includes(g.durum)) return "Geçersiz durum.";
  return null;
}

// Ekle ya da düzenle
export async function yaziKaydet(g: YaziGirdisi): Promise<AdminSonuc & { id?: string }> {
  const { p, sb } = await admin();
  const hata = dogrula(g);
  if (hata) return { ok: false, hata };

  const onceki = g.id ? (await sb.from("posts").select("slug, foto_path, yayin_tarihi").eq("id", g.id).single()).data : null;
  let slug = g.slug?.trim() ? slugify(g.slug) : onceki?.slug ?? null;
  if (slug && g.slug?.trim() && slug !== onceki?.slug) slug = await benzersizSlug(sb, slug, g.id);
  if (!slug && g.durum === "yayinda") slug = await benzersizSlug(sb, g.baslik, g.id);

  const satir = {
    baslik: g.baslik.trim(),
    kategori: g.kategori,
    konum: g.konum.trim().slice(0, 80) || null,
    gonderen_ad: g.gonderen_ad.trim().slice(0, 40) || "Anonim",
    foto_path: g.foto_path,
    durum: g.durum,
    slug,
    yayin_tarihi: g.durum === "yayinda" ? onceki?.yayin_tarihi ?? new Date().toISOString() : onceki?.yayin_tarihi ?? null,
    ...(g.durum !== "reddedildi" ? { red_nedeni: null } : {}),
  };

  const sonuc = g.id
    ? await sb.from("posts").update(satir).eq("id", g.id).select("id").single()
    : await sb.from("posts").insert({ ...satir, gonderen_id: p.id }).select("id").single();
  if (sonuc.error) return { ok: false, hata: sonuc.error.message };

  // Fotoğraf değiştiyse eskisini depodan sil
  if (onceki?.foto_path && onceki.foto_path !== g.foto_path) await fotoSil(sb, onceki.foto_path);

  yenile(slug);
  if (onceki?.slug && onceki.slug !== slug) revalidatePath(`/yazi/${onceki.slug}`);
  return { ok: true, id: sonuc.data.id };
}

async function fotoSil(sb: Sb, yol: string) {
  if (yol.startsWith("/") || /^https?:/.test(yol)) return; // public/ ya da harici dosya
  await sb.storage.from(FOTO_BUCKET).remove([yol]);
}

export async function gonderiOnayla(id: string, g: Omit<YaziGirdisi, "durum" | "id">): Promise<AdminSonuc> {
  const r = await yaziKaydet({ ...g, id, durum: "yayinda" });
  return r;
}

export async function gonderiReddet(id: string, neden: string): Promise<AdminSonuc> {
  const { sb } = await admin();
  const { error } = await sb.from("posts").update({ durum: "reddedildi", red_nedeni: neden.trim().slice(0, 200) || null }).eq("id", id);
  if (error) return { ok: false, hata: error.message };
  yenile();
  return { ok: true };
}

export async function yaziSil(id: string): Promise<void> {
  const { sb } = await admin();
  const { data } = await sb.from("posts").select("slug, foto_path").eq("id", id).single();
  await sb.from("posts").delete().eq("id", id);
  if (data?.foto_path) await fotoSil(sb, data.foto_path);
  yenile(data?.slug);
  redirect("/admin/yazilar");
}

export async function kullaniciGuncelle(id: string, degisiklik: { engelli?: boolean; rol?: "user" | "admin" }): Promise<AdminSonuc> {
  const { p, sb } = await admin();
  if (id === p.id) return { ok: false, hata: "Kendi yetkini ya da durumunu değiştiremezsin." };
  const { error } = await sb.from("profiles").update(degisiklik).eq("id", id);
  if (error) return { ok: false, hata: error.message };
  revalidatePath("/admin/kullanicilar");
  return { ok: true };
}

export async function yorumDurumu(id: string, durum: "yayinda" | "gizli"): Promise<AdminSonuc> {
  const { sb } = await admin();
  const { data, error } = await sb.from("comments").update({ durum }).eq("id", id).select("posts(slug)").single();
  if (error) return { ok: false, hata: error.message };
  const slug = (data?.posts as unknown as { slug: string | null } | null)?.slug;
  revalidatePath("/admin/yorumlar");
  if (slug) revalidatePath(`/yazi/${slug}`);
  return { ok: true };
}

export async function yorumSilAdmin(id: string): Promise<AdminSonuc> {
  const { sb } = await admin();
  const { error } = await sb.from("comments").delete().eq("id", id);
  if (error) return { ok: false, hata: error.message };
  revalidatePath("/admin/yorumlar");
  revalidatePath("/", "layout");
  return { ok: true };
}
