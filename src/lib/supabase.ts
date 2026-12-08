import { createClient, SupabaseClient } from '@supabase/supabase-js';

declare const __UCHAT_SUPABASE_URL__: string | undefined;
declare const __UCHAT_SUPABASE_ANON_KEY__: string | undefined;

export const UCHAT_MEDIA_BUCKET = 'uchat-media';
export const LATEST_APK_STORAGE_PATH = 'releases/uchat-latest.apk';
const ADMIN_DEVICE_TOKEN_KEY = 'uchat_admin_device_token_v1';

export interface AppReleaseRecord {
  id: string;
  platform: string;
  version_name: string;
  build_number: number;
  file_size_bytes: number;
  release_notes: string | null;
  storage_path_latest: string;
  storage_path_archive: string;
  download_url: string;
  archive_url: string | null;
  is_latest: boolean;
  uploaded_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserProfileRecord {
  id: string;
  user_id?: string | null;
  username?: string | null;
  username_lower?: string | null;
  display_name?: string | null;
  full_name?: string | null;
  email?: string | null;
  is_admin?: boolean | null;
}

function resolveRawSupabaseUrl(): string {
  const fromDefine =
    typeof __UCHAT_SUPABASE_URL__ === 'string' ? __UCHAT_SUPABASE_URL__ : '';
  const fromViteEnv =
    (import.meta.env?.VITE_SUPABASE_URL as string | undefined) || '';
  return (fromDefine || fromViteEnv).trim().replace(/\/+$/, '');
}

function resolveRawSupabaseAnonKey(): string {
  const fromDefine =
    typeof __UCHAT_SUPABASE_ANON_KEY__ === 'string'
      ? __UCHAT_SUPABASE_ANON_KEY__
      : '';
  const fromViteEnv =
    (import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined) || '';
  return (fromDefine || fromViteEnv).trim();
}

export const SUPABASE_URL = resolveRawSupabaseUrl();
export const SUPABASE_ANON_KEY = resolveRawSupabaseAnonKey();

export function isSupabaseConfigured(): boolean {
  return (
    Boolean(SUPABASE_URL) &&
    Boolean(SUPABASE_ANON_KEY) &&
    SUPABASE_URL.startsWith('http') &&
    !SUPABASE_URL.includes('YOUR_PROJECT_ID') &&
    !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY')
  );
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return cachedClient;
}

/**
 * Permanent public Supabase Storage direct APK download URL:
 * ${SUPABASE_URL}/storage/v1/object/public/uchat-media/releases/uchat-latest.apk
 */
export function getPermanentLatestApkUrl(customBaseUrl?: string): string {
  const base = (customBaseUrl ?? SUPABASE_URL).trim().replace(/\/+$/, '');
  if (!base || !base.startsWith('http') || base.includes('YOUR_PROJECT_ID')) {
    return '';
  }
  return `${base}/storage/v1/object/public/${UCHAT_MEDIA_BUCKET}/${LATEST_APK_STORAGE_PATH}`;
}

export function getVersionedArchivePath(
  versionName: string,
  buildNumber: number | string
): string {
  const cleanVer = versionName
    .trim()
    .replace(/^v/i, '')
    .replace(/[^a-zA-Z0-9._-]/g, '');
  const cleanBuild = String(buildNumber).trim().replace(/[^0-9]/g, '') || '1';
  return `releases/uchat-v${cleanVer}-b${cleanBuild}.apk`;
}

export function getVersionedArchiveApkUrl(
  versionName: string,
  buildNumber: number | string,
  customBaseUrl?: string
): string {
  const base = (customBaseUrl ?? SUPABASE_URL).trim().replace(/\/+$/, '');
  const archivePath = getVersionedArchivePath(versionName, buildNumber);
  if (!base || !base.startsWith('http') || base.includes('YOUR_PROJECT_ID')) {
    return '';
  }
  return `${base}/storage/v1/object/public/${UCHAT_MEDIA_BUCKET}/${archivePath}`;
}

export function isUChatAdminProfile(
  profile: UserProfileRecord | null | undefined
): boolean {
  if (!profile) return false;
  if (profile.is_admin === true) return true;
  const lower = (profile.username_lower || profile.username || '')
    .trim()
    .replace(/^@/, '')
    .toLowerCase();
  return lower === 'uchat';
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return '— MB';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) {
    return `${mb.toFixed(1)} MB`;
  }
  const kb = bytes / 1024;
  return `${Math.round(kb)} KB`;
}

