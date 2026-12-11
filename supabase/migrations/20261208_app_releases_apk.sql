-- =============================================================================
-- UChat APK Release Manager, Username Login Resolver & First-Device Admin Lock
-- Bucket: uchat-media (paths: releases/uchat-latest.apk & releases/uchat-v*-b*.apk)
-- Tables: public.app_releases, public.admin_device_lock
-- =============================================================================

-- 1. Schema-safe Admin check helper
-- Matches profile.is_admin === true OR profile.role === 'admin' OR lower(username_lower / username) === 'uchat'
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
        or lower(coalesce(to_jsonb(p)->>'role', '')) = 'admin'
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

  v_jwt_meta := coalesce(auth.jwt()->'user_metadata', '{}'::jsonb);
  if coalesce((v_jwt_meta->>'is_admin')::boolean, false) = true
     or lower(coalesce(v_jwt_meta->>'role', '')) = 'admin'
     or lower(coalesce(v_jwt_meta->>'username_lower', v_jwt_meta->>'username', '')) = 'uchat'
  then
    return true;
  end if;

  return false;
end;
$$;

grant execute on function public.is_uchat_admin() to authenticated;

-- 2. Resolve Admin Username -> Supabase Auth Email(s)
-- Returns all matching auth.users emails belonging to admin accounts (is_admin = true, role = 'admin', or username = 'uchat').
create or replace function public.resolve_uchat_admin_emails(p_identifier text)
returns text[]
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_clean text := lower(trim(coalesce(p_identifier, '')));
  v_handle text;
  v_emails text[] := '{}';
  v_profile_emails text[] := '{}';
  v_auth_emails text[] := '{}';
begin
  if v_clean = '' then
    return v_emails;
  end if;

  if position('@' in v_clean) > 1 then
    return array[v_clean];
  end if;

  v_handle := ltrim(v_clean, '@');

  -- 1) Matching admin profiles joined with auth.users
  begin
    select coalesce(array_agg(distinct lower(u.email)), '{}')
    into v_profile_emails
    from public.profiles p
    join auth.users u
      on u.id::text = (to_jsonb(p)->>'id')
      or u.id::text = (to_jsonb(p)->>'user_id')
    where u.email is not null
      and (
        lower(coalesce(to_jsonb(p)->>'username_lower', '')) = v_handle
        or lower(coalesce(to_jsonb(p)->>'username', '')) = v_handle
      )
      and (
        coalesce((to_jsonb(p)->>'is_admin')::boolean, false) = true
        or lower(coalesce(to_jsonb(p)->>'role', '')) = 'admin'
        or lower(coalesce(to_jsonb(p)->>'username_lower', to_jsonb(p)->>'username', '')) = 'uchat'
      );
  exception
    when undefined_table then
      v_profile_emails := '{}';
  end;

  -- 2) Matching auth.users rows by metadata or email prefix
  select coalesce(array_agg(distinct lower(u.email)), '{}')
  into v_auth_emails
  from auth.users u
  where u.email is not null
    and (
      lower(coalesce(u.raw_user_meta_data->>'username_lower', u.raw_user_meta_data->>'username', '')) = v_handle
      or split_part(lower(u.email), '@', 1) = v_handle
    )
    and (
      coalesce((u.raw_user_meta_data->>'is_admin')::boolean, false) = true
      or lower(coalesce(u.raw_user_meta_data->>'role', '')) = 'admin'
      or v_handle = 'uchat'
    );

  select coalesce(array_agg(distinct e), '{}')
  into v_emails
  from unnest(v_profile_emails || v_auth_emails) as e
  where coalesce(e, '') <> '';

  return v_emails;
end;
$$;

create or replace function public.resolve_uchat_admin_email(p_identifier text)
returns text
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_emails text[];
begin
  v_emails := public.resolve_uchat_admin_emails(p_identifier);
  if array_length(v_emails, 1) >= 1 then
    return v_emails[1];
  end if;
  return null;
end;
$$;

grant execute on function public.resolve_uchat_admin_emails(text) to anon, authenticated;
grant execute on function public.resolve_uchat_admin_email(text) to anon, authenticated;

