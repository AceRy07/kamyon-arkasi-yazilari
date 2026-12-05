"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { yorumEkle, yorumSil } from "@/app/actions/etkilesim";
import type { Yorum } from "@/lib/data/posts";

const zaman = (iso: string) =>
  new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

export default function Comments({
  postId,
  slug,
  yorumlar,
  kullaniciId,
  acik,
}: {
  postId: string;
  slug: string;
  yorumlar: Yorum[];
  kullaniciId?: string;
  acik: boolean; // hesap sistemi yapılandırıldı mı
}) {
  const [metin, setMetin] = useState("");
  const [hata, setHata] = useState("");
  const [bekliyor, basla] = useTransition();

  function gonder(e: React.FormEvent) {
    e.preventDefault();
    setHata("");
    basla(async () => {
      const r = await yorumEkle(postId, slug, metin);
      if (r.ok) setMetin("");
      else setHata(r.girisGerekli ? "Yorum yapmak için giriş yapmalısın." : r.hata ?? "Yorum gönderilemedi.");
    });
  }

  function sil(id: string) {
    if (!confirm("Yorumun silinsin mi?")) return;
    basla(async () => {
      const r = await yorumSil(id, slug);
      if (!r.ok) setHata(r.hata ?? "Silinemedi.");
    });
  }

  return (
    <section id="yorumlar" aria-labelledby="yorum-baslik" className="scroll-mt-4 border-t border-[#d9d2c2] pt-6">
      <h2 id="yorum-baslik" className="font-display text-2xl font-bold uppercase">Yorumlar {yorumlar.length > 0 && <span className="text-gri">({yorumlar.length})</span>}</h2>

      {yorumlar.length ? (
        <ul className="mt-5 flex flex-col gap-4">
          {yorumlar.map((y) => (
            <li key={y.id} className="rounded-md border border-[#d9d2c2] bg-white/60 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm"><strong>{y.kullanici_adi}</strong> <span className="text-gri">· {zaman(y.created_at)}</span></p>
                {kullaniciId === y.user_id && (
                  <button type="button" onClick={() => sil(y.id)} disabled={bekliyor} className="cursor-pointer text-sm font-semibold text-kirmizi hover:underline">Sil</button>
                )}
              </div>
              <p className="mt-1.5 whitespace-pre-line break-words text-[16px] leading-relaxed">{y.metin}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-gri">Henüz yorum yok. İlk yorumu sen yaz.</p>
      )}

      {!acik ? null : kullaniciId ? (
        <form onSubmit={gonder} className="mt-6 flex flex-col gap-3">
          <label htmlFor="yorum" className="font-semibold">Yorum yaz</label>
          <textarea
            id="yorum"
            value={metin}
            onChange={(e) => setMetin(e.target.value)}
            required
            minLength={2}
            maxLength={500}
            rows={3}
            placeholder="Bu yazı hakkında ne düşünüyorsun?"
            className="w-full rounded-md border-2 border-asfalt bg-white px-4 py-3 text-[16px]"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-gri">{metin.length}/500 · Hakaret ve kişisel bilgi içeren yorumlar kaldırılır.</span>
            <button type="submit" disabled={bekliyor} className="min-h-11 cursor-pointer rounded-md border-2 border-asfalt bg-yol px-6 font-semibold disabled:opacity-60">
              {bekliyor ? "Gönderiliyor…" : "Gönder"}
            </button>
          </div>
          {hata && <p role="alert" className="text-kirmizi">{hata}</p>}
        </form>
      ) : (
        <p className="mt-6 rounded-md bg-yol/30 p-4">
          Yorum yapmak için <Link href={`/giris?sonra=/yazi/${slug}`} className="font-semibold text-asfalt">giriş yap</Link> ya da{" "}
          <Link href="/kayit" className="font-semibold text-asfalt">ücretsiz kayıt ol</Link>.
        </p>
      )}
    </section>
  );
}
