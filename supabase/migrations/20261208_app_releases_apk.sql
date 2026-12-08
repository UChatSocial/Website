-- =============================================================================
-- UChat APK Release Manager & Public Latest APK Download Migration
-- Bucket: uchat-media (paths: releases/uchat-latest.apk & releases/uchat-v*-b*.apk)
-- Table:  public.app_releases
-- =============================================================================

-- 1. Admin check helper (matches profile.is_admin === true OR username_lower === 'uchat')
create or replace function public.is_uchat_admin()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_is_admin boolean := false;
begin
  if auth.uid() is null then
    return false;
  end if;

  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and (
        coalesce(p.is_admin, false) = true
        or lower(coalesce(p.username_lower, p.username, '')) = 'uchat'
      )
  ) into v_is_admin;

  return coalesce(v_is_admin, false);
exception
  when undefined_table or undefined_column then
    return false;
end;
$$;

-- 2. Create public.app_releases table
create table if not exists public.app_releases (
  id uuid primary key default gen_random_uuid(),
  platform text not null default 'android',
  version_name text not null,
  build_number integer not null default 1,
  file_size_bytes bigint not null default 0,
  release_notes text default '',
  storage_path_latest text not null default 'releases/uchat-latest.apk',
  storage_path_archive text not null,
  download_url text not null,
  archive_url text,
  is_latest boolean not null default true,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_app_releases_latest
  on public.app_releases (platform, is_latest, updated_at desc);

-- Automatically refresh updated_at on row updates
create or replace function public.set_app_releases_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_app_releases_updated_at on public.app_releases;
create trigger trg_app_releases_updated_at
  before update on public.app_releases
  for each row
  execute function public.set_app_releases_updated_at();

-- 3. Enable RLS & Configure Policies on public.app_releases
alter table public.app_releases enable row level security;

-- Public Read (anyone on the landing page or web app can read latest APK metadata)
drop policy if exists "Public can read app_releases" on public.app_releases;
create policy "Public can read app_releases"
  on public.app_releases
  for select
  to anon, authenticated
  using (true);

-- Admin Insert
drop policy if exists "Admins can insert app_releases" on public.app_releases;
create policy "Admins can insert app_releases"
  on public.app_releases
  for insert
  to authenticated
  with check (public.is_uchat_admin());

-- Admin Update
drop policy if exists "Admins can update app_releases" on public.app_releases;
create policy "Admins can update app_releases"
  on public.app_releases
  for update
  to authenticated
  using (public.is_uchat_admin())
  with check (public.is_uchat_admin());

-- Admin Delete
drop policy if exists "Admins can delete app_releases" on public.app_releases;
create policy "Admins can delete app_releases"
  on public.app_releases
  for delete
  to authenticated
  using (public.is_uchat_admin());

grant select on public.app_releases to anon, authenticated;
grant insert, update, delete on public.app_releases to authenticated;

-- 4. Supabase Storage Policies for uchat-media bucket under 'releases/%'
-- Ensure public bucket 'uchat-media' exists and allows large APK uploads
insert into storage.buckets (id, name, public)
values ('uchat-media', 'uchat-media', true)
on conflict (id) do update set public = true;

-- Public download access to releases/%
drop policy if exists "Public can download APK releases" on storage.objects;
create policy "Public can download APK releases"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'uchat-media'
    and name like 'releases/%'
  );

-- Admin upload (INSERT) to releases/%
drop policy if exists "Admins can upload APK releases" on storage.objects;
create policy "Admins can upload APK releases"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'uchat-media'
    and name like 'releases/%'
    and public.is_uchat_admin()
  );

-- Admin overwrite (UPDATE for upsert: true) to releases/%
drop policy if exists "Admins can overwrite APK releases" on storage.objects;
create policy "Admins can overwrite APK releases"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'uchat-media'
    and name like 'releases/%'
    and public.is_uchat_admin()
  )
  with check (
    bucket_id = 'uchat-media'
    and name like 'releases/%'
    and public.is_uchat_admin()
  );

-- 5. Protect releases/% inside uchat-media from Chat Media Cleanup RPCs
-- Any DELETE on storage.objects targeting bucket_id = 'uchat-media' and name LIKE 'releases/%'
-- is blocked unless 'uchat.allow_release_delete' is explicitly set to 'true' in the transaction.
create or replace function public.protect_uchat_release_apks()
returns trigger
language plpgsql
as $$
begin
  if old.bucket_id = 'uchat-media'
     and old.name like 'releases/%'
     and coalesce(current_setting('uchat.allow_release_delete', true), 'false') <> 'true'
  then
    raise exception 'Protected UChat APK release asset (%) cannot be deleted by automated cleanup RPCs.', old.name;
  end if;
  return old;
end;
$$;

drop trigger if exists trg_protect_uchat_release_apks on storage.objects;
create trigger trg_protect_uchat_release_apks
  before delete on storage.objects
  for each row
  execute function public.protect_uchat_release_apks();

-- NOTE for existing Chat Media Cleanup RPCs (e.g., cleanup_expired_chat_media):
-- Always include `AND name NOT LIKE 'releases/%'` in any storage.objects DELETE query:
--   DELETE FROM storage.objects
--   WHERE bucket_id = 'uchat-media'
--     AND name NOT LIKE 'releases/%'
--     AND created_at < now() - interval '30 days';