-- 3. First-Device Admin Lock Table & RPCs
-- Registers the very first device where the admin logs in.
-- Any other device visiting /admin receives allowed = false -> renders "No page found".
-- (To reset device lock in the future, run: DELETE FROM public.admin_device_lock;)
create table if not exists public.admin_device_lock (
  id integer primary key default 1 check (id = 1),
  device_token_hash text not null,
  registered_by uuid references auth.users(id) on delete set null,
  device_label text,
  registered_at timestamptz not null default now()
);

alter table public.admin_device_lock enable row level security;

-- Lock down direct table access completely; interact only via SECURITY DEFINER RPCs
revoke all on public.admin_device_lock from anon, authenticated;

create or replace function public.check_admin_device_access(p_device_hash text default '')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_registered_hash text;
begin
  select device_token_hash
  into v_registered_hash
  from public.admin_device_lock
  where id = 1;

  -- No admin device registered yet -> allow first-time admin login
  if v_registered_hash is null then
    return jsonb_build_object('allowed', true, 'is_registered', false);
  end if;

  -- Registered device matches
  if coalesce(p_device_hash, '') <> '' and v_registered_hash = p_device_hash then
    return jsonb_build_object('allowed', true, 'is_registered', true);
  end if;

  -- Unregistered device -> deny access (frontend displays "No page found")
  return jsonb_build_object('allowed', false, 'is_registered', true);
end;
$$;

create or replace function public.register_admin_device(
  p_device_hash text,
  p_device_label text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing_hash text;
begin
  if not public.is_uchat_admin() then
    return jsonb_build_object('allowed', false, 'error', 'Not an admin account');
  end if;

  if coalesce(trim(p_device_hash), '') = '' then
    return jsonb_build_object('allowed', false, 'error', 'Missing device hash');
  end if;

  select device_token_hash
  into v_existing_hash
  from public.admin_device_lock
  where id = 1;

  if v_existing_hash is null then
    insert into public.admin_device_lock (id, device_token_hash, registered_by, device_label)
    values (1, trim(p_device_hash), auth.uid(), left(coalesce(p_device_label, ''), 200))
    on conflict (id) do nothing;

    select device_token_hash into v_existing_hash from public.admin_device_lock where id = 1;
    if v_existing_hash = trim(p_device_hash) then
      return jsonb_build_object('allowed', true, 'registered_now', true);
    else
      return jsonb_build_object('allowed', false, 'registered_now', false);
    end if;
  end if;

  if v_existing_hash = trim(p_device_hash) then
    return jsonb_build_object('allowed', true, 'registered_now', false);
  end if;

  return jsonb_build_object('allowed', false, 'registered_now', false);
end;
$$;

create or replace function public.reset_admin_device_lock()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_uchat_admin() then
    return jsonb_build_object('ok', false, 'error', 'Not an admin account');
  end if;

  delete from public.admin_device_lock;
  return jsonb_build_object('ok', true);
end;
$$;

grant execute on function public.check_admin_device_access(text) to anon, authenticated;
grant execute on function public.register_admin_device(text, text) to authenticated;
grant execute on function public.reset_admin_device_lock() to authenticated;

-- 4. Create public.app_releases table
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

-- 5. Enable RLS & Configure Policies on public.app_releases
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

-- 6. Supabase Storage Bucket & Policies for uchat-media under 'releases/%' (100 MB max upload limit)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('uchat-media', 'uchat-media', true, 104857600, null)
on conflict (id) do update
  set public = true,
      file_size_limit = 104857600,
      allowed_mime_types = null;

drop policy if exists "Public can download APK releases" on storage.objects;
create policy "Public can download APK releases"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'uchat-media'
    and name like 'releases/%'
  );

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

-- 7. Remove legacy BEFORE DELETE trigger on storage.objects (causes P0001 when Supabase Storage API deletes files as supabase_storage_admin)
-- Access control for releases/% is enforced by the RLS policies above.
drop trigger if exists trg_protect_uchat_release_apks on storage.objects;
drop function if exists public.protect_uchat_release_apks();
