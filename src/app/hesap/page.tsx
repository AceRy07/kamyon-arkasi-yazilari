import Link from "next/link";
import type { Metadata } from "next";
import PostCard from "@/components/PostCard";
import { girisZorunlu } from "@/lib/auth";
import { satirdanYazi, type PostSatiri } from "@/lib/data/posts";
import { fotoUrl } from "@/lib/supabase/config";
import { supabaseSunucu } from "@/lib/supabase/server";
import { tarihYaz } from "@/lib/posts";

export const metadata: Metadata = { title: "Hesabım — Kamyon Arkası Yazıları", robots: { index: false } };

const DURUM: Record<PostSatiri["durum"], [string, string]> = {
  beklemede: ["İncelemede", "bg-yol text-asfalt"],
  yayinda: ["Yayında", "bg-asfalt text-krem"],
  reddedildi: ["Yayımlanmadı", "bg-kirmizi text-white"],
};

export default async function Hesap() {
  const k = await girisZorunlu("/hesap");
  const sb = await supabaseSunucu();
  const [gonderiler, favoriler] = await Promise.all([
    sb.from("posts").select("*").eq("gonderen_id", k.id).order("created_at", { ascending: false }),
    sb.from("favorites").select("post_id").eq("user_id", k.id).order("created_at", { ascending: false }),
  ]);
  const benim = (gonderiler.data ?? []) as PostSatiri[];
  const favIdler = (favoriler.data ?? []).map((r) => r.post_id as string);
  const { data: favSatir } = favIdler.length
    ? await sb.from("posts_with_counts").select("*").in("id", favIdler).eq("durum", "yayinda")
    : { data: [] };
  const sira = new Map(favIdler.map((id, i) => [id, i]));
  const favori = ((favSatir ?? []) as PostSatiri[]).sort((a, b) => sira.get(a.id)! - sira.get(b.id)!).map(satirdanYazi);

  return (
    <main className="py-14">
      <div className="mx-auto max-w-[1200px] px-6">
        <h1 className="font-display text-[clamp(36px,6vw,56px)] font-bold uppercase leading-[1.05]">Merhaba, {k.kullanici_adi}</h1>
        <p className="mt-2 text-gri">{k.email}{k.rol === "admin" && <> · <Link href="/admin" className="font-semibold text-kirmizi">Admin paneli</Link></>}</p>
        <p className="mt-1"><Link href="/sifremi-unuttum" className="text-sm font-semibold text-kirmizi">Şifremi değiştir</Link></p>

        <section className="mt-12" aria-labelledby="gonderiler">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="gonderiler" className="font-display text-3xl font-bold uppercase">Gönderilerim</h2>
            <Link href="/yazi-gonder" className="rounded-md bg-yol px-5 py-3 font-semibold text-asfalt no-underline hover:brightness-95">Yeni yazı gönder</Link>
          </div>
          {benim.length ? (
            <ul className="mt-6 flex flex-col gap-3">
              {benim.map((p) => {
                const [etiket, renk] = DURUM[p.durum];
                const foto = fotoUrl(p.foto_path);
                return (
                  <li key={p.id} className="flex items-center gap-4 rounded-md border-2 border-asfalt bg-kagit p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {foto && <img src={foto} alt="" className="h-16 w-20 shrink-0 rounded bg-asfalt object-contain" />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">
                        {p.durum === "yayinda" && p.slug ? <Link href={`/yazi/${p.slug}`} className="text-asfalt">{p.baslik}</Link> : p.baslik}
                      </p>
                      <p className="text-sm text-gri">{tarihYaz(p.created_at)} · {p.kategori}</p>
                      {p.durum === "reddedildi" && p.red_nedeni && <p className="text-sm text-kirmizi">Neden: {p.red_nedeni}</p>}
                    </div>
                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold uppercase ${renk}`}>{etiket}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 text-gri">Henüz bir yazı göndermedin.</p>
          )}
        </section>

        <section id="favoriler" className="mt-14 scroll-mt-4" aria-labelledby="fav-baslik">
          <h2 id="fav-baslik" className="font-display text-3xl font-bold uppercase">Favorilerim</h2>
          {favori.length ? (
            <div className="mt-6 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {favori.map((y) => <PostCard key={y.id} yazi={y} favori />)}
            </div>
          ) : (
            <p className="mt-4 text-gri">Favorilere eklediğin yazılar burada görünür. Yazılardaki kitap ayracı simgesine dokun.</p>
          )}
        </section>
      </div>
    </main>
  );
}
