-- =============================================================================
-- UChat APK Publish/Unpublish Toggle & Delete APK SQL RPCs
-- Safe to run multiple times in Supabase SQL Editor.
-- =============================================================================

-- 1. Add is_published visibility column (defaults to true so current live APK stays visible)
ALTER TABLE public.app_releases
  ADD COLUMN IF NOT EXISTS is_published boolean NOT NULL DEFAULT true;

-- 2. Internal admin-token verifier that reuses your existing uchat_admin_publish_apk_release auth check
--    Rolls back its dummy subtransaction cleanly so public.app_releases is never mutated on read.
CREATE OR REPLACE FUNCTION public._uchat_verify_admin_via_publish_rpc()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  BEGIN
    PERFORM public.uchat_admin_publish_apk_release(
      p_version_name => '__auth_check__',
      p_build_number => 1,
      p_file_name => '__auth_check__.apk',
      p_file_size_bytes => 1,
      p_download_url => 'https://uchatsocial.pages.dev/__auth_check__',
      p_storage_path => 'releases/__auth_check__.apk',
      p_release_notes => ''
    );
    RAISE EXCEPTION '__UCHAT_ADMIN_VERIFIED__' USING ERRCODE = 'P0009';
  EXCEPTION
    WHEN SQLSTATE 'P0009' THEN
      RETURN;
  END;
END;
$$;

REVOKE ALL ON FUNCTION public._uchat_verify_admin_via_publish_rpc() FROM PUBLIC, anon, authenticated;

-- 3. Update public uchat_get_latest_apk_release to hide the APK whenever is_published = false or deleted
CREATE OR REPLACE FUNCTION public.uchat_get_latest_apk_release()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.app_releases%ROWTYPE;
BEGIN
  SELECT *
  INTO v_row
  FROM public.app_releases
  WHERE COALESCE(is_published, true) = true
    AND COALESCE(TRIM(download_url), '') <> ''
  ORDER BY (CASE WHEN id = 'latest' THEN 0 ELSE 1 END), updated_at DESC NULLS LAST
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  RETURN jsonb_build_object(
    'version_name', v_row.version_name,
    'build_number', v_row.build_number,
    'file_name', COALESCE(NULLIF(TRIM(v_row.file_name), ''), 'uchat-latest.apk'),
    'file_size_bytes', COALESCE(v_row.file_size_bytes, 0),
    'download_url', v_row.download_url,
    'storage_path', COALESCE(NULLIF(TRIM(v_row.storage_path), ''), 'releases/uchat-latest.apk'),
    'release_notes', COALESCE(v_row.release_notes, ''),
    'updated_at', v_row.updated_at,
    'is_published', COALESCE(v_row.is_published, true)
  );
END;
$$;

-- 4. Admin-only: fetch current APK release even while unpublished (hidden from public)
CREATE OR REPLACE FUNCTION public.uchat_admin_get_apk_release()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.app_releases%ROWTYPE;
BEGIN
  PERFORM public._uchat_verify_admin_via_publish_rpc();

  SELECT *
  INTO v_row
  FROM public.app_releases
  WHERE COALESCE(TRIM(download_url), '') <> ''
  ORDER BY (CASE WHEN id = 'latest' THEN 0 ELSE 1 END), updated_at DESC NULLS LAST
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  RETURN jsonb_build_object(
    'version_name', v_row.version_name,
    'build_number', v_row.build_number,
    'file_name', COALESCE(NULLIF(TRIM(v_row.file_name), ''), 'uchat-latest.apk'),
    'file_size_bytes', COALESCE(v_row.file_size_bytes, 0),
    'download_url', v_row.download_url,
    'storage_path', COALESCE(NULLIF(TRIM(v_row.storage_path), ''), 'releases/uchat-latest.apk'),
    'release_notes', COALESCE(v_row.release_notes, ''),
    'updated_at', v_row.updated_at,
    'is_published', COALESCE(v_row.is_published, true)
  );
END;
$$;

-- 5. Admin-only: toggle APK publish/unpublish (makes Download UChat visible or invisible site-wide)
CREATE OR REPLACE FUNCTION public.uchat_admin_set_apk_published(p_is_published boolean)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.app_releases%ROWTYPE;
BEGIN
  PERFORM public._uchat_verify_admin_via_publish_rpc();

  UPDATE public.app_releases
  SET is_published = COALESCE(p_is_published, false),
      updated_at = now()
  WHERE id = 'latest'
     OR COALESCE(TRIM(download_url), '') <> '';

  SELECT *
  INTO v_row
  FROM public.app_releases
  WHERE COALESCE(TRIM(download_url), '') <> ''
  ORDER BY (CASE WHEN id = 'latest' THEN 0 ELSE 1 END), updated_at DESC NULLS LAST
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  RETURN jsonb_build_object(
    'version_name', v_row.version_name,
    'build_number', v_row.build_number,
    'file_name', COALESCE(NULLIF(TRIM(v_row.file_name), ''), 'uchat-latest.apk'),
    'file_size_bytes', COALESCE(v_row.file_size_bytes, 0),
    'download_url', v_row.download_url,
    'storage_path', COALESCE(NULLIF(TRIM(v_row.storage_path), ''), 'releases/uchat-latest.apk'),
    'release_notes', COALESCE(v_row.release_notes, ''),
    'updated_at', v_row.updated_at,
    'is_published', COALESCE(v_row.is_published, true)
  );
END;
$$;

-- 6. Admin-only: completely delete uploaded APK release record(s)
CREATE OR REPLACE FUNCTION public.uchat_admin_delete_apk_release()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public._uchat_verify_admin_via_publish_rpc();

  DELETE FROM public.app_releases;

  RETURN jsonb_build_object('ok', true);
END;
$$;

GRANT EXECUTE ON FUNCTION public.uchat_get_latest_apk_release() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.uchat_admin_get_apk_release() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.uchat_admin_set_apk_published(boolean) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.uchat_admin_delete_apk_release() TO anon, authenticated;
