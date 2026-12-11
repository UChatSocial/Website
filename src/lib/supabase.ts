import { createClient, SupabaseClient } from '@supabase/supabase-js';

declare const __UCHAT_SUPABASE_URL__: string | undefined;
declare const __UCHAT_SUPABASE_ANON_KEY__: string | undefined;

export const UCHAT_MEDIA_BUCKET = 'uchat-media';
export const RELEASES_FOLDER = 'releases';
export const MAX_APK_FILE_SIZE_MB = 100;
export const MAX_APK_FILE_SIZE_BYTES = MAX_APK_FILE_SIZE_MB * 1024 * 1024;
export const PUBLIC_DOWNLOAD_PAGE_URL = 'https://uchatsocial.pages.dev/download-apk';

const DEVICE_TOKEN_STORAGE_KEY = 'uchat_admin_device_token';
const TUS_CHUNK_SIZE = 6 * 1024 * 1024; // 6 MB chunks for reliable uploads up to 100 MB

export interface PublicProfilePreview {
  username: string;
  username_lower: string;
  display_name: string;
  avatar_url: string | null;
  about: string | null;
  joined_at: string | null;
  is_admin: boolean;
  is_affiliate: boolean;
  is_service_account: boolean;
}

export interface LatestApkRelease {
  id: string;
  platform: string;
  version_name: string;
  build_number: number;
  file_name: string;
  file_size_bytes: number;
  download_url: string;
  storage_path_latest: string;
  storage_path_archive: string;
  archive_url: string | null;
  release_notes: string | null;
  is_latest: boolean;
  created_at: string | null;
  updated_at: string | null;
}

export interface AdminStoredReleaseItem {
  id: string;
  releaseId: string | null;
  fileName: string;
  storagePath: string;
  extraStoragePaths: string[];
  versionName: string | null;
  buildNumber: number | null;
  fileSizeBytes: number;
  isLatest: boolean;
  updatedAt: string | null;
  downloadUrl: string | null;
}

export interface ApkUploadProgress {
  percent: number;
  loadedBytes: number;
  totalBytes: number;
  stage: string;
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
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }
  return cachedClient;
}

/**
 * Strictly validates that a URL uses http: or https: to prevent javascript:/data: injection.
 */
export function getSafeHttpUrl(rawUrl: string | null | undefined): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function getReleaseDownloadFileName(
  rawUrlOrPath: string | null | undefined
): string {
  if (!rawUrlOrPath) return 'uchat-latest.apk';
  try {
    const clean = rawUrlOrPath.split('?')[0].split('#')[0];
    const parts = clean.split('/').filter(Boolean);
    const last = parts[parts.length - 1];
    if (last && (last.toLowerCase().endsWith('.apk') || last.toLowerCase().endsWith('.zip'))) {
      return last;
    }
  } catch {
    // fallback below
  }
  return 'uchat-latest.apk';
}

