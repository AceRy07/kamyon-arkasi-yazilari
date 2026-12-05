import Link from "next/link";
import { oturum } from "@/lib/auth";
import { cikisYap } from "@/app/actions/hesap";
import { supabaseAyarli } from "@/lib/supabase/config";

const navLink = "py-3 font-medium text-krem no-underline hover:text-yol";

export default async function Header() {
  const k = await oturum();
  return (
    <header className="bg-asfalt">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="text-krem no-underline" aria-label="Kamyon Arkası Yazıları ana sayfa">
          <span className="font-display text-2xl font-bold uppercase tracking-[0.02em]">
            Kamyon Arkası Yazıları<span className="text-yol">.com</span>
          </span>
        </Link>
        <nav aria-label="Ana menü" className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <Link href="/#yazilar" className={navLink}>Yazılar</Link>
          <Link href="/#nasil" className={navLink}>Nasıl çalışır?</Link>
          {supabaseAyarli && !k && <Link href="/giris" className={navLink}>Giriş yap</Link>}
          {k && (
            <details className="relative">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md border-2 border-krem/30 px-3 font-medium text-krem hover:border-yol [&::-webkit-details-marker]:hidden">
                <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full bg-yol text-sm font-bold uppercase text-asfalt">{k.kullanici_adi[0]}</span>
                <span className="max-w-[140px] truncate">{k.kullanici_adi}</span>
                <span aria-hidden="true">▾</span>
              </summary>
              <div className="absolute right-0 z-40 mt-2 flex w-52 flex-col rounded-md border-2 border-asfalt bg-kagit py-1 shadow-lg">
                <Link href="/hesap" className="px-4 py-2.5 text-asfalt no-underline hover:bg-yol/40">Hesabım</Link>
                <Link href="/hesap#favoriler" className="px-4 py-2.5 text-asfalt no-underline hover:bg-yol/40">Favorilerim</Link>
                {k.rol === "admin" && <Link href="/admin" className="px-4 py-2.5 font-semibold text-kirmizi no-underline hover:bg-yol/40">Admin paneli</Link>}
                <form action={cikisYap} className="border-t border-[#d9d2c2]">
                  <button type="submit" className="w-full cursor-pointer px-4 py-2.5 text-left text-asfalt hover:bg-yol/40">Çıkış yap</button>
                </form>
              </div>
            </details>
          )}
          <Link href="/yazi-gonder" className="rounded-md bg-yol px-5 py-3 font-semibold text-asfalt no-underline hover:brightness-95">Yazı gönder</Link>
        </nav>
      </div>
    </header>
  );
}
