-- =============================================================================
-- UChat APK Release Manager & Public Latest APK Download Migration
-- Bucket: uchat-media (paths: releases/uchat-latest.apk & releases/uchat-v*-b*.apk)
-- Table:  public.app_releases
-- =============================================================================

-- 1. Schema-safe Admin check helper
-- Matches profile.is_admin === true OR lower(username_lower / username) === 'uchat'
-- Uses to_jsonb(p) so it NEVER fails even if optional columns differ in public.profiles.
create or replace function public.is_uchat_admin()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_is_admin boolean := false;
  v_jwt_meta jsonb;
begin
  if v_uid is null then
    return false;
  end if;

  -- Check public.profiles safely via JSONB projection
  begin
    select exists (
      select 1
      from public.profiles p
      where (
        (to_jsonb(p)->>'id') = v_uid::text
        or (to_jsonb(p)->>'user_id') = v_uid::text
      )
      and (
        coalesce((to_jsonb(p)->>'is_admin')::boolean, false) = true
        or lower(coalesce(to_jsonb(p)->>'username_lower', to_jsonb(p)->>'username', '')) = 'uchat'
      )
    ) into v_is_admin;
  exception
    when undefined_table then
      v_is_admin := false;
  end;

  if coalesce(v_is_admin, false) then
    return true;
  end if;

  -- Fallback check on auth JWT metadata (if admin flag or username is stored in user_metadata)
  v_jwt_meta := coalesce(auth.jwt()->'user_metadata', '{}'::jsonb);
  if coalesce((v_jwt_meta->>'is_admin')::boolean, false) = true
     or lower(coalesce(v_jwt_meta->>'username_lower', v_jwt_meta->>'username', '')) = 'uchat'
  then
    return true;
  end if;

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

drop policy if exists "Public can read app_releases" on public.app_releases;
create policy "Public can read app_releases"
  on public.app_releases
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert app_releases" on public.app_releases;
create policy "Admins can insert app_releases"
  on public.app_releases
  for insert
  to authenticated
  with check (public.is_uchat_admin());

drop policy if exists "Admins can update app_releases" on public.app_releases;
create policy "Admins can update app_releases"
  on public.app_releases
  for update
  to authenticated
  using (public.is_uchat_admin())
  with check (public.is_uchat_admin());

drop policy if exists "Admins can delete app_releases" on public.app_releases;
create policy "Admins can delete app_releases"
  on public.app_releases
  for delete
  to authenticated
  using (public.is_uchat_admin());

grant select on public.app_releases to anon, authenticated;
grant insert, update, delete on public.app_releases to authenticated;

-- 4. Supabase Storage Bucket & Policies for uchat-media under 'releases/%'
-- Ensure public bucket 'uchat-media' allows APK MIME types and large APK file sizes
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('uchat-media', 'uchat-media', true, 262144000, null)
on conflict (id) do update
  set public = true,
      file_size_limit = greatest(coalesce(storage.buckets.file_size_limit, 0), 262144000),
      allowed_mime_types = null;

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

-- Admin DELETE permission on releases/% (required by Storage upsert/replace operations)
drop policy if exists "Admins can delete APK releases" on storage.objects;
create policy "Admins can delete APK releases"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'uchat-media'
    and name like 'releases/%'
    and public.is_uchat_admin()
  );

-- 5. Protect releases/% inside uchat-media from Chat Media Cleanup RPCs
-- Automated cleanup jobs / non-admin RPCs have auth.uid() = NULL (or non-admin),
-- so they are blocked from ever deleting releases/%. Authenticated admins using upsert: true remain allowed.
create or replace function public.protect_uchat_release_apks()
returns trigger
language plpgsql
as $$
begin
  if old.bucket_id = 'uchat-media'
     and old.name like 'releases/%'
     and not public.is_uchat_admin()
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

-- NOTE for existing Chat Media Cleanup RPCs:
-- Always include `AND name NOT LIKE 'releases/%'` when pruning storage.objects.
