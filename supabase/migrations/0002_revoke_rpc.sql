-- Tetikleyici fonksiyonları API'den (/rest/v1/rpc) çağrılamasın; tetikleyiciler yine çalışır.
revoke execute on function public.gonderi_sinir() from public, anon, authenticated;
revoke execute on function public.yorum_sinir() from public, anon, authenticated;
revoke execute on function public.profil_koru() from public, anon, authenticated;
revoke execute on function public.yeni_kullanici() from public, anon, authenticated;
-- Admin listesi yalnızca giriş yapmış kullanıcıya açık (fonksiyon içinde is_admin kontrolü var).
revoke execute on function public.admin_kullanici_listesi() from public, anon;
grant execute on function public.admin_kullanici_listesi() to authenticated;