export function formatReleaseDate(isoDate: string | null | undefined): string {
  if (!isoDate) return 'Latest build';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Latest build';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// =============================================================================
// First-Device Admin Lock Helpers
// =============================================================================

async function sha256Hex(value: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(value);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback if SubtleCrypto is unavailable
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}-${value.length}`;
}

export function getStoredAdminDeviceToken(): string | null {
  try {
    return window.localStorage.getItem(ADMIN_DEVICE_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function ensureAdminDeviceToken(): string {
  const existing = getStoredAdminDeviceToken();
  if (existing) return existing;

  const bytes = new Uint8Array(32);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const token = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  try {
    window.localStorage.setItem(ADMIN_DEVICE_TOKEN_KEY, token);
  } catch {
    // ignore storage quota errors
  }
  return token;
}

export async function checkAdminDeviceAccess(): Promise<{
  allowed: boolean;
  isRegistered: boolean;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { allowed: true, isRegistered: false };
  }

  const storedToken = getStoredAdminDeviceToken();
  const deviceHash = storedToken ? await sha256Hex(storedToken) : '';

  const { data, error } = await supabase.rpc('check_admin_device_access', {
    p_device_hash: deviceHash,
  });

  if (error || !data) {
    // If the RPC has not been created yet, allow first-time setup until migration is run
    return { allowed: true, isRegistered: false };
  }

  const res = data as { allowed?: boolean; is_registered?: boolean };
  return {
    allowed: res.allowed === true,
    isRegistered: res.is_registered === true,
  };
}

export async function registerCurrentAdminDevice(): Promise<{
  allowed: boolean;
  registeredNow: boolean;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { allowed: false, registeredNow: false };
  }

  const token = ensureAdminDeviceToken();
  const deviceHash = await sha256Hex(token);
  const label =
    typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 180) : '';

  const { data, error } = await supabase.rpc('register_admin_device', {
    p_device_hash: deviceHash,
    p_device_label: label,
  });

  if (error) {
    // If the RPC doesn't exist yet in Supabase, allow admin session after auth check
    if (
      error.message.includes('Could not find the function') ||
      error.code === 'PGRST202' ||
      error.code === '42883'
    ) {
      return { allowed: true, registeredNow: false };
    }
    return { allowed: false, registeredNow: false };
  }

  const res = (data || {}) as { allowed?: boolean; registered_now?: boolean };
  return {
    allowed: res.allowed === true,
    registeredNow: res.registered_now === true,
  };
}

export async function resolveAdminLoginEmails(
  rawIdentifier: string
): Promise<string[]> {
  const supabase = getSupabaseClient();
  const trimmed = rawIdentifier.trim();
  const isDirectEmail = trimmed.includes('@') && !trimmed.startsWith('@');

  if (isDirectEmail) {
    return [trimmed.toLowerCase()];
  }

  const handleClean = trimmed.replace(/^@/, '').toLowerCase();
  const candidates: string[] = [];

  if (supabase) {
    // 1. Authoritative SECURITY DEFINER RPC joining profiles + auth.users
    const rpcRes = await supabase.rpc('resolve_uchat_admin_email', {
      p_identifier: handleClean,
    });
    if (!rpcRes.error && typeof rpcRes.data === 'string' && rpcRes.data) {
      candidates.push(rpcRes.data.trim().toLowerCase());
    }

    // 2. Fallback: check public.profiles directly if readable
    const byLower = await supabase
      .from('profiles')
      .select('*')
      .eq('username_lower', handleClean)
      .limit(1)
      .maybeSingle();

    let matched = byLower.data as Record<string, unknown> | null;
    if (!matched) {
      const byUsername = await supabase
        .from('profiles')
        .select('*')
        .ilike('username', handleClean)
        .limit(1)
        .maybeSingle();
      matched = byUsername.data as Record<string, unknown> | null;
    }

    if (matched && typeof matched.email === 'string' && matched.email) {
      candidates.push(matched.email.trim().toLowerCase());
    }
  }

  // 3. Common UChat synthetic email patterns
  candidates.push(
    `${handleClean}@uchat.app`,
    `${handleClean}@uchat.local`,
    `${handleClean}@uchat.com`,
    `${handleClean}@uchat.internal`
  );

  return Array.from(new Set(candidates.filter(Boolean)));
}

// =============================================================================
// APK Release Queries & Uploads
// =============================================================================

export async function fetchLatestApkRelease(): Promise<{
  release: AppReleaseRecord | null;
  error: string | null;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { release: null, error: null };
  }

  const { data, error } = await supabase
    .from('app_releases')
    .select('*')
    .eq('platform', 'android')
    .order('is_latest', { ascending: false })
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return { release: null, error: error.message };
  }

  return { release: (data as AppReleaseRecord | null) ?? null, error: null };
}

export async function fetchAllApkReleases(): Promise<{
  releases: AppReleaseRecord[];
  error: string | null;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) return { releases: [], error: null };

  const { data, error } = await supabase
    .from('app_releases')
    .select('*')
    .eq('platform', 'android')
    .order('updated_at', { ascending: false })
    .limit(20);

  if (error) {
    return { releases: [], error: error.message };
  }

  return { releases: (data as AppReleaseRecord[]) ?? [], error: null };
}

export async function fetchUserProfileSafely(
  userId: string,
  userMetadata?: Record<string, unknown>,
  email?: string | null
): Promise<UserProfileRecord> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const byId = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (!byId.error && byId.data) {
      const row = byId.data as Record<string, unknown>;
      return {
        id: String(row.id ?? userId),
        username: typeof row.username === 'string' ? row.username : null,
        username_lower:
          typeof row.username_lower === 'string'
            ? row.username_lower
            : typeof row.username === 'string'
              ? row.username.toLowerCase()
              : null,
        display_name:
          typeof row.display_name === 'string'
            ? row.display_name
            : typeof row.full_name === 'string'
              ? row.full_name
              : null,
        email: typeof row.email === 'string' ? row.email : email ?? null,
        is_admin: row.is_admin === true,
      };
    }

    const byUserId = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (!byUserId.error && byUserId.data) {
      const row = byUserId.data as Record<string, unknown>;
      return {
        id: String(row.id ?? userId),
        user_id: userId,
        username: typeof row.username === 'string' ? row.username : null,
        username_lower:
          typeof row.username_lower === 'string'
            ? row.username_lower
            : typeof row.username === 'string'
              ? row.username.toLowerCase()
              : null,
        display_name:
          typeof row.display_name === 'string' ? row.display_name : null,
        email: typeof row.email === 'string' ? row.email : email ?? null,
        is_admin: row.is_admin === true,
      };
    }
  }

  const metaUsername =
    (typeof userMetadata?.username_lower === 'string'
      ? userMetadata.username_lower
      : typeof userMetadata?.username === 'string'
        ? userMetadata.username
        : email?.split('@')[0]) || '';

  return {
    id: userId,
    username: metaUsername,
    username_lower: metaUsername.toLowerCase(),
    email: email ?? null,
    is_admin: userMetadata?.is_admin === true,
  };
}

async function uploadFileToStorageWithProgress(params: {
  objectPath: string;
  file: File;
  accessToken: string;
  onProgress: (fraction: number) => void;
}): Promise<void> {
  const { objectPath, file, accessToken, onProgress } = params;
  const endpoint = `${SUPABASE_URL}/storage/v1/object/${UCHAT_MEDIA_BUCKET}/${objectPath}`;

  const runXhrUpload = (contentType: string) =>
    new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', endpoint, true);
      xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
      xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY);
      xhr.setRequestHeader('x-upsert', 'true');

      const formData = new FormData();
      formData.append('cacheControl', '60');
      const typedBlob = new Blob([file], { type: contentType });
      formData.append('', typedBlob, file.name);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          onProgress(Math.min(1, event.loaded / event.total));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress(1);
          resolve();
        } else {
          let details = xhr.responseText || xhr.statusText;
          try {
            const parsed = JSON.parse(xhr.responseText) as {
              message?: string;
              error?: string;
            };
            details = parsed.message || parsed.error || details;
          } catch {
            // keep raw details
          }
          reject(new Error(`Storage upload failed (${xhr.status}): ${details}`));
        }
      };

      xhr.onerror = () => {
        reject(
          new Error('Network error while uploading APK to Supabase Storage.')
        );
      };

      xhr.send(formData);
    });

  try {
    await runXhrUpload('application/vnd.android.package-archive');
    return;
  } catch (firstErr) {
    const errMsg = firstErr instanceof Error ? firstErr.message : '';
    if (errMsg.includes('415') || errMsg.toLowerCase().includes('mime')) {
      try {
        await runXhrUpload('application/octet-stream');
        return;
      } catch {
        // proceed to SDK fallback
      }
    }

    const supabase = getSupabaseClient();
    if (!supabase) throw firstErr;

    const { error } = await supabase.storage
      .from(UCHAT_MEDIA_BUCKET)
      .upload(objectPath, file, {
        upsert: true,
        contentType: 'application/vnd.android.package-archive',
        cacheControl: '60',
      });

    if (error) {
      throw new Error(error.message || errMsg);
    }
    onProgress(1);
  }
}

export interface PublishApkReleaseInput {
  file: File;
  versionName: string;
  buildNumber: number;
  releaseNotes: string;
  onProgress: (percent: number, stage: string) => void;
}

export async function publishApkRelease(
  input: PublishApkReleaseInput
): Promise<AppReleaseRecord> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token || !session.user) {
    throw new Error(
      'You must be signed in as an admin to upload an APK release.'
    );
  }

  const cleanVersion = input.versionName.trim().replace(/^v/i, '');
  const archivePath = getVersionedArchivePath(cleanVersion, input.buildNumber);
  const directLatestUrl = getPermanentLatestApkUrl();
  const archiveUrl = getVersionedArchiveApkUrl(cleanVersion, input.buildNumber);

  // Step 1: Upload to `releases/uchat-latest.apk` with upsert: true (0% -> 48%)
  input.onProgress(2, `Uploading ${LATEST_APK_STORAGE_PATH}...`);
  await uploadFileToStorageWithProgress({
    objectPath: LATEST_APK_STORAGE_PATH,
    file: input.file,
    accessToken: session.access_token,
    onProgress: (fraction) => {
      const pct = Math.round(2 + fraction * 46);
      input.onProgress(pct, `Uploading ${LATEST_APK_STORAGE_PATH}...`);
    },
  });

  // Step 2: Upload to `releases/uchat-v${versionName}-b${buildNumber}.apk` with upsert: true (48% -> 92%)
  input.onProgress(50, `Uploading ${archivePath}...`);
  await uploadFileToStorageWithProgress({
    objectPath: archivePath,
    file: input.file,
    accessToken: session.access_token,
    onProgress: (fraction) => {
      const pct = Math.round(50 + fraction * 42);
      input.onProgress(pct, `Uploading ${archivePath}...`);
    },
  });

  // Step 3: Update public.app_releases (92% -> 100%)
  input.onProgress(94, 'Updating release metadata...');

  const { error: resetLatestErr } = await supabase
    .from('app_releases')
    .update({ is_latest: false })
    .eq('platform', 'android')
    .eq('is_latest', true);

  if (resetLatestErr) {
    throw new Error(resetLatestErr.message);
  }

  const { data: existingRow } = await supabase
    .from('app_releases')
    .select('id')
    .eq('platform', 'android')
    .eq('version_name', cleanVersion)
    .eq('build_number', input.buildNumber)
    .maybeSingle();

  const payload = {
    platform: 'android',
    version_name: cleanVersion,
    build_number: input.buildNumber,
    file_size_bytes: input.file.size,
    release_notes: input.releaseNotes.trim(),
    storage_path_latest: LATEST_APK_STORAGE_PATH,
    storage_path_archive: archivePath,
    download_url: directLatestUrl,
    archive_url: archiveUrl,
    is_latest: true,
    uploaded_by: session.user.id,
    updated_at: new Date().toISOString(),
  };

  let savedRow: AppReleaseRecord | null = null;

  if (existingRow?.id) {
    const { data, error } = await supabase
      .from('app_releases')
      .update(payload)
      .eq('id', existingRow.id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    savedRow = data as AppReleaseRecord;
  } else {
    const { data, error } = await supabase
      .from('app_releases')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    savedRow = data as AppReleaseRecord;
  }

  input.onProgress(100, 'Upload complete!');
  window.dispatchEvent(new CustomEvent('uchat-apk-release-updated'));
  return savedRow;
}
