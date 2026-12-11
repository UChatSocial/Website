-- =============================================================================
-- UChat Admin Device Lock Removal & R2 Release RPC Verification
-- Safe to run multiple times in Supabase SQL Editor.
-- =============================================================================

-- 1. Remove old first-device admin lock functions and table (allows /admin from any device)
DROP FUNCTION IF EXISTS public.check_admin_device_access(text);
DROP FUNCTION IF EXISTS public.register_admin_device(text, text);
DROP FUNCTION IF EXISTS public.reset_admin_device_lock();
DROP TABLE IF EXISTS public.admin_device_lock;

-- 2. Remove legacy storage delete-protection trigger if still present
DROP TRIGGER IF EXISTS trg_protect_uchat_release_apks ON storage.objects;
DROP FUNCTION IF EXISTS public.protect_uchat_release_apks();

-- 3. Ensure anon & authenticated roles can execute the deployed UChat RPCs
DO $$
DECLARE
  fn_record record;
BEGIN
  FOR fn_record IN
    SELECT p.oid::regprocedure AS fn_sig
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname IN (
        'uchat_public_profile_preview',
        'uchat_signin',
        'uchat_get_latest_apk_release',
        'uchat_admin_publish_apk_release'
      )
  LOOP
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO anon, authenticated', fn_record.fn_sig);
  END LOOP;
END;
$$;
