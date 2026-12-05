"use client";

import Link from "next/link";
import { useActionState } from "react";
import { girisYap, kayitOl, sifreSifirlamaIste, sifreYenile, type FormDurumu } from "@/app/actions/hesap";

export const girdi = "min-h-12 w-full rounded-md border-2 border-asfalt bg-white px-4 text-[17px] text-asfalt";
const etiket = "text-base font-semibold";
const buton = "min-h-[52px] w-full cursor-pointer rounded-md border-2 border-asfalt bg-yol px-8 text-lg font-semibold text-asfalt hover:brightness-95 disabled:cursor-wait disabled:opacity-60";

function Bildirim({ d }: { d: FormDurumu }) {
  if (d?.hata) return <p role="alert" className="rounded-md border-2 border-kirmizi bg-kirmizi/10 p-3 text-kirmizi">{d.hata}</p>;
  if (d?.mesaj) return <p role="status" className="rounded-md border-2 border-asfalt bg-yol/40 p-3">{d.mesaj}</p>;
  return null;
}

function Alan({ id, label, ...p }: { id: string; label: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={etiket}>{label}</label>
      <input id={id} name={id} className={girdi} {...p} />
    </div>
  );
}

export function GirisFormu({ sonra }: { sonra: string }) {
  const [d, aksiyon, bekliyor] = useActionState(girisYap, null);
  return (
    <form action={aksiyon} className="flex flex-col gap-5">
      <input type="hidden" name="sonra" value={sonra} />
      <Bildirim d={d} />
      <Alan id="email" label="E-posta" type="email" autoComplete="email" required />
      <Alan id="sifre" label="Şifre" type="password" autoComplete="current-password" required />
      <Link href="/sifremi-unuttum" className="self-end text-sm font-semibold text-kirmizi">Şifremi unuttum</Link>
      <button type="submit" disabled={bekliyor} className={buton}>{bekliyor ? "Giriş yapılıyor…" : "Giriş yap"}</button>
    </form>
  );
}

export function KayitFormu() {
  const [d, aksiyon, bekliyor] = useActionState(kayitOl, null);
  if (d?.mesaj) return <Bildirim d={d} />;
  return (
    <form action={aksiyon} className="relative flex flex-col gap-5">
      <Bildirim d={d} />
      <Alan id="email" label="E-posta" type="email" autoComplete="email" required />
      <Alan id="kullanici_adi" label={<>Kullanıcı adı <span className="font-normal text-gri">(yorumlarda görünür)</span></>} autoComplete="username" required minLength={3} maxLength={24} pattern="[a-zA-Z0-9_.çğıöşüÇĞİÖŞÜ]{3,24}" title="3–24 karakter; harf, rakam, nokta, alt çizgi" />
      <Alan id="sifre" label={<>Şifre <span className="font-normal text-gri">(en az 8 karakter, harf ve rakam)</span></>} type="password" autoComplete="new-password" required minLength={8} />
      <Alan id="sifre2" label="Şifre (tekrar)" type="password" autoComplete="new-password" required minLength={8} />
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="web_sitesi">Web sitesi</label>
        <input id="web_sitesi" name="web_sitesi" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <label htmlFor="onay" className="flex cursor-pointer items-start gap-3 leading-normal">
        <input id="onay" name="onay" type="checkbox" required className="mt-0.5 h-6 w-6 shrink-0 accent-asfalt" />
        <span><a href="/gizlilik" target="_blank" className="font-semibold text-kirmizi underline">Gizlilik ve KVKK</a> metnini okudum, hesap bilgilerimin bu kapsamda işlenmesini kabul ediyorum.</span>
      </label>
      <button type="submit" disabled={bekliyor} className={buton}>{bekliyor ? "Kaydediliyor…" : "Kayıt ol"}</button>
    </form>
  );
}

export function SifremiUnuttumFormu() {
  const [d, aksiyon, bekliyor] = useActionState(sifreSifirlamaIste, null);
  if (d?.mesaj) return <Bildirim d={d} />;
  return (
    <form action={aksiyon} className="flex flex-col gap-5">
      <Bildirim d={d} />
      <Alan id="email" label="E-posta" type="email" autoComplete="email" required />
      <button type="submit" disabled={bekliyor} className={buton}>{bekliyor ? "Gönderiliyor…" : "Bağlantı gönder"}</button>
    </form>
  );
}

export function SifreYenileFormu() {
  const [d, aksiyon, bekliyor] = useActionState(sifreYenile, null);
  if (d?.mesaj)
    return (
      <div className="flex flex-col gap-4">
        <Bildirim d={d} />
        <Link href="/hesap" className="font-semibold text-kirmizi">Hesabıma git →</Link>
      </div>
    );
  return (
    <form action={aksiyon} className="flex flex-col gap-5">
      <Bildirim d={d} />
      <Alan id="sifre" label="Yeni şifre" type="password" autoComplete="new-password" required minLength={8} />
      <Alan id="sifre2" label="Yeni şifre (tekrar)" type="password" autoComplete="new-password" required minLength={8} />
      <button type="submit" disabled={bekliyor} className={buton}>{bekliyor ? "Kaydediliyor…" : "Şifreyi güncelle"}</button>
    </form>
  );
}
