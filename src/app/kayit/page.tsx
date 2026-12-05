import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthKart from "@/components/AuthKart";
import { KayitFormu } from "@/components/AuthForms";
import { oturum } from "@/lib/auth";

export const metadata: Metadata = { title: "Kayıt ol — Kamyon Arkası Yazıları" };

export default async function Kayit() {
  if (await oturum()) redirect("/hesap");
  return (
    <AuthKart
      baslik="Kayıt ol"
      aciklama="E-posta adresinle ücretsiz hesap aç; yazı gönder, beğen, yorum yap."
      alt={<>Zaten hesabın var mı? <Link href="/giris" className="font-semibold text-kirmizi">Giriş yap</Link></>}
    >
      <KayitFormu />
    </AuthKart>
  );
}
