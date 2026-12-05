export const KATEGORILER = ["Aşk", "Anne-Baba", "Esprili", "Gurbet", "Felsefe", "Yol", "Diğer"] as const;
export type Kategori = (typeof KATEGORILER)[number];

export type Durum = "beklemede" | "yayinda" | "reddedildi";

export type Yazi = {
  id: string;
  slug: string;
  baslik: string;
  kategori: Kategori;
  konum?: string;
  gonderen: string;
  tarih: string; // ISO
  begeni: number;
  yorum: number;
  foto?: string; // tam URL ya da public/ altındaki yol
};

export function kategoriMi(k: unknown): k is Kategori {
  return typeof k === "string" && (KATEGORILER as readonly string[]).includes(k);
}

export function tarihYaz(iso: string) {
  return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}

const TR: Record<string, string> = { ç: "c", ğ: "g", ı: "i", İ: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };

export function slugify(metin: string) {
  return metin
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıİöşüâîû]/g, (c) => TR[c] ?? c)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .split("-")
    .slice(0, 6)
    .join("-") || "yazi";
}
