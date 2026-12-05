"use client";

import { useState } from "react";
import Lightbox from "./Lightbox";

const Buyutec = ({ boyut = 20 }: { boyut?: number }) => (
  <svg width={boyut} height={boyut} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6" />
  </svg>
);

// Detay sayfası: görselin tamamı tıklanabilir, lightbox açar.
export function BuyutulebilirFoto({ src, alt }: { src: string; alt: string }) {
  const [acik, setAcik] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setAcik(true)} className="group relative block h-full w-full cursor-zoom-in" aria-label={`Fotoğrafı büyüt: ${alt}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="h-full w-full bg-asfalt object-contain" />
        <span className="absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-asfalt/85 px-4 py-2 text-sm font-semibold text-krem group-hover:bg-yol group-hover:text-asfalt">
          <Buyutec /> Büyüt
        </span>
      </button>
      {acik && <Lightbox src={src} alt={alt} onClose={() => setAcik(false)} />}
    </>
  );
}

// Kart: köşedeki büyüteç butonu (görselin kendisi detay sayfasına gider).
export function BuyutButonu({ src, alt }: { src: string; alt: string }) {
  const [acik, setAcik] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setAcik(true)}
        aria-label={`Fotoğrafı büyüt: ${alt}`}
        title="Büyüt"
        className="absolute bottom-2.5 right-2.5 flex min-h-11 min-w-11 cursor-zoom-in items-center justify-center rounded-full bg-asfalt/85 text-krem hover:bg-yol hover:text-asfalt"
      >
        <Buyutec />
      </button>
      {acik && <Lightbox src={src} alt={alt} onClose={() => setAcik(false)} />}
    </>
  );
}
