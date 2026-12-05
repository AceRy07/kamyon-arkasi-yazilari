import type { Metadata } from "next";
import AuthKart from "@/components/AuthKart";
import { SifreYenileFormu } from "@/components/AuthForms";
import { girisZorunlu } from "@/lib/auth";

export const metadata: Metadata = { title: "Yeni şifre — Kamyon Arkası Yazıları", robots: { index: false } };

export default async function SifreYenile() {
  await girisZorunlu("/sifre-yenile");
  return (
    <AuthKart baslik="Yeni şifre" aciklama="Hesabın için yeni bir şifre belirle.">
      <SifreYenileFormu />
    </AuthKart>
  );
}
