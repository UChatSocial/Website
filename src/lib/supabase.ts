import { createClient, SupabaseClient } from '@supabase/supabase-js';

declare const __UCHAT_SUPABASE_URL__: string | undefined;
declare const __UCHAT_SUPABASE_ANON_KEY__: string | undefined;

export const UCHAT_MEDIA_BUCKET = 'uchat-media';
export const LATEST_APK_STORAGE_PATH = 'releases/uchat-latest.apk';
export const LATEST_ZIP_STORAGE_PATH = 'releases/uchat-latest.zip';
export const MAX_APK_FILE_SIZE_MB = 100;
export const MAX_APK_FILE_SIZE_BYTES = MAX_APK_FILE_SIZE_MB * 1024 * 1024;
const ADMIN_DEVICE_TOKEN_KEY = 'uchat_admin_device_token_v1';

export function isSupportedReleaseFileName(fileName: string): boolean {
  const lower = fileName.trim().toLowerCase();
  return lower.endsWith('.zip') || lower.endsWith('.apk');
}

export function isLiveReleasePath(storagePath: string): boolean {
  const cleaned = storagePath.trim().toLowerCase();
  return (
    cleaned === LATEST_APK_STORAGE_PATH || cleaned === LATEST_ZIP_STORAGE_PATH
  );
}

export function getReleaseDownloadFileName(urlOrPath: string): string {
  const lower = urlOrPath.trim().toLowerCase().split('?')[0];
  return lower.endsWith('.zip') ? 'uchat-latest.zip' : 'uchat-latest.apk';
}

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

export function getStoragePublicUrl(
  objectPath: string,
  customBaseUrl?: string
): string {
  const base = (customBaseUrl ?? SUPABASE_URL).trim().replace(/\/+$/, '');
  const cleanPath = objectPath.trim().replace(/^\/+/, '');
  if (!base || !base.startsWith('http') || base.includes('YOUR_PROJECT_ID')) {
    return '';
  }
  return `${base}/storage/v1/object/public/${UCHAT_MEDIA_BUCKET}/${cleanPath}`;
}

export function getPermanentLatestApkUrl(customBaseUrl?: string): string {
  return getStoragePublicUrl(LATEST_APK_STORAGE_PATH, customBaseUrl);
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
    // 1. Authoritative multi-match SECURITY DEFINER RPC joining profiles + auth.users
    const multiRpc = await supabase.rpc('resolve_uchat_admin_emails', {
      p_identifier: handleClean,
    });
    if (!multiRpc.error && Array.isArray(multiRpc.data)) {
      for (const item of multiRpc.data) {
        if (typeof item === 'string' && item.trim()) {
          candidates.push(item.trim().toLowerCase());
        }
      }
    }

    // 2. Single-match RPC fallback (if user ran earlier migration)
    if (candidates.length === 0) {
      const rpcRes = await supabase.rpc('resolve_uchat_admin_email', {
        p_identifier: handleClean,
      });
      if (!rpcRes.error && typeof rpcRes.data === 'string' && rpcRes.data) {
        candidates.push(rpcRes.data.trim().toLowerCase());
      }
    }

    // 3. Fallback: check public.profiles directly if readable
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

  // 4. Common UChat synthetic email patterns
  candidates.push(
    `${handleClean}@uchat.app`,
    `${handleClean}@uchat.local`,
    `${handleClean}@uchat.com`,
    `${handleClean}@uchat.internal`
  );

  return Array.from(new Set(candidates.filter(Boolean)));
}

export async function verifyIsUChatAdmin(
  profile: UserProfileRecord | null | undefined
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase.rpc('is_uchat_admin');
    if (!error && typeof data === 'boolean') {
      return data;
    }
  }
  return isUChatAdminProfile(profile);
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
    .eq('is_latest', true)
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
    .order('is_latest', { ascending: false })
    .order('updated_at', { ascending: false })
    .limit(50);

  if (error) {
    return { releases: [], error: error.message };
  }

  return { releases: (data as AppReleaseRecord[]) ?? [], error: null };
}

export interface AdminApkFileItem {
  key: string;
  releaseId: string | null;
  storagePath: string;
  fileName: string;
  versionLabel: string;
  fileSizeBytes: number;
  updatedAt: string | null;
  isLive: boolean;
}

