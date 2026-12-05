"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { begeniDegistir, favoriDegistir } from "@/app/actions/etkilesim";

function useGirisYonlendir() {
  const router = useRouter();
  const yol = usePathname();
  return () => router.push(`/giris?sonra=${encodeURIComponent(yol)}`);
}

const yuvarlak =
  "flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border-2 border-asfalt bg-transparent hover:bg-yol/40 disabled:cursor-wait aria-pressed:bg-yol";

export default function LikeButton({ id, baslangic, begenildi: ilk = false }: { id: string; baslangic: number; begenildi?: boolean }) {
  const [sayi, setSayi] = useState(baslangic);
  const [begenildi, setBegenildi] = useState(ilk);
  const [bekliyor, basla] = useTransition();
  const [hata, setHata] = useState("");
  const giriseGit = useGirisYonlendir();

  function tikla() {
    const yeni = !begenildi;
    setBegenildi(yeni);
    setSayi((s) => s + (yeni ? 1 : -1));
    setHata("");
    basla(async () => {
      const r = await begeniDegistir(id, yeni);
      if (!r.ok) {
        setBegenildi(!yeni);
        setSayi((s) => s + (yeni ? -1 : 1));
        if (r.girisGerekli) giriseGit();
        else setHata(r.hata ?? "Olmadı");
      }
    });
  }

  return (
    <div className="flex items-center gap-2">
      {hata && <span className="text-xs text-kirmizi" role="alert">{hata}</span>}
      <span className="text-sm tabular-nums text-gri" aria-live="polite">{sayi}</span>
      <button type="button" onClick={tikla} disabled={bekliyor} aria-label={begenildi ? "Beğeniyi geri al" : "Beğen"} aria-pressed={begenildi} className={yuvarlak}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill={begenildi ? "#b8261a" : "none"} stroke="#1b1b1d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" />
        </svg>
      </button>
    </div>
  );
}

export function FavoriteButton({ id, favori: ilk = false }: { id: string; favori?: boolean }) {
  const [favori, setFavori] = useState(ilk);
  const [bekliyor, basla] = useTransition();
  const giriseGit = useGirisYonlendir();

  function tikla() {
    const yeni = !favori;
    setFavori(yeni);
    basla(async () => {
      const r = await favoriDegistir(id, yeni);
      if (!r.ok) {
        setFavori(!yeni);
        if (r.girisGerekli) giriseGit();
      }
    });
  }

  return (
    <button type="button" onClick={tikla} disabled={bekliyor} aria-pressed={favori} aria-label={favori ? "Favorilerden çıkar" : "Favorilere ekle"} title={favori ? "Favorilerden çıkar" : "Favorilere ekle"} className={yuvarlak}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill={favori ? "#1b1b1d" : "none"} stroke="#1b1b1d" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3.5h12v17l-6-4.2-6 4.2z" />
      </svg>
    </button>
  );
}
