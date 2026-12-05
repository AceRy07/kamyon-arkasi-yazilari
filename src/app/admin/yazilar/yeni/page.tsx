import Link from "next/link";
import { adminZorunlu } from "@/lib/auth";
import YaziFormu from "@/components/admin/YaziFormu";

export default async function YeniYazi() {
  const admin = await adminZorunlu();
  return (
    <div>
      <Link href="/admin/yazilar" className="font-semibold text-kirmizi">← Yazılar</Link>
      <h1 className="mt-3 font-display text-4xl font-bold uppercase">Yeni yazı</h1>
      <div className="kart-golge mt-6 rounded-lg border-2 border-asfalt bg-kagit p-5">
        <YaziFormu adminId={admin.id} yazi={{ baslik: "", kategori: "", konum: "", gonderen_ad: "Anonim", foto_path: null, durum: "yayinda" }} />
      </div>
    </div>
  );
}
