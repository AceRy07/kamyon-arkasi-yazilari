-- Mevcut 6 fotoğraflı yazıyı veritabanına ekler (fotoğraflar sitenin public/yazilar klasöründen sunulur).
insert into public.posts (slug, baslik, kategori, gonderen_ad, foto_path, durum, created_at, yayin_tarihi) values
  ('kaplan-kotunlerin-fikirleri', 'Kaplan kötünlerin fikirleri yüzünden uykusunu kaçırmaz', 'Felsefe', 'Anonim', '/yazilar/1.jpg', 'yayinda', '2026-11-06', '2026-11-06'),
  ('dogarken-kulagima-3-kere', 'Doğarken kulağıma 3 kere borç borç borç diye mi fısıldadılar bitmiyor', 'Esprili', 'Anonim', '/yazilar/2.jpg', 'yayinda', '2026-11-07', '2026-11-07'),
  ('elegi-eledik', 'Eleği eledik, düşen düştü, kalan dostlara selam olsun', 'Diğer', 'Anonim', '/yazilar/3.jpg', 'yayinda', '2026-11-08', '2026-11-08'),
  ('zaten-dunyaya-gelmeye-gelmedik-mi', 'Zaten dünyaya gelmeye gelmedik mi?', 'Esprili', 'Anonim', '/yazilar/4.jpg', 'yayinda', '2026-11-09', '2026-11-09'),
  ('sen-gozlerime-esir', 'Sen gözlerime esir, bense kahkahalarına müptelayım', 'Aşk', 'Anonim', '/yazilar/5.jpg', 'yayinda', '2026-11-10', '2026-11-10'),
  ('isi-dusen-sirinleri', 'İşi düşen şirinleri, işi biten gargameli oynuyor', 'Esprili', 'Anonim', '/yazilar/6.jpg', 'yayinda', '2026-11-11', '2026-11-11')
on conflict (slug) do nothing;
