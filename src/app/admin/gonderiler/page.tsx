import { adminZorunlu } from "@/lib/auth";
import { supabaseSunucu } from "@/lib/supabase/server";
import { tarihYaz } from "@/lib/posts";
import YaziFormu from "@/components/admin/YaziFormu";
import type { PostSatiri } from "@/lib/data/posts";

export default async function BekleyenGonderiler() {
  const admin = await adminZorunlu();
  const sb = await supabaseSunucu();
  // profiles ilişkisi birden fazla yoldan bağlı (gönderen, beğeni, favori); FK adıyla belirtiyoruz.
  const { data } = await sb.from("posts").select("*, profiles!posts_gonderen_id_fkey(kullanici_adi)").eq("durum", "beklemede").order("created_at", { ascending: true }).limit(50);
  const liste = (data ?? []) as (PostSatiri & { profiles: { kullanici_adi: string } | null })[];

  return (
    <div>
      <h1 className="font-display text-4xl font-bold uppercase">Bekleyen gönderiler</h1>
      <p className="mt-2 text-gri">Yazıyı fotoğraftakiyle karşılaştır, gerekirse düzelt. Plaka veya yüz görünüyorsa fotoğrafı bulanıklaştırılmış haliyle değiştir.</p>
      {liste.length ? (
        <ul className="mt-6 flex flex-col gap-6">
          {liste.map((p) => (
            <li key={p.id} className="kart-golge rounded-lg border-2 border-asfalt bg-kagit p-5">
              <p className="mb-4 text-sm text-gri">
                <strong className="text-asfalt">{p.profiles?.kullanici_adi ?? "silinmiş kullanıcı"}</strong> · {tarihYaz(p.created_at)}
              </p>
              <YaziFormu mod="onay" adminId={admin.id} yazi={{ id: p.id, baslik: p.baslik, kategori: p.kategori, konum: p.konum, gonderen_ad: p.gonderen_ad, foto_path: p.foto_path, durum: p.durum }} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-md bg-yol/30 p-5 text-lg">Bekleyen gönderi yok. 🎉</p>
      )}
    </div>
  );
}