export function buildForceDownloadUrl(
  rawDownloadUrl: string | null | undefined,
  fileName?: string | null
): string {
  const safeUrl = getSafeHttpUrl(rawDownloadUrl);
  if (!safeUrl) return '';

  const fallbackName = getReleaseDownloadFileName(safeUrl);
  const cleanFileName =
    (fileName || fallbackName).trim().replace(/[/\\?%*:|"<>]/g, '') ||
    fallbackName;

  try {
    const url = new URL(safeUrl);
    url.searchParams.set('download', cleanFileName);
    return url.toString();
  } catch {
    const sep = safeUrl.includes('?') ? '&' : '?';
    return `${safeUrl}${sep}download=${encodeURIComponent(cleanFileName)}`;
  }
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
  if (!isoDate) return 'Recently updated';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Recently updated';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatJoinedDate(isoDate: string | null | undefined): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  const formatted = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
  return `Joined ${formatted}`;
}

export function formatVersionTag(versionName: string | null | undefined): string {
  if (!versionName) return '';
  const clean = versionName.trim().replace(/^v/i, '');
  return clean ? `v${clean}` : '';
}

function unwrapSingleRpcRow<T>(raw: unknown): T | null {
  if (raw == null) return null;
  if (Array.isArray(raw)) {
    return (raw[0] as T | undefined) ?? null;
  }
  if (typeof raw === 'object') {
    if (Object.keys(raw as Record<string, unknown>).length === 0) {
      return null;
    }
    return raw as T;
  }
  return null;
}

// =============================================================================
// 1. Public Profile Preview RPC (`uchat_public_profile_preview`)
// =============================================================================

export async function fetchPublicProfilePreview(username: string): Promise<{
  profile: PublicProfilePreview | null;
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { profile: null, error: 'Supabase backend is not configured.' };
  }

  const cleanHandle = username.trim().replace(/^@+/, '');
  if (!cleanHandle) {
    return { profile: null, error: null };
  }

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/rpc/uchat_public_profile_preview`,
      {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ p_username: cleanHandle }),
      }
    );

    if (!res.ok) {
      return { profile: null, error: `Profile lookup failed (${res.status}).` };
    }

    const text = await res.text();
    if (!text) {
      return { profile: null, error: null };
    }

    const data = unwrapSingleRpcRow<Record<string, unknown>>(JSON.parse(text));
    if (!data || typeof data.username !== 'string' || !data.username.trim()) {
      return { profile: null, error: null };
    }

    const resolvedUsername = data.username.trim();
    const resolvedLower =
      typeof data.username_lower === 'string' && data.username_lower.trim()
        ? data.username_lower.trim().toLowerCase()
        : resolvedUsername.toLowerCase();

    return {
      profile: {
        username: resolvedUsername,
        username_lower: resolvedLower,
        display_name:
          typeof data.display_name === 'string' && data.display_name.trim()
            ? data.display_name.trim()
            : resolvedUsername,
        avatar_url:
          typeof data.avatar_url === 'string' && data.avatar_url.trim()
            ? getSafeHttpUrl(data.avatar_url) || null
            : null,
        about:
          typeof data.about === 'string' && data.about.trim()
            ? data.about.trim()
            : null,
        joined_at: typeof data.joined_at === 'string' ? data.joined_at : null,
        is_admin: data.is_admin === true,
        is_affiliate: data.is_affiliate === true,
        is_service_account: data.is_service_account === true,
      },
      error: null,
    };
  } catch (err) {
    return {
      profile: null,
      error:
        err instanceof Error
          ? err.message
          : 'Network error loading UChat profile.',
    };
  }
}

// =============================================================================
// 2. Public Latest APK Release from `public.app_releases` (uploaded via `/admin`)
// =============================================================================

export async function fetchLatestApkRelease(): Promise<{
  release: LatestApkRelease | null;
  error: string | null;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return { release: null, error: null };
  }

  try {
    const { data, error } = await client
      .from('app_releases')
      .select(
        'id, platform, version_name, build_number, file_size_bytes, release_notes, storage_path_latest, storage_path_archive, download_url, archive_url, is_latest, created_at, updated_at'
      )
      .eq('platform', 'android')
      .eq('is_latest', true)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      return { release: null, error: error.message };
    }

    if (!data) {
      return { release: null, error: null };
    }

    const safeDownloadUrl = getSafeHttpUrl(data.download_url);
    if (!safeDownloadUrl) {
      return { release: null, error: null };
    }

    const fileName = getReleaseDownloadFileName(
      data.storage_path_archive || data.download_url
    );

    return {
      release: {
        id: String(data.id),
        platform: String(data.platform || 'android'),
        version_name: String(data.version_name || '1.0').replace(/^v/i, ''),
        build_number: Number(data.build_number) || 1,
        file_name: fileName,
        file_size_bytes: Number(data.file_size_bytes) || 0,
        download_url: safeDownloadUrl,
        storage_path_latest: String(data.storage_path_latest || ''),
        storage_path_archive: String(data.storage_path_archive || ''),
        archive_url: getSafeHttpUrl(data.archive_url) || null,
        release_notes:
          typeof data.release_notes === 'string' && data.release_notes.trim()
            ? data.release_notes.trim()
            : null,
        is_latest: data.is_latest === true,
        created_at: data.created_at ? String(data.created_at) : null,
        updated_at: data.updated_at ? String(data.updated_at) : null,
      },
      error: null,
    };
  } catch (err) {
    return {
      release: null,
      error:
        err instanceof Error
          ? err.message
          : 'Unable to check latest APK release.',
    };
  }
}

// =============================================================================
// 3. First-Device Admin Lock & `/admin` Auth Helpers
// =============================================================================

async function sha256Hex(value: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const bytes = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback hash for non-HTTPS local contexts where crypto.subtle is unavailable
  let h1 = 0xdeadbeef ^ value.length;
  let h2 = 0x41c6ce57 ^ value.length;
  for (let i = 0; i < value.length; i += 1) {
    const ch = value.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
}

function getOrCreateDeviceToken(createIfMissing: boolean): string {
  try {
    const existing = window.localStorage.getItem(DEVICE_TOKEN_STORAGE_KEY);
    if (existing && existing.trim()) {
      return existing.trim();
    }
    if (!createIfMissing) return '';

    const randomBytes = new Uint8Array(32);
    crypto.getRandomValues(randomBytes);
    const token = Array.from(randomBytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    window.localStorage.setItem(DEVICE_TOKEN_STORAGE_KEY, token);
    return token;
  } catch {
    return '';
  }
}

export async function checkAdminDeviceAccess(): Promise<{
  allowed: boolean;
  isRegistered: boolean;
}> {
  const client = getSupabaseClient();
  if (!client) {
    // Do not falsely show 404 when backend env vars are not configured locally
    return { allowed: true, isRegistered: false };
  }

  const token = getOrCreateDeviceToken(false);
  const deviceHash = token ? await sha256Hex(token) : '';

  const { data, error } = await client.rpc('check_admin_device_access', {
    p_device_hash: deviceHash,
  });

  if (error || !data || typeof data !== 'object') {
    return { allowed: true, isRegistered: false };
  }

  const payload = data as { allowed?: boolean; is_registered?: boolean };
  return {
    allowed: payload.allowed === true,
    isRegistered: payload.is_registered === true,
  };
}

async function registerCurrentAdminDevice(): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const token = getOrCreateDeviceToken(true);
  if (!token) return false;

  const deviceHash = await sha256Hex(token);
  const deviceLabel = navigator.userAgent.slice(0, 180);

  const { data, error } = await client.rpc('register_admin_device', {
    p_device_hash: deviceHash,
    p_device_label: deviceLabel,
  });

  if (error || !data || typeof data !== 'object') {
    return false;
  }

  return (data as { allowed?: boolean }).allowed === true;
}

export async function resetAdminDeviceLock(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase backend is not configured.');
  }

  const { data, error } = await client.rpc('reset_admin_device_lock');
  if (error) {
    throw new Error(error.message);
  }
  if (data && typeof data === 'object' && (data as { ok?: boolean }).ok === false) {
    throw new Error(
      (data as { error?: string }).error || 'Failed to reset device lock.'
    );
  }

  try {
    window.localStorage.removeItem(DEVICE_TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export async function checkCurrentAdminSession(): Promise<{
  isAdmin: boolean;
  email: string | null;
}> {
  const client = getSupabaseClient();
  if (!client) return { isAdmin: false, email: null };

  const {
    data: { session },
  } = await client.auth.getSession();

  if (!session?.user) {
    return { isAdmin: false, email: null };
  }

  const { data: isAdminFlag, error } = await client.rpc('is_uchat_admin');
  if (error || isAdminFlag !== true) {
    await client.auth.signOut();
    return { isAdmin: false, email: null };
  }

  const deviceAllowed = await registerCurrentAdminDevice();
  if (!deviceAllowed) {
    await client.auth.signOut();
    return { isAdmin: false, email: null };
  }

  return {
    isAdmin: true,
    email: session.user.email ?? null,
  };
}

export async function signInAdminWithUsername(
  rawIdentifier: string,
  password: string
): Promise<{ email: string | null; deviceBlocked: boolean }> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase backend is not configured.');
  }

  const identifier = rawIdentifier.trim();
  if (!identifier || !password) {
    throw new Error('Enter username and password.');
  }

  // Resolve username (e.g., "uchat") to candidate auth emails via SECURITY DEFINER RPC
  let candidateEmails: string[] = [];
  if (identifier.includes('@') && !identifier.startsWith('@')) {
    candidateEmails = [identifier.toLowerCase()];
  } else {
    const { data: emailsData, error: resolveErr } = await client.rpc(
      'resolve_uchat_admin_emails',
      { p_identifier: identifier }
    );
    if (!resolveErr && Array.isArray(emailsData)) {
      candidateEmails = emailsData
        .map((e) => String(e || '').trim().toLowerCase())
        .filter(Boolean);
    }

    if (candidateEmails.length === 0) {
      const { data: singleEmail } = await client.rpc(
        'resolve_uchat_admin_email',
        { p_identifier: identifier }
      );
      if (typeof singleEmail === 'string' && singleEmail.trim()) {
        candidateEmails = [singleEmail.trim().toLowerCase()];
      }
    }
  }

  if (candidateEmails.length === 0) {
    throw new Error('Invalid admin credentials.');
  }

  let signedInEmail: string | null = null;
  let lastAuthError = 'Invalid admin credentials.';

  for (const email of candidateEmails) {
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password,
    });
    if (!error && data.session) {
      signedInEmail = data.user?.email ?? email;
      break;
    }
    if (error?.message) {
      lastAuthError = error.message;
    }
  }

  if (!signedInEmail) {
    throw new Error(lastAuthError || 'Invalid admin credentials.');
  }

  const { data: isAdminFlag, error: adminCheckErr } =
    await client.rpc('is_uchat_admin');
  if (adminCheckErr || isAdminFlag !== true) {
    await client.auth.signOut();
    throw new Error('Access denied. Account is not an admin.');
  }

  const deviceAllowed = await registerCurrentAdminDevice();
  if (!deviceAllowed) {
    await client.auth.signOut();
    return { email: null, deviceBlocked: true };
  }

  return { email: signedInEmail, deviceBlocked: false };
}

export async function signOutAdmin(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client.auth.signOut();
}

// =============================================================================
// 4. `/admin` APK & ZIP Upload (TUS Resumable up to 100 MB) + Complete Delete
// =============================================================================

function encodeBase64Utf8(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function uploadViaDirectXhr(params: {
  file: File;
  objectPath: string;
  contentType: string;
  accessToken: string;
  onProgress: (progress: ApkUploadProgress) => void;
}): Promise<void> {
  const { file, objectPath, contentType, accessToken, onProgress } = params;
  const endpoint = `${SUPABASE_URL}/storage/v1/object/${UCHAT_MEDIA_BUCKET}/${objectPath}`;

  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);
    xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY);
    xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
    xhr.setRequestHeader('x-upsert', 'true');
    xhr.setRequestHeader('Content-Type', contentType);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const percent = Math.min(
          95,
          Math.round((event.loaded / event.total) * 95)
        );
        onProgress({
          percent,
          loadedBytes: event.loaded,
          totalBytes: event.total,
          stage: 'Uploading file...',
        });
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        let msg = xhr.responseText || xhr.statusText;
        try {
          const parsed = JSON.parse(xhr.responseText) as {
            message?: string;
            error?: string;
          };
          msg = parsed.message || parsed.error || msg;
        } catch {
          // keep raw text
        }
        reject(new Error(`Upload failed (${xhr.status}): ${msg}`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error during upload.'));
    };

    xhr.send(file);
  });
}

async function uploadViaTusResumable(params: {
  file: File;
  objectPath: string;
  contentType: string;
  accessToken: string;
  onProgress: (progress: ApkUploadProgress) => void;
}): Promise<void> {
  const { file, objectPath, contentType, accessToken, onProgress } = params;
  const createEndpoint = `${SUPABASE_URL}/storage/v1/upload/resumable`;

  const metadata = [
    `bucketName ${encodeBase64Utf8(UCHAT_MEDIA_BUCKET)}`,
    `objectName ${encodeBase64Utf8(objectPath)}`,
    `contentType ${encodeBase64Utf8(contentType)}`,
    `cacheControl ${encodeBase64Utf8('3600')}`,
  ].join(',');

  const createRes = await fetch(createEndpoint, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken}`,
      'Tus-Resumable': '1.0.0',
      'Upload-Length': String(file.size),
      'Upload-Metadata': metadata,
      'x-upsert': 'true',
    },
  });

  if (!createRes.ok) {
    const errText = await createRes.text().catch(() => '');
    throw new Error(
      `Resumable upload init failed (${createRes.status}): ${errText || createRes.statusText}`
    );
  }

  const rawLocation = createRes.headers.get('Location');
  if (!rawLocation) {
    throw new Error('Storage did not return an upload URL.');
  }

  const uploadUrl = rawLocation.startsWith('http')
    ? rawLocation
    : new URL(rawLocation, SUPABASE_URL).toString();

  let offset = 0;
  while (offset < file.size) {
    const end = Math.min(offset + TUS_CHUNK_SIZE, file.size);
    const chunk = file.slice(offset, end);

    const nextOffset = await new Promise<number>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PATCH', uploadUrl, true);
      xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY);
      xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
      xhr.setRequestHeader('Tus-Resumable', '1.0.0');
      xhr.setRequestHeader('Upload-Offset', String(offset));
      xhr.setRequestHeader('Content-Type', 'application/offset+octet-stream');

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const uploadedTotal = Math.min(file.size, offset + event.loaded);
          const percent = Math.min(
            95,
            Math.round((uploadedTotal / file.size) * 95)
          );
          onProgress({
            percent,
            loadedBytes: uploadedTotal,
            totalBytes: file.size,
            stage: 'Uploading file...',
          });
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const headerOffset = xhr.getResponseHeader('Upload-Offset');
          resolve(headerOffset ? Number.parseInt(headerOffset, 10) : end);
        } else {
          reject(
            new Error(
              `Chunk upload failed (${xhr.status}): ${xhr.responseText || xhr.statusText}`
            )
          );
        }
      };

      xhr.onerror = () => {
        reject(new Error('Network error while uploading file chunk.'));
      };

      xhr.send(chunk);
    });

    offset = nextOffset;
  }
}

