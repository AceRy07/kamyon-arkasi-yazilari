import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import LikeButton, { FavoriteButton } from "@/components/LikeButton";
import { FotoYok } from "@/components/PostCard";
import { BuyutulebilirFoto } from "@/components/FotoBuyut";
import Comments from "@/components/Comments";
import { tarihYaz } from "@/lib/posts";
import { kullaniciEtkilesimleri, yaziBul, yorumlariGetir } from "@/lib/data/posts";
import { oturum } from "@/lib/auth";
import { supabaseAyarli } from "@/lib/supabase/config";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const y = await yaziBul(decodeURIComponent((await params).slug));
  if (!y) return {};
  const baslik = `${y.baslik} — Kamyon Arkası Yazıları`;
  return {
    title: baslik,
    description: `"${y.baslik}" — ${y.kategori} kategorisinde bir kamyon arkası yazısı.`,
    openGraph: { title: baslik, images: y.foto ? [{ url: y.foto }] : undefined, type: "article" },
    twitter: { card: y.foto ? "summary_large_image" : "summary", title: baslik },
  };
}

export default async function YaziSayfasi({ params }: Props) {
  const y = await yaziBul(decodeURIComponent((await params).slug));
  if (!y) notFound();
  const [kullanici, yorumlar] = await Promise.all([oturum(), yorumlariGetir(y.id)]);
  const { begenilen, favori } = await kullaniciEtkilesimleri(kullanici?.id, [y.id]);

  return (
    <main className="py-12">
      <article className="mx-auto max-w-[1000px] px-6">
        <Link href="/#yazilar" className="inline-block py-2.5 font-semibold text-kirmizi no-underline hover:underline">← Tüm yazılar</Link>
        <div className="kart-golge mt-4 overflow-hidden rounded-lg border-2 border-asfalt bg-kagit">
          <div className="relative aspect-[4/3] w-full bg-asfalt-2 sm:aspect-[16/10]">
            {y.foto ? <BuyutulebilirFoto src={y.foto} alt={y.baslik} /> : <FotoYok />}
          </div>
          <div className="flex flex-col gap-5 p-6 sm:p-10">
            <Link href={`/?kategori=${encodeURIComponent(y.kategori)}#yazilar`} className="self-start rounded-full bg-yol px-3.5 py-1 text-[13px] font-semibold uppercase tracking-wide text-asfalt no-underline">{y.kategori}</Link>
            <h1 className="font-display text-[clamp(34px,6vw,64px)] font-bold uppercase leading-[1.05]">{y.baslik}</h1>
            <dl className="flex flex-wrap gap-x-10 gap-y-3 text-[16px]">
              {y.konum && <div><dt className="text-sm text-gri">Görüldüğü yer</dt><dd className="font-semibold">{y.konum}</dd></div>}
              <div><dt className="text-sm text-gri">Gönderen</dt><dd className="font-semibold">{y.gonderen}</dd></div>
              <div><dt className="text-sm text-gri">Tarih</dt><dd className="font-semibold">{tarihYaz(y.tarih)}</dd></div>
            </dl>
            <div className="flex items-center justify-between gap-4 border-t border-[#d9d2c2] pt-5">
              <span className="text-sm text-gri">Beğendiysen kalbe dokun, sonra okumak için kaydet</span>
              <div className="flex items-center gap-2">
                <LikeButton id={y.id} baslangic={y.begeni} begenildi={begenilen.has(y.id)} />
                <FavoriteButton id={y.id} favori={favori.has(y.id)} />
              </div>
            </div>
            <Comments postId={y.id} slug={y.slug} yorumlar={yorumlar} kullaniciId={kullanici?.id} acik={supabaseAyarli} />
          </div>
        </div>
      </article>
    </main>
  );
}