export async function fetchAdminApkFiles(): Promise<{
  items: AdminApkFileItem[];
  latestRelease: AppReleaseRecord | null;
  error: string | null;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { items: [], latestRelease: null, error: null };
  }

  const [{ releases, error: relErr }, storageListRes] = await Promise.all([
    fetchAllApkReleases(),
    supabase.storage.from(UCHAT_MEDIA_BUCKET).list('releases', {
      limit: 100,
      sortBy: { column: 'updated_at', order: 'desc' },
    }),
  ]);

  if (relErr) {
    return { items: [], latestRelease: null, error: relErr };
  }

  const latestRelease = releases.find((r) => r.is_latest) ?? null;

  const storageSizeMap = new Map<
    string,
    { size: number; updatedAt: string | null; name: string }
  >();

  if (!storageListRes.error && Array.isArray(storageListRes.data)) {
    for (const obj of storageListRes.data) {
      if (!obj?.name || !isSupportedReleaseFileName(obj.name)) continue;
      const fullPath = `releases/${obj.name}`;
      const meta = (obj.metadata ?? {}) as Record<string, unknown>;
      const rawSize =
        typeof meta.size === 'number'
          ? meta.size
          : typeof meta.contentLength === 'number'
            ? meta.contentLength
            : 0;
      storageSizeMap.set(fullPath, {
        size: rawSize,
        updatedAt: obj.updated_at || obj.created_at || null,
        name: obj.name,
      });
    }
  }

  const items: AdminApkFileItem[] = [];
  const seenPaths = new Set<string>();

  // 1. All release rows in public.app_releases (both live and old)
  for (const rel of releases) {
    const isLive = Boolean(latestRelease && rel.id === latestRelease.id);
    const primaryPath = isLive
      ? (rel.storage_path_latest || LATEST_APK_STORAGE_PATH).trim()
      : (rel.storage_path_archive || '').trim();
    const archivePath = (rel.storage_path_archive || '').trim();

    const storageInfo =
      (primaryPath ? storageSizeMap.get(primaryPath) : undefined) ||
      (archivePath ? storageSizeMap.get(archivePath) : undefined);

    if (primaryPath) seenPaths.add(primaryPath);
    if (isLive && archivePath && archivePath === primaryPath) {
      seenPaths.add(archivePath);
    }

    const fileName = primaryPath
      ? primaryPath.replace(/^releases\//, '')
      : `uchat-v${rel.version_name}-b${rel.build_number}.apk`;

    items.push({
      key: `rel:${rel.id}`,
      releaseId: rel.id,
      storagePath: primaryPath || archivePath,
      fileName,
      versionLabel: `v${rel.version_name} · Build ${rel.build_number}`,
      fileSizeBytes: storageInfo?.size || rel.file_size_bytes || 0,
      updatedAt:
        rel.updated_at || rel.created_at || storageInfo?.updatedAt || null,
      isLive,
    });
  }

  // 2. Any extra/old .apk or .zip files inside uchat-media/releases/
  for (const [fullPath, info] of storageSizeMap.entries()) {
    if (seenPaths.has(fullPath)) continue;
    seenPaths.add(fullPath);

    const isLiveFile = isLiveReleasePath(fullPath);
    items.push({
      key: `obj:${fullPath}`,
      releaseId: null,
      storagePath: fullPath,
      fileName: info.name,
      versionLabel: isLiveFile ? 'Live Release File' : 'Old Release File',
      fileSizeBytes: info.size,
      updatedAt: info.updatedAt,
      isLive: isLiveFile,
    });
  }

  return { items, latestRelease, error: null };
}

