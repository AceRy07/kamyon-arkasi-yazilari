-- Kamyon Arkası Yazıları — ilk şema
-- Supabase SQL Editor'de bir kez çalıştırın (ya da `supabase db push`).

-- ───────────── Profiller ─────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  kullanici_adi text not null unique check (kullanici_adi ~ '^[a-zA-Z0-9_.çğıöşüÇĞİÖŞÜ]{3,24}$'),
  rol text not null default 'user' check (rol in ('user', 'admin')),
  engelli boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and rol = 'admin' and not engelli);
$$;

create or replace function public.aktif_kullanici()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and not engelli);
$$;

-- Yeni kayıtta profil oluştur (kullanıcı adı kayıt formundan gelir)
create or replace function public.yeni_kullanici()
returns trigger language plpgsql security definer set search_path = public as $$
declare ad text := coalesce(nullif(new.raw_user_meta_data ->> 'kullanici_adi', ''), 'kullanici' || substr(replace(new.id::text, '-', ''), 1, 8));
begin
  if exists (select 1 from public.profiles where lower(kullanici_adi) = lower(ad)) then
    ad := left(ad, 18) || '_' || substr(replace(new.id::text, '-', ''), 1, 5);
  end if;
  insert into public.profiles (id, kullanici_adi) values (new.id, ad);
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.yeni_kullanici();

-- Kullanıcı kendi rolünü / engel durumunu değiştiremesin
create or replace function public.profil_koru()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() boşsa (SQL editörü / servis rolü) kısıt uygulanmaz; ilk admin bu yolla atanır.
  if auth.uid() is not null and not public.is_admin() and (new.rol is distinct from old.rol or new.engelli is distinct from old.engelli) then
    raise exception 'Yetkisiz işlem';
  end if;
  return new;
end;
$$;
create trigger profil_koru before update on public.profiles for each row execute function public.profil_koru();

alter table public.profiles enable row level security;
create policy "profiller herkese açık" on public.profiles for select using (true);
create policy "kendi profilini düzenler" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "admin profilleri düzenler" on public.profiles for update using (public.is_admin());

-- Kullanıcı adı müsait mi? (kayıt formu için)
create or replace function public.kullanici_adi_musait(ad text)
returns boolean language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.profiles where lower(kullanici_adi) = lower(ad));
$$;

-- ───────────── Yazılar ─────────────
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  baslik text not null check (char_length(baslik) between 3 and 140),
  kategori text not null check (kategori in ('Aşk', 'Anne-Baba', 'Esprili', 'Gurbet', 'Felsefe', 'Yol', 'Diğer')),
  konum text check (char_length(konum) <= 80),
  gonderen_id uuid references public.profiles (id) on delete set null,
  gonderen_ad text not null default 'Anonim' check (char_length(gonderen_ad) <= 40),
  foto_path text,
  durum text not null default 'beklemede' check (durum in ('beklemede', 'yayinda', 'reddedildi')),
  red_nedeni text,
  created_at timestamptz not null default now(),
  yayin_tarihi timestamptz
);
create index posts_durum_tarih on public.posts (durum, yayin_tarihi desc);

alter table public.posts enable row level security;
create policy "yayındakiler herkese açık" on public.posts for select using (durum = 'yayinda');
create policy "kendi gönderilerini görür" on public.posts for select using (gonderen_id = auth.uid());
create policy "admin hepsini görür" on public.posts for select using (public.is_admin());
create policy "kullanıcı gönderi yapar" on public.posts for insert
  with check (gonderen_id = auth.uid() and durum = 'beklemede' and slug is null and public.aktif_kullanici());
create policy "admin ekler" on public.posts for insert with check (public.is_admin());
create policy "admin düzenler" on public.posts for update using (public.is_admin());
create policy "admin siler" on public.posts for delete using (public.is_admin());

-- Spam: kullanıcı başına günde en fazla 10 gönderi
create or replace function public.gonderi_sinir()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() and (select count(*) from public.posts where gonderen_id = new.gonderen_id and created_at > now() - interval '1 day') >= 10 then
    raise exception 'Günlük gönderi sınırına ulaştın, yarın tekrar dene.';
  end if;
  return new;
