"use server";

import { revalidatePath } from "next/cache";
import { oturum } from "@/lib/auth";
import { kategoriMi } from "@/lib/posts";
import { supabaseAyarli } from "@/lib/supabase/config";
import { supabaseSunucu } from "@/lib/supabase/server";

export type GonderiGirdisi = { fotoPath: string; metin: string; kategori: string; konum: string; gonderen: string };

export async function gonderiOlustur(g: GonderiGirdisi): Promise<{ ok: boolean; hata?: string }> {
  if (!supabaseAyarli) return { ok: false, hata: "Gönderi sistemi henüz açılmadı." };
  const p = await oturum();
  if (!p) return { ok: false, hata: "Gönderi yapmak için giriş yapmalısın." };
  if (p.engelli) return { ok: false, hata: "Hesabın kısıtlanmış." };

  const metin = g.metin.trim();
  if (metin.length < 3 || metin.length > 140) return { ok: false, hata: "Yazı 3–140 karakter olmalı." };
  if (!kategoriMi(g.kategori)) return { ok: false, hata: "Geçerli bir kategori seç." };
  if (!g.fotoPath.startsWith(`${p.id}/`)) return { ok: false, hata: "Fotoğraf yüklenemedi, tekrar dene." };

  const sb = await supabaseSunucu();
  const { error } = await sb.from("posts").insert({
    baslik: metin,
    kategori: g.kategori,
    konum: g.konum.trim().slice(0, 80) || null,
    gonderen_id: p.id,
    gonderen_ad: g.gonderen.trim().slice(0, 40) || p.kullanici_adi,
    foto_path: g.fotoPath,
  });
  if (error) return { ok: false, hata: error.message.includes("sınır") ? error.message : "Gönderi kaydedilemedi." };
  revalidatePath("/hesap");
  revalidatePath("/admin");
  return { ok: true };
}
