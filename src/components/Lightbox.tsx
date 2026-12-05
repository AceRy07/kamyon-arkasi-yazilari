"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const MIN = 1;
const MAX = 6;
const sinirla = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

type Durum = { s: number; x: number; y: number };
const BASLANGIC: Durum = { s: 1, x: 0, y: 0 };

// Tam ekran görsel görüntüleyici: tekerlek / +/- / çift tık ile yakınlaştır, sürükleyerek gez, mobilde iki parmakla büyüt.
export default function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const [d, setD] = useState<Durum>(BASLANGIC);
  const [surukleniyor, setSurukleniyor] = useState(false);
  const alan = useRef<HTMLDivElement>(null);
  const kapatBtn = useRef<HTMLButtonElement>(null);
  const kutu = useRef<HTMLDivElement>(null);
  const isaretciler = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ mesafe: number; d: Durum; mx: number; my: number } | null>(null);
  const son = useRef<{ x: number; y: number } | null>(null);
  const sonDokunus = useRef(0);

  // Belirli bir ekran noktasını sabit tutarak ölçek değiştir
  const olcekle = useCallback((yeni: number, px?: number, py?: number, taban?: Durum) => {
    setD((onceki) => {
      const b = taban ?? onceki;
      const s = sinirla(yeni, MIN, MAX);
      if (s === 1) return BASLANGIC;
      const r = alan.current?.getBoundingClientRect();
      const cx = r ? r.left + r.width / 2 : 0;
      const cy = r ? r.top + r.height / 2 : 0;
      const ox = (px ?? cx) - cx;
      const oy = (py ?? cy) - cy;
      const k = s / b.s;
      return { s, x: ox - (ox - b.x) * k, y: oy - (oy - b.y) * k };
    });
  }, []);

  useEffect(() => {
    const onceki = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    kapatBtn.current?.focus();
    const tus = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "+" || e.key === "=") setD((p) => ({ ...p, s: sinirla(p.s * 1.5, MIN, MAX) }));
      else if (e.key === "-") setD((p) => (p.s / 1.5 <= 1 ? BASLANGIC : { ...p, s: p.s / 1.5 }));
      else if (e.key === "0") setD(BASLANGIC);
      else if (e.key === "Tab" && kutu.current) {
        const odak = kutu.current.querySelectorAll<HTMLElement>("button, a[href]");
        const ilk = odak[0];
        const sonEl = odak[odak.length - 1];
        if (e.shiftKey && document.activeElement === ilk) { e.preventDefault(); sonEl.focus(); }
        else if (!e.shiftKey && document.activeElement === sonEl) { e.preventDefault(); ilk.focus(); }
      }
    };
    document.addEventListener("keydown", tus);
    return () => {
      document.removeEventListener("keydown", tus);
      document.body.style.overflow = overflow;
      onceki?.focus();
    };
  }, [onClose]);

  // Tekerlek: passive olmayan dinleyici (sayfa kaymasın)
  useEffect(() => {
    const el = alan.current;
    if (!el) return;
    const teker = (e: WheelEvent) => {
      e.preventDefault();
      setD((p) => {
        const s = sinirla(p.s * Math.exp(-e.deltaY * 0.0015), MIN, MAX);
        if (s === 1) return BASLANGIC;
        const r = el.getBoundingClientRect();
        const ox = e.clientX - (r.left + r.width / 2);
        const oy = e.clientY - (r.top + r.height / 2);
        const k = s / p.s;
        return { s, x: ox - (ox - p.x) * k, y: oy - (oy - p.y) * k };
      });
    };
    el.addEventListener("wheel", teker, { passive: false });
    return () => el.removeEventListener("wheel", teker);
  }, []);

  function down(e: React.PointerEvent) {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    isaretciler.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (isaretciler.current.size === 2) {
      const [a, b] = [...isaretciler.current.values()];
      pinch.current = { mesafe: Math.hypot(a.x - b.x, a.y - b.y), d, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      son.current = null;
    } else {
      son.current = { x: e.clientX, y: e.clientY };
      // Dokunmatikte çift dokunuş
      if (e.pointerType !== "mouse") {
        const simdi = Date.now();
        if (simdi - sonDokunus.current < 300) {
          if (d.s > 1) setD(BASLANGIC);
          else olcekle(2.5, e.clientX, e.clientY);
          sonDokunus.current = 0;
        } else sonDokunus.current = simdi;
      }
    }
    setSurukleniyor(true);
  }

  function move(e: React.PointerEvent) {
    if (!isaretciler.current.has(e.pointerId)) return;
    isaretciler.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && isaretciler.current.size === 2) {
      const [a, b] = [...isaretciler.current.values()];
      const p = pinch.current;
      olcekle(p.d.s * (Math.hypot(a.x - b.x, a.y - b.y) / p.mesafe), p.mx, p.my, p.d);
      return;
    }
    if (son.current) {
      const dx = e.clientX - son.current.x;
      const dy = e.clientY - son.current.y;
      son.current = { x: e.clientX, y: e.clientY };
      setD((p) => (p.s > 1 ? { ...p, x: p.x + dx, y: p.y + dy } : p));
    }
  }

  function up(e: React.PointerEvent) {
    isaretciler.current.delete(e.pointerId);
    if (isaretciler.current.size < 2) pinch.current = null;
    if (isaretciler.current.size === 1) {
      const [k] = [...isaretciler.current.values()];
      son.current = { x: k.x, y: k.y };
    }
    if (isaretciler.current.size === 0) {
      son.current = null;
      setSurukleniyor(false);
    }
  }

  const btn =
    "flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border-2 border-krem/40 bg-asfalt/80 px-3 text-lg font-bold text-krem hover:border-yol hover:text-yol";

  return createPortal(
    <div ref={kutu} role="dialog" aria-modal="true" aria-label={`Fotoğraf: ${alt}`} className="fixed inset-0 z-[100] flex flex-col bg-black/95">
      <div className="flex items-center justify-between gap-3 p-3">
        <div className="flex items-center gap-2">
          <button type="button" className={btn} onClick={() => olcekle(d.s / 1.5)} aria-label="Uzaklaştır">−</button>
          <span className="min-w-14 text-center text-sm tabular-nums text-krem" aria-live="polite">%{Math.round(d.s * 100)}</span>
          <button type="button" className={btn} onClick={() => olcekle(d.s * 1.5)} aria-label="Yakınlaştır">+</button>
          {d.s > 1 && <button type="button" className={`${btn} text-sm`} onClick={() => setD(BASLANGIC)}>Sığdır</button>}
        </div>
        <div className="flex items-center gap-2">
          <a href={src} target="_blank" rel="noopener" className={`${btn} hidden text-sm font-semibold no-underline sm:flex`}>Orijinal boyut ↗</a>
          <button ref={kapatBtn} type="button" className={btn} onClick={onClose} aria-label="Kapat">✕</button>
        </div>
      </div>
      <div
        ref={alan}
        className={`relative flex-1 touch-none select-none overflow-hidden ${d.s > 1 ? (surukleniyor ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in"}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onDoubleClick={(e) => (d.s > 1 ? setD(BASLANGIC) : olcekle(2.5, e.clientX, e.clientY))}
        onClick={(e) => { if (e.target === e.currentTarget && d.s === 1) onClose(); }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="absolute inset-0 m-auto max-h-full max-w-full object-contain will-change-transform"
          style={{
            transform: `translate(${d.x}px, ${d.y}px) scale(${d.s})`,
            transition: surukleniyor ? "none" : "transform 160ms ease-out",
          }}
        />
      </div>
      <p className="px-4 py-3 text-center text-sm text-[#d9d4c7]">
        <span className="hidden sm:inline">Tekerlek ya da +/− ile yakınlaştır, sürükleyerek gez, çift tıkla büyüt. Esc ile kapat.</span>
        <span className="sm:hidden">İki parmakla büyüt, çift dokun, sürükleyerek gez.</span>
      </p>
    </div>,
    document.body,
  );
}
