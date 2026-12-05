// Canlı proje değerleri. anon anahtarı herkese açık olacak şekilde tasarlanmıştır (tarayıcıya zaten gider);
// veriyi RLS kuralları korur. Ortam değişkeni verilirse o kullanılır.
const CANLI_URL = "https://opglswbcrxpybazpsodb.supabase.co";
const CANLI_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9wZ2xzd2JjcnhweWJhenBzb2RiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzNzE1NzMsImV4cCI6MjExMTk0NzU3M30.xzIJuSkcsna8R2uF8lBLEV8XtovS9oNVYPwt7sZ0ioc";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || CANLI_URL;
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || CANLI_ANON_KEY;

// Anahtarlar girilmemişse site örnek veriyle çalışır; hesap/admin özellikleri kapalı kalır.
export const supabaseAyarli = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const FOTO_BUCKET = "yazilar";

export function siteUrl() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");
  return url.replace(/\/$/, "");
}

// foto_path: "/yazilar/1.jpg" gibi public/ yolu, tam URL ya da Storage içindeki yol olabilir.
export function fotoUrl(yol?: string | null) {
  if (!yol) return undefined;
  if (yol.startsWith("/") || /^https?:\/\//.test(yol)) return yol;
  return `${SUPABASE_URL}/storage/v1/object/public/${FOTO_BUCKET}/${yol}`;
}
