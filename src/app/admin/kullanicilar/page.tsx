import { adminZorunlu } from "@/lib/auth";
import { supabaseSunucu } from "@/lib/supabase/server";
import { tarihYaz } from "@/lib/posts";
import { KullaniciButonlari } from "@/components/admin/Butonlar";

type Satir = { id: string; email: string; kullanici_adi: string; rol: "user" | "admin"; engelli: boolean; created_at: string; email_onayli: boolean; gonderi: number; yorum: number };

export default async function Kullanicilar({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const ben = await adminZorunlu();
  const sb = await supabaseSunucu();
  const { data, error } = await sb.rpc("admin_kullanici_listesi");
  const ara = q?.trim().toLocaleLowerCase("tr-TR") ?? "";
  const liste = ((data ?? []) as Satir[]).filter((k) => !ara || `${k.email} ${k.kullanici_adi}`.toLocaleLowerCase("tr-TR").includes(ara));

  return (
    <div>
      <h1 className="font-display text-4xl font-bold uppercase">Kullanıcılar</h1>
      <form className="mt-5 flex gap-2">
        <label htmlFor="q" className="sr-only">Ara</label>
        <input id="q" name="q" defaultValue={q} placeholder="E-posta ya da kullanıcı adı" className="min-h-11 flex-1 rounded-md border-2 border-asfalt bg-white px-3" />
        <button className="min-h-11 cursor-pointer rounded-md bg-asfalt px-5 font-semibold text-krem">Ara</button>
      </form>
      {error && <p className="mt-4 text-kirmizi">Liste alınamadı: {error.message}</p>}
      <p className="mt-3 text-sm text-gri">{liste.length} kullanıcı</p>
      <div className="mt-3 overflow-x-auto rounded-md border-2 border-asfalt bg-kagit">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-asfalt text-krem">
            <tr>
              <th className="p-3">Kullanıcı</th>
              <th className="p-3">Kayıt</th>
              <th className="p-3">Gönderi / Yorum</th>
              <th className="p-3">Durum</th>
              <th className="p-3">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {liste.map((k) => (
              <tr key={k.id} className="border-t border-[#d9d2c2] align-top">
                <td className="p-3">
                  <p className="font-semibold">{k.kullanici_adi}</p>
                  <p className="text-gri">{k.email}</p>
                </td>
                <td className="p-3 text-gri">{tarihYaz(k.created_at)}</td>
                <td className="p-3 tabular-nums">{k.gonderi} / {k.yorum}</td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-1">
                    {k.rol === "admin" && <span className="rounded-full bg-kirmizi px-2 py-0.5 text-xs font-semibold text-white">Admin</span>}
                    {k.engelli && <span className="rounded-full bg-asfalt px-2 py-0.5 text-xs font-semibold text-krem">Engelli</span>}
                    {!k.email_onayli && <span className="rounded-full bg-yol px-2 py-0.5 text-xs font-semibold">E-posta onaysız</span>}
                  </div>
                </td>
                <td className="p-3">{k.id === ben.id ? <span className="text-gri">Sen</span> : <KullaniciButonlari id={k.id} engelli={k.engelli} rol={k.rol} />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
