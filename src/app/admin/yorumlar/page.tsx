import Link from "next/link";
import { supabaseSunucu } from "@/lib/supabase/server";
import { YorumButonlari } from "@/components/admin/Butonlar";

type Satir = { id: string; metin: string; durum: "yayinda" | "gizli"; created_at: string; profiles: { kullanici_adi: string } | null; posts: { slug: string | null; baslik: string } | null };

export default async function AdminYorumlar({ searchParams }: { searchParams: Promise<{ durum?: string }> }) {
  const { durum } = await searchParams;
  const sb = await supabaseSunucu();
  let q = sb.from("comments").select("id, metin, durum, created_at, profiles(kullanici_adi), posts(slug, baslik)").order("created_at", { ascending: false }).limit(200);
  if (durum === "gizli" || durum === "yayinda") q = q.eq("durum", durum);
  const { data } = await q;
  const liste = (data ?? []) as unknown as Satir[];
  const zaman = (iso: string) => new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

  return (
    <div>
      <h1 className="font-display text-4xl font-bold uppercase">Yorumlar</h1>
      <nav className="mt-4 flex gap-2" aria-label="Yorum filtresi">
        {[["", "Hepsi"], ["yayinda", "Görünür"], ["gizli", "Gizli"]].map(([k, ad]) => (
          <Link key={k} href={k ? `/admin/yorumlar?durum=${k}` : "/admin/yorumlar"} aria-current={(durum ?? "") === k ? "page" : undefined} className={`rounded-full border-2 border-asfalt px-4 py-1.5 text-sm font-semibold no-underline ${(durum ?? "") === k ? "bg-asfalt text-krem" : "text-asfalt"}`}>{ad}</Link>
        ))}
      </nav>
      <ul className="mt-5 flex flex-col gap-3">
        {liste.map((y) => (
          <li key={y.id} className={`rounded-md border-2 border-asfalt bg-kagit p-4 ${y.durum === "gizli" ? "opacity-60" : ""}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <p className="text-sm text-gri">
                <strong className="text-asfalt">{y.profiles?.kullanici_adi ?? "?"}</strong> · {zaman(y.created_at)} ·{" "}
                {y.posts?.slug ? <Link href={`/yazi/${y.posts.slug}#yorumlar`} className="text-gri">{y.posts.baslik}</Link> : y.posts?.baslik}
                {y.durum === "gizli" && <span className="ml-2 rounded-full bg-asfalt px-2 py-0.5 text-xs text-krem">Gizli</span>}
              </p>
              <YorumButonlari id={y.id} durum={y.durum} />
            </div>
            <p className="mt-2 whitespace-pre-line break-words">{y.metin}</p>
          </li>
        ))}
        {!liste.length && <p className="text-gri">Yorum yok.</p>}
      </ul>
    </div>
  );
}
