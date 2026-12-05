import Link from "next/link";
import type { Metadata } from "next";
import SubmitForm from "@/components/SubmitForm";
import { oturum } from "@/lib/auth";
import { supabaseAyarli } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Yazı gönder — Kamyon Arkası Yazıları" };

const ipuclari = [
  ["Güvenli çek.", "Direksiyondayken fotoğraf çekme; park halindeyken ya da yolcu koltuğundan çek."],
  ["Net olsun.", "Yazının tamamı kadrajda ve okunur olmalı."],
  ["Gizlilik.", "Plakalar ve yüzler yayımlanmadan önce gizlenir."],
  ["Kontrol.", "Gönderiler yayımlanmadan önce incelenir."],
];

export default async function YaziGonder() {
  const k = await oturum();
  return (
    <main className="py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <Link href="/" className="inline-block py-2.5 font-semibold text-kirmizi no-underline hover:underline">← Ana sayfaya dön</Link>
        <h1 className="mt-3 font-display text-[clamp(38px,6vw,64px)] font-bold uppercase leading-[1.05]">Yazı gönder</h1>
        <p className="mt-4 max-w-[620px] text-lg leading-relaxed text-gri">Yolda gördüğün kamyon arkası yazısının fotoğrafını ve birkaç bilgiyi paylaş. Kontrolden sonra arşive eklenir.</p>
        <div className="mt-12 flex flex-wrap items-start gap-10">
          {k ? (
            <SubmitForm kullaniciId={k.id} varsayilanAd={k.kullanici_adi} />
          ) : (
            <div className="kart-golge flex min-w-0 flex-[1_1_560px] flex-col gap-4 rounded-lg border-2 border-asfalt bg-kagit p-8">
              <h2 className="font-display text-3xl font-bold uppercase">{supabaseAyarli ? "Önce giriş yap" : "Gönderiler yakında"}</h2>
              <p className="text-lg leading-relaxed text-gri">
                {supabaseAyarli
                  ? "Yazı gönderebilmek için ücretsiz bir hesabın olmalı. Gönderinin durumunu hesabından takip edebilirsin."
                  : "Gönderi sistemi çok yakında açılıyor."}
              </p>
              {supabaseAyarli && (
                <div className="flex flex-wrap gap-3">
                  <Link href="/giris?sonra=/yazi-gonder" className="rounded-md border-2 border-asfalt bg-yol px-6 py-3 text-lg font-semibold text-asfalt no-underline">Giriş yap</Link>
                  <Link href="/kayit" className="rounded-md border-2 border-asfalt px-6 py-3 text-lg font-semibold text-asfalt no-underline hover:bg-yol/40">Kayıt ol</Link>
                </div>
              )}
            </div>
          )}
          <aside className="on-dark min-w-0 max-w-[440px] flex-[1_1_320px] rounded-lg bg-asfalt p-8 text-krem">
            <h2 className="font-display text-3xl font-bold uppercase text-yol">Gönderirken</h2>
            <ul className="mt-5 flex flex-col gap-4 text-base leading-relaxed text-[#d9d4c7]">
              {ipuclari.map(([b, m]) => (
                <li key={b}><strong className="text-krem">{b}</strong> {m}</li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </main>
  );
}
