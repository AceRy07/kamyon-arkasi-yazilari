import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/supabase/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/hesap", "/giris", "/sifremi-unuttum", "/sifre-yenile", "/auth/"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
