import "server-only";
import { kategoriMi, type Yazi } from "@/lib/posts";
import { fotoUrl, supabaseAyarli } from "@/lib/supabase/config";
import { supabaseSunucu } from "@/lib/supabase/server";
import { ORNEK_YAZILAR } from "./ornek";

const kucuk = (s: string) => s.toLocaleLowerCase("tr-TR");

export type PostSatiri = {
  id: string;
  slug: string | null;
  baslik: string;
  kategori: string;
  konum: string | null;
  gonderen_id: string | null;
  gonderen_ad: string;
  foto_path: string | null;
  durum: "beklemede" | "yayinda" | "reddedildi";
  red_nedeni: string | null;
  created_at: string;
  yayin_tarihi: string | null;
  begeni?: number;
  yorum?: number;
};

export function satirdanYazi(r: PostSatiri): Yazi {
  return {
    id: r.id,
    slug: r.slug ?? r.id,
    baslik: r.baslik,
    kategori: kategoriMi(r.kategori) ? r.kategori : "Diğer",
    konum: r.konum ?? undefined,
    gonderen: r.gonderen_ad,
    tarih: r.yayin_tarihi ?? r.created_at,
    begeni: r.begeni ?? 0,
    yorum: r.yorum ?? 0,
    foto: fotoUrl(r.foto_path),
  };
}

// PostgREST "or" filtresinde özel karakterleri temizle
const temizle = (s: string) => s.replace(/[%,()*\\"]/g, " ").trim();

export async function yazilariListele({ kategori, q }: { kategori?: string; q?: string } = {}): Promise<Yazi[]> {
  const aranan = q?.trim() ?? "";
  if (!supabaseAyarli) {
    return ORNEK_YAZILAR.filter(
      (y) => (!kategori || y.kategori === kategori) && (!aranan || kucuk(`${y.baslik} ${y.konum ?? ""}`).includes(kucuk(aranan))),
    );
  }
  const sb = await supabaseSunucu();
  let sorgu = sb.from("posts_with_counts").select("*").eq("durum", "yayinda").order("yayin_tarihi", { ascending: false }).limit(200);
  if (kategori) sorgu = sorgu.eq("kategori", kategori);
  const t = temizle(aranan);
  if (t) sorgu = sorgu.or(`baslik.ilike.*${t}*,konum.ilike.*${t}*`);
  const { data, error } = await sorgu;
  if (error) throw error;
  return (data as PostSatiri[]).map(satirdanYazi);
}

export async function yaziBul(slug: string): Promise<Yazi | null> {
  if (!supabaseAyarli) return ORNEK_YAZILAR.find((y) => y.slug === slug) ?? null;
  const sb = await supabaseSunucu();
  const { data } = await sb.from("posts_with_counts").select("*").eq("slug", slug).eq("durum", "yayinda").maybeSingle();
  return data ? satirdanYazi(data as PostSatiri) : null;
}

// Oturumdaki kullanıcının verilen yazılardan beğendikleri / favoriye ekledikleri
export async function kullaniciEtkilesimleri(userId: string | undefined, postIdler: string[]) {
  const bos = { begenilen: new Set<string>(), favori: new Set<string>() };
  if (!supabaseAyarli || !userId || !postIdler.length) return bos;
  const sb = await supabaseSunucu();
  const [l, f] = await Promise.all([
    sb.from("likes").select("post_id").eq("user_id", userId).in("post_id", postIdler),
    sb.from("favorites").select("post_id").eq("user_id", userId).in("post_id", postIdler),
  ]);
  return {
    begenilen: new Set((l.data ?? []).map((r) => r.post_id as string)),
    favori: new Set((f.data ?? []).map((r) => r.post_id as string)),
  };
}

export type Yorum = { id: string; metin: string; created_at: string; user_id: string; kullanici_adi: string };

export async function yorumlariGetir(postId: string): Promise<Yorum[]> {
  if (!supabaseAyarli) return [];
  const sb = await supabaseSunucu();
  const { data } = await sb
    .from("comments")
    .select("id, metin, created_at, user_id, profiles(kullanici_adi)")
    .eq("post_id", postId)
    .eq("durum", "yayinda")
    .order("created_at", { ascending: true })
    .limit(300);
  return (data ?? []).map((r) => {
    const p = r.profiles as unknown as { kullanici_adi: string } | null;
    return { id: r.id, metin: r.metin, created_at: r.created_at, user_id: r.user_id, kullanici_adi: p?.kullanici_adi ?? "kullanıcı" };
  });
}
