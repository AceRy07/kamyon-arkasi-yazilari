import Link from "next/link";
import { notFound } from "next/navigation";
import { adminZorunlu } from "@/lib/auth";
import { supabaseSunucu } from "@/lib/supabase/server";
import YaziFormu from "@/components/admin/YaziFormu";
import { YaziSilButonu } from "@/components/admin/Butonlar";
import type { PostSatiri } from "@/lib/data/posts";

export default async function YaziDuzenle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await adminZorunlu();
  const sb = await supabaseSunucu();
  const { data } = await sb.from("posts").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const p = data as PostSatiri;
  return (
    <div>
      <Link href="/admin/yazilar" className="font-semibold text-kirmizi">← Yazılar</Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-bold uppercase">Yazıyı düzenle</h1>
        <div className="flex items-center gap-3">
          {p.durum === "yayinda" && p.slug && <Link href={`/yazi/${p.slug}`} target="_blank" className="font-semibold text-asfalt">Sitede gör ↗</Link>}
          <YaziSilButonu id={p.id} />
        </div>
      </div>
      <div className="kart-golge mt-6 rounded-lg border-2 border-asfalt bg-kagit p-5">
        <YaziFormu adminId={admin.id} yazi={{ id: p.id, slug: p.slug, baslik: p.baslik, kategori: p.kategori, konum: p.konum, gonderen_ad: p.gonderen_ad, foto_path: p.foto_path, durum: p.durum }} />
      </div>
    </div>
  );
}
