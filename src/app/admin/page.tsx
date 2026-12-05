import Link from "next/link";
import { supabaseSunucu } from "@/lib/supabase/server";

export default async function AdminAnasayfa() {
  const sb = await supabaseSunucu();
  const hafta = new Date(Date.now() - 7 * 864e5).toISOString();
  const say = async (tablo: string, f?: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    let q = sb.from(tablo).select("*", { count: "exact", head: true });
    if (f) q = f(q);
    return (await q).count ?? 0;
  };
  const [yayinda, bekleyen, kullanici, begeni, yorum, yeniKullanici, yeniGonderi] = await Promise.all([
    say("posts", (q) => q.eq("durum", "yayinda")),
    say("posts", (q) => q.eq("durum", "beklemede")),
    say("profiles"),
    say("likes"),
    say("comments"),
    say("profiles", (q) => q.gte("created_at", hafta)),
    say("posts", (q) => q.gte("created_at", hafta)),
  ]);
  const { data: enBegenilen } = await sb.from("posts_with_counts").select("slug, baslik, begeni, yorum").eq("durum", "yayinda").order("begeni", { ascending: false }).limit(5);

  const kartlar: [string, number, string?][] = [
    ["Yayındaki yazı", yayinda, "/admin/yazilar"],
    ["Bekleyen gönderi", bekleyen, "/admin/gonderiler"],
    ["Kullanıcı", kullanici, "/admin/kullanicilar"],
    ["Beğeni", begeni],
    ["Yorum", yorum, "/admin/yorumlar"],
    ["Son 7 gün yeni üye", yeniKullanici],
    ["Son 7 gün gönderi", yeniGonderi],
  ];

  return (
    <div>
      <h1 className="font-display text-4xl font-bold uppercase">Genel bakış</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kartlar.map(([ad, sayi, href]) => {
          const ic = (
            <>
              <p className="text-sm text-gri">{ad}</p>
              <p className="font-display text-4xl font-bold tabular-nums">{sayi.toLocaleString("tr-TR")}</p>
            </>
          );
          return href ? (
            <Link key={ad} href={href} className="kart-golge rounded-lg border-2 border-asfalt bg-kagit p-4 text-asfalt no-underline hover:bg-yol/30">{ic}</Link>
          ) : (
            <div key={ad} className="kart-golge rounded-lg border-2 border-asfalt bg-kagit p-4">{ic}</div>
          );
        })}
      </div>
      <h2 className="mt-10 font-display text-2xl font-bold uppercase">En beğenilenler</h2>
      <ol className="mt-3 flex flex-col gap-2">
        {(enBegenilen ?? []).map((y) => (
          <li key={y.slug} className="flex justify-between gap-4 rounded-md border border-[#d9d2c2] bg-kagit px-4 py-2.5">
            <Link href={`/yazi/${y.slug}`} className="truncate text-asfalt">{y.baslik}</Link>
            <span className="shrink-0 text-sm tabular-nums text-gri">♥ {y.begeni} · 💬 {y.yorum}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
