import Link from "next/link";
import type { Yazi } from "@/lib/posts";
import LikeButton, { FavoriteButton } from "./LikeButton";
import { BuyutButonu } from "./FotoBuyut";

export function FotoYok() {
  return (
    <div className="foto-yok flex h-full w-full items-center justify-center">
      <span className="text-sm font-semibold uppercase tracking-[0.12em] text-[#d0d0d4]">Fotoğraf yakında</span>
    </div>
  );
}

// object-contain: yazının tamamı kırpılmadan görünsün
export function Foto({ yazi }: { yazi: Yazi }) {
  if (!yazi.foto) return <FotoYok />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={yazi.foto} alt={yazi.baslik} loading="lazy" className="h-full w-full bg-asfalt object-contain" />;
}

export default function PostCard({ yazi, begenildi, favori }: { yazi: Yazi; begenildi?: boolean; favori?: boolean }) {
  return (
    <article className="kart-golge flex flex-col overflow-hidden rounded-lg border-2 border-asfalt bg-kagit">
      <div className="relative aspect-[4/3] bg-asfalt-2">
        <Link href={`/yazi/${yazi.slug}`} tabIndex={-1} aria-hidden="true" className="block h-full w-full">
          <Foto yazi={yazi} />
        </Link>
        {yazi.foto && <BuyutButonu src={yazi.foto} alt={yazi.baslik} />}
      </div>
      <div className="flex flex-1 flex-col gap-3.5 p-5">
        <Link
          href={`/?kategori=${encodeURIComponent(yazi.kategori)}#yazilar`}
          className="self-start rounded-full bg-yol px-3 py-1 text-[13px] font-semibold uppercase tracking-wide text-asfalt no-underline"
        >
          {yazi.kategori}
        </Link>
        <h3 className="font-display text-[28px] font-bold uppercase leading-[1.15]">
          <Link href={`/yazi/${yazi.slug}`} className="text-asfalt no-underline hover:text-kirmizi">{yazi.baslik}</Link>
        </h3>
        {yazi.konum && <p className="text-[15px] text-gri">{yazi.konum}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#d9d2c2] pt-3.5">
          <span className="min-w-0 truncate text-sm text-gri">
            Gönderen: {yazi.gonderen}
            {yazi.yorum > 0 && <> · <Link href={`/yazi/${yazi.slug}#yorumlar`} className="text-gri">{yazi.yorum} yorum</Link></>}
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <LikeButton id={yazi.id} baslangic={yazi.begeni} begenildi={begenildi} />
            <FavoriteButton id={yazi.id} favori={favori} />
          </div>
        </div>
      </div>
    </article>
  );
}