end;
$$;
create trigger gonderi_sinir before insert on public.posts for each row execute function public.gonderi_sinir();

-- ───────────── Beğeni ve favori ─────────────
create table public.likes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
create index likes_post on public.likes (post_id);
alter table public.likes enable row level security;
create policy "beğeniler herkese açık" on public.likes for select using (true);
create policy "kendi beğenisini ekler" on public.likes for insert with check (user_id = auth.uid() and public.aktif_kullanici());
create policy "kendi beğenisini siler" on public.likes for delete using (user_id = auth.uid());

create table public.favorites (
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
alter table public.favorites enable row level security;
create policy "kendi favorilerini görür" on public.favorites for select using (user_id = auth.uid());
create policy "kendi favorisini ekler" on public.favorites for insert with check (user_id = auth.uid() and public.aktif_kullanici());
create policy "kendi favorisini siler" on public.favorites for delete using (user_id = auth.uid());

-- ───────────── Yorumlar ─────────────
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  metin text not null check (char_length(metin) between 2 and 500),
  durum text not null default 'yayinda' check (durum in ('yayinda', 'gizli')),
  created_at timestamptz not null default now()
);
create index comments_post on public.comments (post_id, created_at);
alter table public.comments enable row level security;
create policy "görünür yorumlar herkese açık" on public.comments for select using (durum = 'yayinda');
create policy "admin tüm yorumları görür" on public.comments for select using (public.is_admin());
create policy "kullanıcı yorum yazar" on public.comments for insert
  with check (user_id = auth.uid() and durum = 'yayinda' and public.aktif_kullanici()
              and exists (select 1 from public.posts p where p.id = post_id and p.durum = 'yayinda'));
create policy "kendi yorumunu siler" on public.comments for delete using (user_id = auth.uid());
create policy "admin yorum siler" on public.comments for delete using (public.is_admin());
create policy "admin yorum gizler" on public.comments for update using (public.is_admin());

-- Spam: dakikada en fazla 3 yorum
create or replace function public.yorum_sinir()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.comments where user_id = new.user_id and created_at > now() - interval '1 minute') >= 3 then
    raise exception 'Çok hızlı yorum yapıyorsun, biraz bekle.';
  end if;
  return new;
end;
$$;
create trigger yorum_sinir before insert on public.comments for each row execute function public.yorum_sinir();

-- ───────────── Sayılı görünüm ─────────────
create view public.posts_with_counts with (security_invoker = true) as
select p.*,
  (select count(*) from public.likes l where l.post_id = p.id)::int as begeni,
  (select count(*) from public.comments c where c.post_id = p.id and c.durum = 'yayinda')::int as yorum
from public.posts p;

-- ───────────── Admin: kullanıcı listesi (e-postalarla) ─────────────
create or replace function public.admin_kullanici_listesi()
returns table (id uuid, email text, kullanici_adi text, rol text, engelli boolean, created_at timestamptz, email_onayli boolean, gonderi int, yorum int)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Yetkisiz'; end if;
  return query
    select pr.id, u.email::text, pr.kullanici_adi, pr.rol, pr.engelli, pr.created_at, u.email_confirmed_at is not null,
      (select count(*) from public.posts p where p.gonderen_id = pr.id)::int,
      (select count(*) from public.comments c where c.user_id = pr.id)::int
    from public.profiles pr join auth.users u on u.id = pr.id
    order by pr.created_at desc;
end;
$$;

-- ───────────── Fotoğraf deposu ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('yazilar', 'yazilar', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "kullanıcı kendi klasörüne yükler" on storage.objects for insert to authenticated
  with check (bucket_id = 'yazilar' and (storage.foldername(name))[1] = auth.uid()::text and public.aktif_kullanici());
create policy "admin yükler" on storage.objects for insert to authenticated
  with check (bucket_id = 'yazilar' and public.is_admin());
create policy "admin siler" on storage.objects for delete to authenticated
  using (bucket_id = 'yazilar' and public.is_admin());
