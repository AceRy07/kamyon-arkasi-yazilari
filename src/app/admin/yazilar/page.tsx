import Link from "next/link";
import { supabaseSunucu } from "@/lib/supabase/server";
import { fotoUrl } from "@/lib/supabase/config";
import { tarihYaz } from "@/lib/posts";
import type { PostSatiri } from "@/lib/data/posts";

const ETIKET = { yayinda: "Yayında", beklemede: "Beklemede", reddedildi: "Reddedildi" } as const;

export default async function AdminYazilar({ searchParams }: { searchParams: Promise<{ q?: string; durum?: string }> }) {
  const { q, durum } = await searchParams;
  const sb = await supabaseSunucu();
  let sorgu = sb.from("posts_with_counts").select("*").order("created_at", { ascending: false }).limit(300);
  if (durum && durum in ETIKET) sorgu = sorgu.eq("durum", durum);
  const t = q?.replace(/[%,()*"]/g, " ").trim();
  if (t) sorgu = sorgu.ilike("baslik", `%${t}%`);
  const { data } = await sorgu;
  const liste = (data ?? []) as PostSatiri[];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-bold uppercase">Yazılar</h1>
        <Link href="/admin/yazilar/yeni" className="rounded-md border-2 border-asfalt bg-yol px-5 py-2.5 font-semibold text-asfalt no-underline">+ Yeni yazı</Link>
      </div>
      <form className="mt-5 flex flex-wrap gap-2">
        <label htmlFor="q" className="sr-only">Ara</label>
        <input id="q" name="q" defaultValue={q} placeholder="Yazıda ara" className="min-h-11 flex-1 rounded-md border-2 border-asfalt bg-white px-3" />
        <label htmlFor="durum" className="sr-only">Durum</label>
        <select id="durum" name="durum" defaultValue={durum ?? ""} className="min-h-11 rounded-md border-2 border-asfalt bg-white px-3">
          <option value="">Tüm durumlar</option>
          {Object.entries(ETIKET).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button className="min-h-11 cursor-pointer rounded-md bg-asfalt px-5 font-semibold text-krem">Filtrele</button>
      </form>
      <p className="mt-3 text-sm text-gri">{liste.length} yazı</p>
      <ul className="mt-3 flex flex-col gap-2">
        {liste.map((p) => {
          const foto = fotoUrl(p.foto_path);
          return (
            <li key={p.id}>
              <Link href={`/admin/yazilar/${p.id}`} className="flex items-center gap-4 rounded-md border-2 border-asfalt bg-kagit p-2.5 text-asfalt no-underline hover:bg-yol/30">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {foto ? <img src={foto} alt="" loading="lazy" className="h-14 w-20 shrink-0 rounded bg-asfalt object-contain" /> : <div className="foto-yok h-14 w-20 shrink-0 rounded" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.baslik}</p>
                  <p className="text-sm text-gri">{p.kategori} · {tarihYaz(p.created_at)} · ♥ {p.begeni ?? 0} · 💬 {p.yorum ?? 0}</p>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold uppercase ${p.durum === "yayinda" ? "bg-asfalt text-krem" : p.durum === "beklemede" ? "bg-yol" : "bg-kirmizi text-white"}`}>{ETIKET[p.durum]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