export async function deleteAdminApkFile(item: AdminApkFileItem): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const pathsToRemove = new Set<string>();
  const normalizedPath = item.storagePath.trim();

  if (
    normalizedPath.startsWith('releases/') &&
    isSupportedReleaseFileName(normalizedPath) &&
    !normalizedPath.includes('..')
  ) {
    pathsToRemove.add(normalizedPath);
  }

  if (item.releaseId) {
    const { data: row } = await supabase
      .from('app_releases')
      .select('storage_path_latest, storage_path_archive')
      .eq('id', item.releaseId)
      .maybeSingle();

    const record = row as {
      storage_path_latest?: string | null;
      storage_path_archive?: string | null;
    } | null;

    for (const candidate of [
      record?.storage_path_latest,
      record?.storage_path_archive,
    ]) {
      const p = (candidate || '').trim();
      if (
        p.startsWith('releases/') &&
        isSupportedReleaseFileName(p) &&
        !p.includes('..')
      ) {
        if (isLiveReleasePath(p) && !item.isLive) continue;
        pathsToRemove.add(p);
      }
    }
  }

  if (pathsToRemove.size > 0) {
    const targetPaths = Array.from(pathsToRemove);
    const { data: removedData, error: storageErr } = await supabase.storage
      .from(UCHAT_MEDIA_BUCKET)
      .remove(targetPaths);

    if (storageErr) {
      throw new Error(`Storage delete failed: ${storageErr.message}`);
    }

    // Supabase Storage returns empty array without error when RLS DELETE policy blocks removal — verify file is actually gone
    if (!removedData || removedData.length === 0) {
      const checkList = await supabase.storage
        .from(UCHAT_MEDIA_BUCKET)
        .list('releases', { limit: 100 });
      const stillPresent = (checkList.data ?? []).some((obj) =>
        targetPaths.includes(`releases/${obj.name}`)
      );
      if (stillPresent) {
        throw new Error(
          'Storage delete was blocked by Supabase RLS policy or delete trigger. Run the updated delete-policy SQL in Supabase SQL Editor, then try again.'
        );
      }
    }
  }

  if (item.releaseId) {
    const { data: deletedRows, error: dbErr } = await supabase
      .from('app_releases')
      .delete()
      .eq('id', item.releaseId)
      .select('id');

    if (dbErr) {
      throw new Error(`Release record delete failed: ${dbErr.message}`);
    }

    if (!deletedRows || deletedRows.length === 0) {
      throw new Error(
        'Database delete was blocked by Supabase RLS policy on app_releases. Run the updated delete-policy SQL in Supabase SQL Editor.'
      );
    }
  } else if (isLiveReleasePath(normalizedPath)) {
    const { error: dbErr } = await supabase
      .from('app_releases')
      .delete()
      .eq('platform', 'android')
      .eq('is_latest', true);

    if (dbErr) {
      throw new Error(`Release record cleanup failed: ${dbErr.message}`);
    }
  }

  window.dispatchEvent(new CustomEvent('uchat-apk-release-updated'));
}

export async function fetchUserProfileSafely(
  userId: string,
  userMetadata?: Record<string, unknown>,
  email?: string | null
): Promise<UserProfileRecord> {
  const metaUsername =
    (typeof userMetadata?.username_lower === 'string'
      ? userMetadata.username_lower
      : typeof userMetadata?.username === 'string'
        ? userMetadata.username
        : email?.split('@')[0]) || '';

  const metaIsAdmin =
    userMetadata?.is_admin === true ||
    (typeof userMetadata?.role === 'string' &&
      userMetadata.role.toLowerCase() === 'admin') ||
    metaUsername.trim().replace(/^@/, '').toLowerCase() === 'uchat';

  const supabase = getSupabaseClient();
  if (supabase) {
    const byId = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    let row = (!byId.error && byId.data
      ? (byId.data as Record<string, unknown>)
      : null);

    if (!row) {
      const byUserId = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (!byUserId.error && byUserId.data) {
        row = byUserId.data as Record<string, unknown>;
      }
    }

    if (row) {
      const rowUsername =
        typeof row.username === 'string' && row.username.trim()
          ? row.username
          : metaUsername || null;
      const rowUsernameLower =
        typeof row.username_lower === 'string' && row.username_lower.trim()
          ? row.username_lower
          : rowUsername
            ? rowUsername.toLowerCase()
            : null;
      const rowIsAdmin =
        row.is_admin === true ||
        (typeof row.role === 'string' && row.role.toLowerCase() === 'admin');

      return {
        id: String(row.id ?? userId),
        user_id: typeof row.user_id === 'string' ? row.user_id : userId,
        username: rowUsername,
        username_lower: rowUsernameLower,
        display_name:
          typeof row.display_name === 'string'
            ? row.display_name
            : typeof row.full_name === 'string'
              ? row.full_name
              : null,
        email: typeof row.email === 'string' ? row.email : email ?? null,
        is_admin: rowIsAdmin || metaIsAdmin,
      };
    }
  }

  return {
    id: userId,
    username: metaUsername,
    username_lower: metaUsername.toLowerCase(),
    email: email ?? null,
    is_admin: metaIsAdmin,
  };
}

const TUS_CHUNK_SIZE_BYTES = 6 * 1024 * 1024; // Supabase Storage requires 6 MB chunks for TUS resumable uploads

