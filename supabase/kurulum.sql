-- Kudici Teklif: ortak veritabanı kurulumu.
-- Supabase > SQL Editor > New query: bu dosyanın tamamını yapıştırıp "Run" deyin. Tekrar çalıştırmak zararsızdır.
--
-- Yetkiler:
--   Yönetici : her şeyi görür ve değiştirir (tüm kullanıcıların teklifleri dahil).
--   Kullanıcı: ayarları, ürünleri, müşterileri görür; yalnızca KENDİ tekliflerini görür/değiştirir; müşteri ekleyebilir.

create extension if not exists pgcrypto with schema extensions;

-- ---------- Tablolar ----------
create table if not exists public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  name text,
  role text not null default 'user' check (role in ('admin','user')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.docs(
  col text not null,
  id text not null,
  data jsonb not null,
  owner uuid default auth.uid() references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (col, id)
);
create table if not exists public.counters(key text primary key, n int not null default 0);

-- ---------- Yardımcılar ----------
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and active
$$;

-- Kaydı ilk oluşturan (Hazırlayan) sonradan değişmez.
create or replace function public.docs_touch() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  if tg_op = 'UPDATE' then new.owner := old.owner; end if;
  return new;
end $$;
drop trigger if exists docs_touch on public.docs;
create trigger docs_touch before insert or update on public.docs for each row execute function public.docs_touch();

-- ---------- Erişim kuralları (RLS) ----------
alter table public.profiles enable row level security;
alter table public.docs enable row level security;
alter table public.counters enable row level security;

revoke all on public.profiles, public.docs, public.counters from anon;
revoke all on public.counters from authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.docs to authenticated;

drop policy if exists p_sel on public.profiles;
create policy p_sel on public.profiles for select to authenticated using (public.my_role() is not null);
drop policy if exists p_upd on public.profiles;
create policy p_upd on public.profiles for update to authenticated
  using (public.my_role() = 'admin') with check (public.my_role() = 'admin');

drop policy if exists d_sel on public.docs;
create policy d_sel on public.docs for select to authenticated using (
  public.my_role() = 'admin'
  or (public.my_role() = 'user' and (col <> 'quotes' or owner = auth.uid())));
drop policy if exists d_ins on public.docs;
create policy d_ins on public.docs for insert to authenticated with check (
  public.my_role() = 'admin'
  or (public.my_role() = 'user' and (col = 'customers' or (col = 'quotes' and owner = auth.uid()))));
drop policy if exists d_upd on public.docs;
create policy d_upd on public.docs for update to authenticated
  using (public.my_role() = 'admin'
    or (public.my_role() = 'user' and (col = 'customers' or (col = 'quotes' and owner = auth.uid()))))
  with check (public.my_role() is not null);
drop policy if exists d_del on public.docs;
create policy d_del on public.docs for delete to authenticated using (
  public.my_role() = 'admin'
  or (public.my_role() = 'user' and (col = 'customers' or (col = 'quotes' and owner = auth.uid()))));

-- ---------- Teklif numarası (KP-2026-0001 ...) ----------
create or replace function public.next_no(p_key text) returns int
language plpgsql security definer set search_path = public as $$
declare v int;
begin
  if public.my_role() is null then raise exception 'Yetkisiz'; end if;
  insert into public.counters(key, n) values (p_key, 1)
    on conflict (key) do update set n = public.counters.n + 1
    returning n into v;
  return v;
end $$;

-- ---------- Kullanıcı yönetimi (giriş adı: kullanıcıadı@kudici-teklif.app) ----------
create or replace function public._kudici_user_create(p_username text, p_password text, p_name text, p_role text) returns uuid
language plpgsql security definer set search_path = public, extensions, auth as $$
declare
  v_id uuid := gen_random_uuid();
  v_u text := lower(trim(p_username));
  v_mail text := lower(trim(p_username)) || '@kudici-teklif.app';
begin
  if v_u !~ '^[a-z0-9._-]{3,30}$' then raise exception 'Geçersiz kullanıcı adı'; end if;
  if length(p_password) < 6 then raise exception 'Şifre en az 6 karakter olmalı'; end if;
  if p_role not in ('admin', 'user') then raise exception 'Geçersiz yetki'; end if;
  if exists (select 1 from public.profiles where username = v_u) or exists (select 1 from auth.users where email = v_mail)
    then raise exception 'Bu kullanıcı adı zaten var'; end if;
  insert into auth.users(instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    email_change_token_current, phone_change, phone_change_token, reauthentication_token)
  values ('00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_mail,
    extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', '{}', now(), now(),
    '', '', '', '', '', '', '', '');
  insert into auth.identities(id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), v_id::text, v_id,
    jsonb_build_object('sub', v_id::text, 'email', v_mail, 'email_verified', true), 'email', now(), now(), now());
  insert into public.profiles(id, username, name, role)
  values (v_id, v_u, coalesce(nullif(trim(p_name), ''), v_u), p_role);
  return v_id;
end $$;

create or replace function public.admin_create_user(p_username text, p_password text, p_name text, p_role text) returns uuid
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() is distinct from 'admin' then raise exception 'Bu işlem için yönetici olmalısınız'; end if;
  return public._kudici_user_create(p_username, p_password, p_name, p_role);
end $$;

create or replace function public.admin_set_password(p_user uuid, p_password text) returns void
language plpgsql security definer set search_path = public, extensions, auth as $$
begin
  if public.my_role() is distinct from 'admin' then raise exception 'Bu işlem için yönetici olmalısınız'; end if;
  if length(p_password) < 6 then raise exception 'Şifre en az 6 karakter olmalı'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now()
    where id = p_user;
end $$;

create or replace function public.admin_delete_user(p_user uuid) returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if public.my_role() is distinct from 'admin' then raise exception 'Bu işlem için yönetici olmalısınız'; end if;
  if p_user = auth.uid() then raise exception 'Kendinizi silemezsiniz'; end if;
  -- Teklifleri silinmez; "Hazırlayan" bilgisi boşalır, yönetici görmeye devam eder.
  delete from auth.users where id = p_user;
end $$;

revoke all on function public._kudici_user_create(text, text, text, text) from public, anon, authenticated;
revoke all on function public.admin_create_user(text, text, text, text), public.admin_set_password(uuid, text),
  public.admin_delete_user(uuid), public.next_no(text), public.my_role() from public, anon;
grant execute on function public.admin_create_user(text, text, text, text), public.admin_set_password(uuid, text),
  public.admin_delete_user(uuid), public.next_no(text), public.my_role() to authenticated;

-- ---------- İlk yönetici (yalnızca hiç kullanıcı yoksa): admin / Ad5494 ----------
-- İlk girişten sonra programda Ayarlar > Hesabım > Şifremi değiştir ile değiştirin.
do $$ begin
  if not exists (select 1 from public.profiles) then
    perform public._kudici_user_create('admin', 'Ad5494', 'Yönetici', 'admin');
  end if;
end $$;
