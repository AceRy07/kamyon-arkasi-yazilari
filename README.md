# Kamyon Arkası Yazıları

Türkiye yollarında görülen kamyon arkası yazılarının arşivi. Next.js 15 + Tailwind CSS 4 + TypeScript + Supabase (veritabanı, e-posta ile üyelik, fotoğraf deposu).

## Çalıştırma

```bash
npm install
cp .env.example .env.local   # Supabase anahtarlarını doldur
npm run dev
```

`.env.local` yoksa site **örnek veriyle** açılır; giriş, kayıt, gönderi, yorum ve admin özellikleri kapalı kalır.

## Supabase kurulumu (bir kez)

1. [supabase.com](https://supabase.com) üzerinde yeni proje aç (bölge: `eu-central-1` Frankfurt, Türkiye'ye en yakın).
2. **SQL Editor** → `supabase/migrations/0001_init.sql` dosyasının içeriğini yapıştırıp çalıştır (tablolar, güvenlik kuralları, fotoğraf deposu).
3. Aynı yerde `supabase/seed.sql` dosyasını çalıştır (mevcut 6 yazı yayına girer).
4. **Project Settings → API** sayfasından `Project URL` ve `anon public` anahtarını `.env.local` içine yaz.
5. **Authentication → URL Configuration**
   - Site URL: `https://alanadiniz.com` (geliştirirken `http://localhost:3000`)
   - Redirect URLs: `https://alanadiniz.com/auth/callback`, `http://localhost:3000/auth/callback`
6. **Authentication → Sign In / Providers → Email**: "Confirm email" açık kalsın.
7. **İlk admin**: sitede normal şekilde kayıt ol, e-postanı doğrula, sonra SQL Editor'de:
   ```sql
   update public.profiles set rol = 'admin'
   where id = (select id from auth.users where email = 'senin@epostan.com');
   ```
   Sonraki adminleri panelden (Admin → Kullanıcılar → "Admin yap") atayabilirsin.

### E-posta şablonları (Türkçe)

**Authentication → Emails → Templates** altında:

*Confirm signup* — Konu: `Kamyon Arkası Yazıları hesabını doğrula`
```html
<h2>Hoş geldin!</h2>
<p>Hesabını açmak için aşağıdaki bağlantıya tıkla:</p>
<p><a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email&sonra=/hesap">E-postamı doğrula</a></p>
<p>Bu kaydı sen yapmadıysan bu e-postayı yok sayabilirsin.</p>
```

*Reset password* — Konu: `Şifre yenileme`
```html
<h2>Şifreni yenile</h2>
<p>Yeni şifre belirlemek için tıkla:</p>
<p><a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery">Şifremi yenile</a></p>
<p>Bu isteği sen yapmadıysan bu e-postayı yok sayabilirsin.</p>
```

### Yayına almadan önce: e-posta gönderimi

Supabase'in yerleşik e-posta servisi **saatte yalnızca birkaç e-posta** gönderir ve sadece test içindir. Türkiye'ye açmadan önce
**Authentication → Emails → SMTP Settings** altından kendi SMTP'ni bağla (ör. [Resend](https://resend.com), Brevo, Amazon SES) ve
alan adının SPF/DKIM kayıtlarını ekle. Aksi halde kayıt e-postaları gelmez.

### Yayına alma (Vercel)

Vercel'de projeyi içe aktar, ortam değişkenlerini (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`) ekle.
`gizlilik` sayfasındaki `[İLETİŞİM E-POSTASI]` ve veri sorumlusu bilgilerini doldur.

## Özellikler

- **Görsel büyütme**: kart köşesindeki büyüteç ya da detay sayfasında fotoğrafa tıklama → tam ekran; tekerlek / +− / çift tık ile yakınlaştırma, sürükleme, mobilde iki parmak.
- **Üyelik**: e-posta + şifre ile kayıt, e-posta doğrulama, giriş, şifre sıfırlama, `/hesap` (gönderilerim + favorilerim).
- **Kullanıcı**: fotoğraf gönderme (admin onayına düşer), beğeni, favori, yorum (dakikada en fazla 3, günde en fazla 10 gönderi).
- **Admin** (`/admin`): istatistikler, bekleyen gönderileri düzeltip onaylama/reddetme, yazı ekle/düzenle/sil/fotoğraf değiştir, kullanıcı engelle/admin yap, yorum gizle/sil.

## Yapı

- `src/app` — sayfalar (`yazi/[slug]`, `yazi-gonder`, `giris`, `kayit`, `hesap`, `admin/**`, `auth/callback`) ve `actions/` (sunucu işlemleri)
- `src/components` — arayüz bileşenleri (`Lightbox`, `FotoBuyut`, `Comments`, `admin/*` …)
- `src/lib/data` — veri okuma (Supabase ya da örnek veri)
- `src/lib/supabase` — Supabase istemcileri
- `src/middleware.ts` — oturum yenileme, `/admin` ve `/hesap` koruması
- `supabase/` — veritabanı şeması ve başlangıç verisi
