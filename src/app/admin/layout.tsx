import Link from "next/link";
import type { Metadata } from "next";
import { adminZorunlu } from "@/lib/auth";
import { supabaseSunucu } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Admin — Kamyon Arkası Yazıları", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await adminZorunlu();
  const sb = await supabaseSunucu();
  const { count } = await sb.from("posts").select("id", { count: "exact", head: true }).eq("durum", "beklemede");
  const linkler: [string, string, number?][] = [
    ["/admin", "Genel bakış"],
    ["/admin/gonderiler", "Bekleyen gönderiler", count ?? 0],
    ["/admin/yazilar", "Yazılar"],
    ["/admin/kullanicilar", "Kullanıcılar"],
    ["/admin/yorumlar", "Yorumlar"],
  ];
  return (
    <main className="py-10">
      <div className="mx-auto flex max-w-[1300px] flex-col gap-8 px-6 md:flex-row">
        <nav aria-label="Admin menüsü" className="md:w-56 md:shrink-0">
          <p className="mb-3 font-display text-xl font-bold uppercase text-kirmizi">Admin paneli</p>
          <ul className="flex flex-wrap gap-2 md:flex-col">
            {linkler.map(([href, ad, sayi]) => (
              <li key={href}>
                <Link href={href} className="flex min-h-11 items-center justify-between gap-2 rounded-md border-2 border-asfalt bg-kagit px-3 font-semibold text-asfalt no-underline hover:bg-yol/40">
                  {ad}
                  {!!sayi && <span className="rounded-full bg-kirmizi px-2 text-xs text-white">{sayi}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </main>
  );
}
