"use client";

import { useTransition } from "react";
import { kullaniciGuncelle, yaziSil, yorumDurumu, yorumSilAdmin } from "@/app/actions/admin";

const kucuk = "min-h-9 cursor-pointer rounded-md border-2 px-3 text-sm font-semibold disabled:opacity-50";

function useIslem() {
  const [bekliyor, basla] = useTransition();
  const calistir = (fn: () => Promise<{ ok: boolean; hata?: string } | void>, soru?: string) => {
    if (soru && !confirm(soru)) return;
    basla(async () => {
      const r = await fn();
      if (r && !r.ok) alert(r.hata ?? "İşlem başarısız");
    });
  };
  return [bekliyor, calistir] as const;
}

export function YaziSilButonu({ id }: { id: string }) {
  const [b, calistir] = useIslem();
  return (
    <button type="button" disabled={b} onClick={() => calistir(() => yaziSil(id), "Bu yazı ve fotoğrafı kalıcı olarak silinsin mi? Geri alınamaz.")} className={`${kucuk} border-kirmizi text-kirmizi hover:bg-kirmizi/10`}>
      Yazıyı sil
    </button>
  );
}

export function KullaniciButonlari({ id, engelli, rol }: { id: string; engelli: boolean; rol: "user" | "admin" }) {
  const [b, calistir] = useIslem();
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={b} onClick={() => calistir(() => kullaniciGuncelle(id, { engelli: !engelli }), engelli ? undefined : "Kullanıcı engellensin mi? Yorum, beğeni ve gönderi yapamaz.")} className={`${kucuk} ${engelli ? "border-asfalt" : "border-kirmizi text-kirmizi"}`}>
        {engelli ? "Engeli kaldır" : "Engelle"}
      </button>
      <button type="button" disabled={b} onClick={() => calistir(() => kullaniciGuncelle(id, { rol: rol === "admin" ? "user" : "admin" }), rol === "admin" ? "Admin yetkisi alınsın mı?" : "Bu kullanıcı admin yapılsın mı? Tüm panele erişir.")} className={`${kucuk} border-asfalt`}>
        {rol === "admin" ? "Adminliği al" : "Admin yap"}
      </button>
    </div>
  );
}

export function YorumButonlari({ id, durum }: { id: string; durum: "yayinda" | "gizli" }) {
  const [b, calistir] = useIslem();
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={b} onClick={() => calistir(() => yorumDurumu(id, durum === "gizli" ? "yayinda" : "gizli"))} className={`${kucuk} border-asfalt`}>
        {durum === "gizli" ? "Göster" : "Gizle"}
      </button>
      <button type="button" disabled={b} onClick={() => calistir(() => yorumSilAdmin(id), "Yorum kalıcı olarak silinsin mi?")} className={`${kucuk} border-kirmizi text-kirmizi`}>
        Sil
      </button>
    </div>
  );
}