function encodeBase64Utf8(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function getSupabaseResumableEndpoints(): string[] {
  const endpoints: string[] = [];
  try {
    const parsed = new URL(SUPABASE_URL);
    // Prefer direct storage hostname for large files (per Supabase TUS docs)
    if (
      parsed.hostname.endsWith('.supabase.co') &&
      !parsed.hostname.endsWith('.storage.supabase.co')
    ) {
      const ref = parsed.hostname.replace(/\.supabase\.co$/, '');
      endpoints.push(
        `https://${ref}.storage.supabase.co/storage/v1/upload/resumable`
      );
    }
  } catch {
    // ignore URL parse error
  }
  endpoints.push(`${SUPABASE_URL}/storage/v1/upload/resumable`);
  return endpoints;
}

function formatStorageUploadError(status: number, rawBody: string, fileSizeBytes: number): Error {
  let details = rawBody || `HTTP ${status}`;
  try {
    const parsed = JSON.parse(rawBody) as {
      message?: string;
      error?: string;
    };
    details = parsed.message || parsed.error || details;
  } catch {
    // keep raw details
  }

  const lower = details.toLowerCase();
  if (
    status === 413 ||
    lower.includes('maximum allowed size') ||
    lower.includes('exceeded') ||
    lower.includes('entity too large') ||
    lower.includes('payload too large')
  ) {
    return new Error(
      `Supabase Storage rejected this ${formatFileSize(fileSizeBytes)} APK (${details}). In your Supabase Dashboard, open Storage → Settings and increase the Global file size limit to 100 MB (note: Supabase Free plan caps single files at 50 MB max; Pro plan allows up to 50 GB).`
    );
  }

  return new Error(`Storage upload failed (${status}): ${details}`);
}

async function uploadFileViaTusResumable(params: {
  objectPath: string;
  file: File;
  accessToken: string;
  contentType: string;
  onProgress: (fraction: number) => void;
}): Promise<void> {
  const { objectPath, file, accessToken, contentType, onProgress } = params;
  const metadata = [
    `bucketName ${encodeBase64Utf8(UCHAT_MEDIA_BUCKET)}`,
    `objectName ${encodeBase64Utf8(objectPath)}`,
    `contentType ${encodeBase64Utf8(contentType)}`,
    `cacheControl ${encodeBase64Utf8('60')}`,
  ].join(',');

  const endpoints = getSupabaseResumableEndpoints();
  let uploadUrl: string | null = null;
  let lastError: Error | null = null;

  for (const endpoint of endpoints) {
    try {
      const createRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          apikey: SUPABASE_ANON_KEY,
          'Tus-Resumable': '1.0.0',
          'Upload-Length': String(file.size),
          'Upload-Metadata': metadata,
          'x-upsert': 'true',
        },
      });

      if (createRes.status >= 200 && createRes.status < 300) {
        const loc = createRes.headers.get('Location');
        if (!loc) {
          throw new Error('Resumable upload did not return an upload Location.');
        }
        uploadUrl = new URL(loc, endpoint).toString();
        break;
      }

      const errText = await createRes.text();
      const formatted = formatStorageUploadError(
        createRes.status,
        errText,
        file.size
      );
      // Do not retry other hostnames on 413/401/403 — those are authoritative server rejections
      if (
        createRes.status === 413 ||
        createRes.status === 401 ||
        createRes.status === 403
      ) {
        throw formatted;
      }
      lastError = formatted;
    } catch (err) {
      if (
        err instanceof Error &&
        (err.message.includes('Global file size limit') ||
          err.message.includes('(401)') ||
          err.message.includes('(403)'))
      ) {
        throw err;
      }
      lastError =
        err instanceof Error
          ? err
          : new Error('Network error starting resumable APK upload.');
    }
  }

  if (!uploadUrl) {
    throw lastError || new Error('Failed to start resumable APK upload.');
  }

  let offset = 0;
  const totalBytes = file.size;

  while (offset < totalBytes) {
    const end = Math.min(offset + TUS_CHUNK_SIZE_BYTES, totalBytes);
    const chunk = file.slice(offset, end);
    const chunkStartOffset = offset;

    const nextOffset = await new Promise<number>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PATCH', uploadUrl!, true);
      xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
      xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY);
      xhr.setRequestHeader('Tus-Resumable', '1.0.0');
      xhr.setRequestHeader('Upload-Offset', String(chunkStartOffset));
      xhr.setRequestHeader('Content-Type', 'application/offset+octet-stream');

      xhr.upload.onprogress = (event) => {
        if (totalBytes > 0) {
          const uploadedSoFar = Math.min(
            totalBytes,
            chunkStartOffset + event.loaded
          );
          onProgress(uploadedSoFar / totalBytes);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const serverOffsetHeader = xhr.getResponseHeader('Upload-Offset');
          const parsedOffset = serverOffsetHeader
            ? Number.parseInt(serverOffsetHeader, 10)
            : Number.NaN;
          const resolvedOffset = Number.isNaN(parsedOffset)
            ? end
            : parsedOffset;
          onProgress(Math.min(1, resolvedOffset / totalBytes));
          resolve(resolvedOffset);
        } else {
          reject(
            formatStorageUploadError(xhr.status, xhr.responseText, totalBytes)
          );
        }
      };

      xhr.onerror = () => {
        reject(
          new Error('Network error while uploading APK chunk to Supabase Storage.')
        );
      };

      xhr.send(chunk);
    });

    if (nextOffset <= offset) {
      throw new Error('Upload stalled while sending APK chunks.');
    }
    offset = nextOffset;
  }

  onProgress(1);
}