export async function uploadAdminReleaseFile(params: {
  file: File;
  versionName: string;
  buildNumber: number;
  releaseNotes: string;
  onProgress: (progress: ApkUploadProgress) => void;
}): Promise<LatestApkRelease> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase backend is not configured.');
  }

  const lowerName = params.file.name.toLowerCase();
  const isApk = lowerName.endsWith('.apk');
  const isZip = lowerName.endsWith('.zip');
  if (!isApk && !isZip) {
    throw new Error('Only .apk or .zip files are allowed.');
  }

  if (params.file.size > MAX_APK_FILE_SIZE_BYTES) {
    throw new Error(
      `File exceeds ${MAX_APK_FILE_SIZE_MB} MB limit (${formatFileSize(params.file.size)}).`
    );
  }

  const {
    data: { session },
  } = await client.auth.getSession();
  if (!session?.access_token || !session.user) {
    throw new Error('Admin session expired. Please sign in again.');
  }

  const cleanVersion = params.versionName.trim().replace(/^v/i, '') || '1.0';
  const safeVersionSlug = cleanVersion.replace(/[^a-zA-Z0-9._-]/g, '-');
  const ext = isZip ? 'zip' : 'apk';
  const contentType = isZip
    ? 'application/zip'
    : 'application/vnd.android.package-archive';
  const timestamp = Date.now();
  const objectPath = `${RELEASES_FOLDER}/uchat-v${safeVersionSlug}-b${params.buildNumber}-${timestamp}.${ext}`;

  params.onProgress({
    percent: 1,
    loadedBytes: 0,
    totalBytes: params.file.size,
    stage: 'Starting upload...',
  });

  // Use TUS resumable chunked upload for files >= 6 MB (supports up to 100 MB cleanly), direct XHR for smaller files
  if (params.file.size >= TUS_CHUNK_SIZE) {
    await uploadViaTusResumable({
      file: params.file,
      objectPath,
      contentType,
      accessToken: session.access_token,
      onProgress: params.onProgress,
    });
  } else {
    await uploadViaDirectXhr({
      file: params.file,
      objectPath,
      contentType,
      accessToken: session.access_token,
      onProgress: params.onProgress,
    });
  }

  params.onProgress({
    percent: 97,
    loadedBytes: params.file.size,
    totalBytes: params.file.size,
    stage: 'Publishing release...',
  });

  const {
    data: { publicUrl },
  } = client.storage.from(UCHAT_MEDIA_BUCKET).getPublicUrl(objectPath);

  const versionedDownloadUrl = `${publicUrl}?v=${timestamp}`;

  // Mark previous Android releases as non-latest
  await client
    .from('app_releases')
    .update({ is_latest: false })
    .eq('platform', 'android')
    .eq('is_latest', true);

  // Insert new live release
  const { data: inserted, error: insertErr } = await client
    .from('app_releases')
    .insert({
      platform: 'android',
      version_name: cleanVersion,
      build_number: params.buildNumber,
      file_size_bytes: params.file.size,
      release_notes: params.releaseNotes.trim(),
      storage_path_latest: objectPath,
      storage_path_archive: objectPath,
      download_url: versionedDownloadUrl,
      archive_url: publicUrl,
      is_latest: true,
      uploaded_by: session.user.id,
    })
    .select('*')
    .single();

  if (insertErr || !inserted) {
    throw new Error(
      `Failed to save release record: ${insertErr?.message || 'Unknown error'}`
    );
  }

  params.onProgress({
    percent: 100,
    loadedBytes: params.file.size,
    totalBytes: params.file.size,
    stage: 'Uploaded & Live!',
  });

  window.dispatchEvent(new CustomEvent('uchat-apk-release-updated'));

  return {
    id: String(inserted.id),
    platform: String(inserted.platform || 'android'),
    version_name: cleanVersion,
    build_number: params.buildNumber,
    file_name: getReleaseDownloadFileName(objectPath),
    file_size_bytes: params.file.size,
    download_url: versionedDownloadUrl,
    storage_path_latest: objectPath,
    storage_path_archive: objectPath,
    archive_url: publicUrl,
    release_notes: params.releaseNotes.trim() || null,
    is_latest: true,
    created_at: inserted.created_at ? String(inserted.created_at) : null,
    updated_at: inserted.updated_at ? String(inserted.updated_at) : null,
  };
}

