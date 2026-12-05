import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, siteUrl, supabaseAyarli } from "@/lib/supabase/config";
import { ORNEK_YAZILAR } from "@/lib/data/ornek";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const kok = siteUrl();
  let yazilar: { slug: string; tarih: string }[] = ORNEK_YAZILAR.map((y) => ({ slug: y.slug, tarih: y.tarih }));
  if (supabaseAyarli) {
    const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
    const { data } = await sb.from("posts").select("slug, yayin_tarihi").eq("durum", "yayinda").not("slug", "is", null).limit(50000);
    yazilar = (data ?? []).map((r) => ({ slug: r.slug as string, tarih: r.yayin_tarihi as string }));
  }
  return [
    { url: kok, changeFrequency: "daily", priority: 1 },
    { url: `${kok}/yazi-gonder`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${kok}/kayit`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${kok}/gizlilik`, changeFrequency: "yearly", priority: 0.2 },
    ...yazilar.map((y) => ({ url: `${kok}/yazi/${y.slug}`, lastModified: y.tarih, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
