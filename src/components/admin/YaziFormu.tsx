"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KATEGORILER, type Durum } from "@/lib/posts";
import { fotoUrl } from "@/lib/supabase/config";
import { fotoYukle } from "@/lib/resim";
import { gonderiOnayla, gonderiReddet, yaziKaydet } from "@/app/actions/admin";
import { BuyutulebilirFoto } from "@/components/FotoBuyut";

const input = "min-h-11 w-full rounded-md border-2 border-asfalt bg-white px-3 text-[16px] text-asfalt";
const etiket = "text-sm font-semibold";

export type FormYazi = {
  id?: string;
  slug?: string | null;
  baslik: string;
  kategori: string;
  konum: string | null;
  gonderen_ad: string;
  foto_path: string | null;
  durum: Durum;
};

// mod "duzenle": tam form + kaydet; mod "onay": bekleyen gönderi için onayla / reddet
export default function YaziFormu({ yazi, adminId, mod = "duzenle" }: { yazi: FormYazi; adminId: string; mod?: "duzenle" | "onay" }) {
  const router = useRouter();
  const [v, setV] = useState({ ...yazi, konum: yazi.konum ?? "", slug: yazi.slug ?? "" });
  const [hata, setHata] = useState("");
  const [mesaj, setMesaj] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [bekliyor, basla] = useTransition();
  const [redAcik, setRedAcik] = useState(false);
  const [neden, setNeden] = useState("");
  const dosyaRef = useRef<HTMLInputElement>(null);
  const foto = fotoUrl(v.foto_path);

  const set = <K extends keyof typeof v>(k: K, d: (typeof v)[K]) => setV((o) => ({ ...o, [k]: d }));

  async function fotoDegistir(f?: File) {
    if (!f) return;
    setHata("");
    setYukleniyor(true);
    const r = await fotoYukle(f, adminId);
    setYukleniyor(false);
    if (r.yol) set("foto_path", r.yol);
    else setHata(r.hata ?? "Yüklenemedi");
  }

  function kaydet(e?: React.FormEvent) {
    e?.preventDefault();
    setHata("");
    setMesaj("");
    basla(async () => {
      const girdi = { baslik: v.baslik, kategori: v.kategori, konum: v.konum, gonderen_ad: v.gonderen_ad, foto_path: v.foto_path, slug: v.slug };
      if (mod === "onay") {
        const r = await gonderiOnayla(v.id!, girdi);
        if (!r.ok) setHata(r.hata ?? "Onaylanamadı");
        else router.refresh();
        return;
      }
      const r = await yaziKaydet({ ...girdi, id: v.id, durum: v.durum });
      if (!r.ok) return setHata(r.hata ?? "Kaydedilemedi");
      setMesaj("Kaydedildi.");
      if (!v.id && r.id) router.push(`/admin/yazilar/${r.id}`);
      else router.refresh();
    });
  }

  function reddet() {
    basla(async () => {
      const r = await gonderiReddet(v.id!, neden);
      if (!r.ok) setHata(r.hata ?? "Reddedilemedi");
      else router.refresh();
    });
  }

  return (
    <form onSubmit={kaydet} className="flex flex-col gap-5 lg:flex-row">
      <div className="flex w-full flex-col gap-2 lg:w-[45%]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-md border-2 border-asfalt bg-asfalt">
          {foto ? <BuyutulebilirFoto src={foto} alt={v.baslik || "Fotoğraf"} /> : <div className="foto-yok h-full w-full" />}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => dosyaRef.current?.click()} disabled={yukleniyor} className="min-h-10 cursor-pointer rounded-md border-2 border-asfalt bg-kagit px-4 text-sm font-semibold hover:bg-yol/40">
            {yukleniyor ? "Yükleniyor…" : foto ? "Fotoğrafı değiştir" : "Fotoğraf yükle"}
          </button>
          <span className="text-xs text-gri">Plaka ve yüzlerin gizlendiğinden emin ol.</span>
          <input ref={dosyaRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => fotoDegistir(e.target.files?.[0])} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className={etiket} htmlFor={`baslik-${v.id ?? "yeni"}`}>Yazı (fotoğraftakiyle birebir)</label>
          <textarea id={`baslik-${v.id ?? "yeni"}`} value={v.baslik} onChange={(e) => set("baslik", e.target.value)} required minLength={3} maxLength={140} rows={2} className={`${input} py-2`} />
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="flex min-w-[160px] flex-1 flex-col gap-1.5">
            <label className={etiket} htmlFor={`kat-${v.id ?? "yeni"}`}>Kategori</label>
            <select id={`kat-${v.id ?? "yeni"}`} value={v.kategori} onChange={(e) => set("kategori", e.target.value)} required className={input}>
              <option value="" disabled>Seç</option>
              {KATEGORILER.map((k) => <option key={k}>{k}</option>)}
            </select>
          </div>
          <div className="flex min-w-[160px] flex-1 flex-col gap-1.5">
            <label className={etiket} htmlFor={`gon-${v.id ?? "yeni"}`}>Gönderen adı</label>
            <input id={`gon-${v.id ?? "yeni"}`} value={v.gonderen_ad} onChange={(e) => set("gonderen_ad", e.target.value)} maxLength={40} className={input} />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className={etiket} htmlFor={`konum-${v.id ?? "yeni"}`}>Görüldüğü yer</label>
          <input id={`konum-${v.id ?? "yeni"}`} value={v.konum} onChange={(e) => set("konum", e.target.value)} maxLength={80} className={input} />
        </div>
        {mod === "duzenle" && (
          <div className="flex flex-wrap gap-4">
            <div className="flex min-w-[160px] flex-1 flex-col gap-1.5">
              <label className={etiket} htmlFor={`durum-${v.id ?? "yeni"}`}>Durum</label>
              <select id={`durum-${v.id ?? "yeni"}`} value={v.durum} onChange={(e) => set("durum", e.target.value as Durum)} className={input}>
                <option value="yayinda">Yayında</option>
                <option value="beklemede">Beklemede</option>
                <option value="reddedildi">Reddedildi</option>
              </select>
            </div>
            <div className="flex min-w-[160px] flex-[2] flex-col gap-1.5">
              <label className={etiket} htmlFor={`slug-${v.id ?? "yeni"}`}>Adres (boşsa otomatik)</label>
              <input id={`slug-${v.id ?? "yeni"}`} value={v.slug} onChange={(e) => set("slug", e.target.value)} placeholder="yazi-adresi" className={input} />
            </div>
          </div>
        )}

        {hata && <p role="alert" className="rounded-md border-2 border-kirmizi bg-kirmizi/10 p-2.5 text-kirmizi">{hata}</p>}
        {mesaj && <p role="status" className="rounded-md bg-yol/40 p-2.5">{mesaj}</p>}

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={bekliyor || yukleniyor} className="min-h-11 cursor-pointer rounded-md border-2 border-asfalt bg-yol px-6 font-semibold disabled:opacity-60">
            {mod === "onay" ? "Onayla ve yayınla" : bekliyor ? "Kaydediliyor…" : "Kaydet"}
          </button>
          {mod === "onay" && !redAcik && (
            <button type="button" onClick={() => setRedAcik(true)} className="min-h-11 cursor-pointer rounded-md border-2 border-kirmizi px-5 font-semibold text-kirmizi hover:bg-kirmizi/10">Reddet</button>
          )}
        </div>
        {mod === "onay" && redAcik && (
          <div className="flex flex-wrap items-center gap-2 rounded-md border-2 border-kirmizi p-3">
            <label htmlFor={`neden-${v.id}`} className="sr-only">Red nedeni</label>
            <input id={`neden-${v.id}`} value={neden} onChange={(e) => setNeden(e.target.value)} maxLength={200} placeholder="Neden (kullanıcıya gösterilir, isteğe bağlı)" className={`${input} flex-1`} />
            <button type="button" onClick={reddet} disabled={bekliyor} className="min-h-11 cursor-pointer rounded-md bg-kirmizi px-5 font-semibold text-white">Reddet</button>
            <button type="button" onClick={() => setRedAcik(false)} className="min-h-11 cursor-pointer px-3 text-gri">Vazgeç</button>
          </div>
        )}
      </div>
    </form>
  );
}
