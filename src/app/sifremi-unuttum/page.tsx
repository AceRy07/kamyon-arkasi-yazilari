import Link from "next/link";
import type { Metadata } from "next";
import AuthKart from "@/components/AuthKart";
import { SifremiUnuttumFormu } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Şifremi unuttum — Kamyon Arkası Yazıları", robots: { index: false } };

export default function SifremiUnuttum() {
  return (
    <AuthKart baslik="Şifremi unuttum" aciklama="E-postana bir şifre yenileme bağlantısı gönderelim." alt={<Link href="/giris" className="font-semibold text-kirmizi">← Girişe dön</Link>}>
      <SifremiUnuttumFormu />
    </AuthKart>
  );
}
