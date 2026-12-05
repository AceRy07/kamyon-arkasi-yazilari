import { supabaseAyarli } from "@/lib/supabase/config";

export default function AuthKart({ baslik, aciklama, children, alt }: { baslik: string; aciklama?: string; children: React.ReactNode; alt?: React.ReactNode }) {
  return (
    <main className="py-16">
      <div className="mx-auto max-w-[520px] px-6">
        <h1 className="font-display text-[clamp(36px,6vw,56px)] font-bold uppercase leading-[1.05]">{baslik}</h1>
        {aciklama && <p className="mt-3 text-lg text-gri">{aciklama}</p>}
        <div className="kart-golge mt-8 rounded-lg border-2 border-asfalt bg-kagit p-6 sm:p-8">
          {supabaseAyarli ? children : <p className="text-gri">Hesap sistemi henüz yapılandırılmadı. (Yönetici: <code>.env.local</code> içine Supabase anahtarlarını ekleyin.)</p>}
        </div>
        {alt && <div className="mt-6 text-center text-[16px]">{alt}</div>}
      </div>
    </main>
  );
}
