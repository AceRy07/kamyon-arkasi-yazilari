import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthKart from "@/components/AuthKart";
import { GirisFormu } from "@/components/AuthForms";
import { oturum } from "@/lib/auth";

export const metadata: Metadata = { title: "Giriş yap — Kamyon Arkası Yazıları", robots: { index: false } };

export default async function Giris({ searchParams }: { searchParams: Promise<{ sonra?: string; hata?: string; dogrulandi?: string }> }) {
  const { sonra: ham, hata, dogrulandi } = await searchParams;
  const sonra = ham?.startsWith("/") && !ham.startsWith("//") ? ham : "/";
  if (await oturum()) redirect(sonra);
  return (
    <AuthKart
      baslik="Giriş yap"
      aciklama="Beğenmek, kaydetmek, yorum yapmak ve yazı göndermek için."
      alt={<>Hesabın yok mu? <Link href="/kayit" className="font-semibold text-kirmizi">Ücretsiz kayıt ol</Link></>}
    >
      {dogrulandi && (
        <p role="status" className="mb-5 rounded-md border-2 border-asfalt bg-yol/30 p-3">E-postan doğrulandı. Şimdi giriş yapabilirsin.</p>
      )}
      {hata === "baglanti" && (
        <p role="alert" className="mb-5 rounded-md border-2 border-kirmizi bg-kirmizi/10 p-3 text-kirmizi">Bağlantı geçersiz ya da süresi dolmuş. Tekrar dene.</p>
      )}
      {hata === "sifre-cihaz" && (
        <p role="alert" className="mb-5 rounded-md border-2 border-kirmizi bg-kirmizi/10 p-3 text-kirmizi">
          Şifre yenileme bağlantısını, isteği yaptığın tarayıcıda açmalısın. <Link href="/sifremi-unuttum" className="font-semibold underline">Yeni bağlantı iste</Link>.
        </p>
      )}
      <GirisFormu sonra={sonra} />
    </AuthKart>
  );
}