async function uploadFileToStorageWithProgress(params: {
  objectPath: string;
  file: File;
  accessToken: string;
  onProgress: (fraction: number) => void;
}): Promise<void> {
  const { objectPath, file, accessToken, onProgress } = params;
  const primaryContentType = file.name.toLowerCase().endsWith('.zip')
    ? 'application/zip'
    : 'application/vnd.android.package-archive';

  // Use TUS 6 MB Resumable Chunked Upload for files > 5 MB
  if (file.size > 5 * 1024 * 1024) {
    try {
      await uploadFileViaTusResumable({
        objectPath,
        file,
        accessToken,
        contentType: primaryContentType,
        onProgress,
      });
      return;
    } catch (tusErr) {
      const msg = tusErr instanceof Error ? tusErr.message : '';
      if (msg.includes('415') || msg.toLowerCase().includes('mime')) {
        await uploadFileViaTusResumable({
          objectPath,
          file,
          accessToken,
          contentType: 'application/octet-stream',
          onProgress,
        });
        return;
      }
      throw tusErr;
    }
  }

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
          reject(
            formatStorageUploadError(xhr.status, xhr.responseText, file.size)
          );
        }
      };

      xhr.onerror = () => {
        reject(
          new Error('Network error while uploading file to Supabase Storage.')
        );
      };

      xhr.send(formData);
    });

  try {
    await runXhrUpload(primaryContentType);
    return;
  } catch (firstErr) {
    const errMsg = firstErr instanceof Error ? firstErr.message : '';
    if (errMsg.includes('Global file size limit')) {
      throw firstErr;
    }
    if (errMsg.includes('415') || errMsg.toLowerCase().includes('mime')) {
      await runXhrUpload('application/octet-stream');
      return;
    }
    throw firstErr;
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
      'You must be signed in as an admin to upload a release file.'
    );
  }

  if (!isSupportedReleaseFileName(input.file.name)) {
    throw new Error('Please select a valid .zip or .apk file.');
  }

  if (input.file.size > MAX_APK_FILE_SIZE_BYTES) {
    throw new Error(
      `File is too large (${formatFileSize(input.file.size)}). Maximum allowed size is ${MAX_APK_FILE_SIZE_MB} MB.`
    );
  }

  const cleanVersion = input.versionName.trim().replace(/^v/i, '');
  const isZip = input.file.name.toLowerCase().endsWith('.zip');
  const targetStoragePath = isZip
    ? LATEST_ZIP_STORAGE_PATH
    : LATEST_APK_STORAGE_PATH;
  const directLatestUrl = getStoragePublicUrl(targetStoragePath);

  input.onProgress(2, `Uploading ${targetStoragePath}...`);
  await uploadFileToStorageWithProgress({
    objectPath: targetStoragePath,
    file: input.file,
    accessToken: session.access_token,
    onProgress: (fraction) => {
      const pct = Math.round(2 + fraction * 90);
      input.onProgress(pct, `Uploading ${targetStoragePath}...`);
    },
  });

  // Update public.app_releases (92% -> 100%)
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
    storage_path_latest: targetStoragePath,
    storage_path_archive: targetStoragePath,
    download_url: directLatestUrl,
    archive_url: directLatestUrl,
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
