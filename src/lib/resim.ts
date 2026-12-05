"use client";

// Yüklemeden önce fotoğrafı küçült (uzun kenar en fazla 2000px, JPEG). Yazının okunabilmesi için yüksek kalite.
export async function resmiKucult(dosya: File, uzunKenar = 2000, kalite = 0.88): Promise<Blob> {
  const bmp = await createImageBitmap(dosya, { imageOrientation: "from-image" } as ImageBitmapOptions).catch(() => null);
  if (!bmp) return dosya;
  const oran = Math.min(1, uzunKenar / Math.max(bmp.width, bmp.height));
  if (oran === 1 && dosya.type === "image/jpeg" && dosya.size < 3 * 1024 * 1024) return dosya;
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * oran);
  c.height = Math.round(bmp.height * oran);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return await new Promise<Blob>((ok) => c.toBlob((b) => ok(b ?? dosya), "image/jpeg", kalite));
}

export async function fotoYukle(dosya: File, kullaniciId: string): Promise<{ yol?: string; hata?: string }> {
  const { supabaseTarayici } = await import("@/lib/supabase/client");
  const blob = await resmiKucult(dosya);
  if (blob.size > 5 * 1024 * 1024) return { hata: "Fotoğraf çok büyük (en fazla 5 MB)." };
  const yol = `${kullaniciId}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabaseTarayici().storage.from("yazilar").upload(yol, blob, { contentType: "image/jpeg", upsert: false });
  if (error) return { hata: "Fotoğraf yüklenemedi, bağlantını kontrol edip tekrar dene." };
  return { yol };
}