export async function fetchAdminUploadedFiles(): Promise<
  AdminStoredReleaseItem[]
> {
  const client = getSupabaseClient();
  if (!client) return [];

  const [releasesRes, storageRes] = await Promise.all([
    client
      .from('app_releases')
      .select('*')
      .eq('platform', 'android')
      .order('updated_at', { ascending: false }),
    client.storage.from(UCHAT_MEDIA_BUCKET).list(RELEASES_FOLDER, {
      limit: 100,
      sortBy: { column: 'updated_at', order: 'desc' },
    }),
  ]);

  const items: AdminStoredReleaseItem[] = [];
  const seenStoragePaths = new Set<string>();

  if (!releasesRes.error && Array.isArray(releasesRes.data)) {
    for (const row of releasesRes.data) {
      const archivePath = String(row.storage_path_archive || '').trim();
      const latestPath = String(row.storage_path_latest || '').trim();
      const primaryPath = archivePath || latestPath;
      const extraPaths: string[] = [];

      if (primaryPath) seenStoragePaths.add(primaryPath);
      if (latestPath && latestPath !== primaryPath) {
        extraPaths.push(latestPath);
        seenStoragePaths.add(latestPath);
      }

      items.push({
        id: `rel:${String(row.id)}`,
        releaseId: String(row.id),
        fileName: getReleaseDownloadFileName(
          primaryPath || String(row.download_url || '')
        ),
        storagePath: primaryPath,
        extraStoragePaths: extraPaths,
        versionName: row.version_name ? String(row.version_name) : null,
        buildNumber: row.build_number ? Number(row.build_number) : null,
        fileSizeBytes: Number(row.file_size_bytes) || 0,
        isLatest: row.is_latest === true,
        updatedAt: row.updated_at ? String(row.updated_at) : null,
        downloadUrl: getSafeHttpUrl(row.download_url) || null,
      });
    }
  }

  // Also include any remaining files in uchat-media/releases/ not linked to a row so admin can free all storage
  if (!storageRes.error && Array.isArray(storageRes.data)) {
    for (const obj of storageRes.data) {
      if (!obj.name || obj.name === '.emptyFolderPlaceholder') continue;
      const fullPath = `${RELEASES_FOLDER}/${obj.name}`;
      if (seenStoragePaths.has(fullPath)) continue;

      const sizeMeta =
        obj.metadata && typeof obj.metadata === 'object'
          ? Number((obj.metadata as { size?: number }).size ?? 0)
          : 0;

      items.push({
        id: `storage:${fullPath}`,
        releaseId: null,
        fileName: obj.name,
        storagePath: fullPath,
        extraStoragePaths: [],
        versionName: null,
        buildNumber: null,
        fileSizeBytes: sizeMeta,
        isLatest: false,
        updatedAt: obj.updated_at || obj.created_at || null,
        downloadUrl: null,
      });
    }
  }

  return items;
}

export async function deleteAdminUploadedFile(
  item: AdminStoredReleaseItem
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase backend is not configured.');
  }

  const pathsToDelete = Array.from(
    new Set([item.storagePath, ...item.extraStoragePaths].filter(Boolean))
  );

  if (pathsToDelete.length > 0) {
    const { error: storageErr } = await client.storage
      .from(UCHAT_MEDIA_BUCKET)
      .remove(pathsToDelete);
    if (storageErr) {
      throw new Error(`Storage delete failed: ${storageErr.message}`);
    }
  }

  if (item.releaseId) {
    const { error: dbErr } = await client
      .from('app_releases')
      .delete()
      .eq('id', item.releaseId);
    if (dbErr) {
      throw new Error(`Database delete failed: ${dbErr.message}`);
    }
  }

  window.dispatchEvent(new CustomEvent('uchat-apk-release-updated'));
}
