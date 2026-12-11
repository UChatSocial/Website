declare const __UCHAT_SUPABASE_URL__: string | undefined;
declare const __UCHAT_SUPABASE_ANON_KEY__: string | undefined;
declare const __UCHAT_MEDIA_API_URL__: string | undefined;

declare global {
  interface Window {
    UCHAT_WEB_CONFIG?: {
      MEDIA_API_URL?: string;
    };
  }
}

export const DEFAULT_R2_MEDIA_API_URL = 'https://uchat.verify-uchat.workers.dev';
export const LATEST_APK_STORAGE_PATH = 'releases/uchat-latest.apk';
export const MAX_APK_FILE_SIZE_MB = 100;
export const MAX_APK_FILE_SIZE_BYTES = MAX_APK_FILE_SIZE_MB * 1024 * 1024;
export const PUBLIC_DOWNLOAD_PAGE_URL = 'https://uchatsocial.pages.dev/download-apk';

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
  version_name: string;
  build_number: number;
  file_name: string;
  file_size_bytes: number;
  download_url: string;
  storage_path: string;
  release_notes: string | null;
  updated_at: string | null;
  is_published: boolean;
}

export interface AdminSession {
  user_id: string;
  username: string;
  display_name: string;
  session_token: string;
}

export interface ApkUploadProgress {
  percent: number;
  loadedBytes: number;
  totalBytes: number;
  stage: string;
}

interface R2UploadResponse {
  ok?: boolean;
  key?: string;
  size?: number;
  url?: string;
  error?: string;
  message?: string;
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

export function getR2MediaApiUrl(): string {
  const fromWindowConfig =
    typeof window !== 'undefined' &&
    typeof window.UCHAT_WEB_CONFIG?.MEDIA_API_URL === 'string'
      ? window.UCHAT_WEB_CONFIG.MEDIA_API_URL
      : '';
  const fromDefine =
    typeof __UCHAT_MEDIA_API_URL__ === 'string' ? __UCHAT_MEDIA_API_URL__ : '';
  const fromViteEnv =
    (import.meta.env?.VITE_MEDIA_API_URL as string | undefined) || '';
  const resolved = (
    fromWindowConfig ||
    fromDefine ||
    fromViteEnv ||
    DEFAULT_R2_MEDIA_API_URL
  )
    .trim()
    .replace(/\/+$/, '');

  return getSafeHttpUrl(resolved).replace(/\/+$/, '') || DEFAULT_R2_MEDIA_API_URL;
}

export const SUPABASE_URL = resolveRawSupabaseUrl();
export const SUPABASE_ANON_KEY = resolveRawSupabaseAnonKey();
export const R2_MEDIA_API_URL = getR2MediaApiUrl();

export function isSupabaseConfigured(): boolean {
  return (
    Boolean(SUPABASE_URL) &&
    Boolean(SUPABASE_ANON_KEY) &&
    SUPABASE_URL.startsWith('http') &&
    !SUPABASE_URL.includes('YOUR_PROJECT_ID') &&
    !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY')
  );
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

export function isSupabaseStorageUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl) return false;
  return rawUrl.includes('/storage/v1/object/');
}

export function isCloudflareR2Url(rawUrl: string | null | undefined): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.endsWith('.r2.dev') || parsed.hostname === 'r2.dev';
  } catch {
    return false;
  }
}

/**
 * Builds the download href for all "Download UChat" buttons and /download-apk:
 * - For older Supabase Storage URLs (/storage/v1/object/), appends ?download=<file_name>
 * - For Cloudflare R2 URLs (r2.dev) or other hosts, returns the URL directly as-is
 *   since R2 already serves the Content-Disposition: attachment header automatically.
 */
export function buildForceDownloadUrl(
  rawDownloadUrl: string | null | undefined,
  fileName?: string | null
): string {
  const safeUrl = getSafeHttpUrl(rawDownloadUrl);
  if (!safeUrl) return '';

  if (!isSupabaseStorageUrl(safeUrl)) {
    return safeUrl;
  }

  const cleanFileName =
    (fileName || 'uchat-latest.apk')
      .trim()
      .replace(/[/\\?%*:|"<>]/g, '') || 'uchat-latest.apk';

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

async function parseJsonErrorMessage(
  res: Response,
  fallback: string
): Promise<string> {
  try {
    const text = await res.text();
    if (!text) return fallback;
    try {
      const parsed = JSON.parse(text) as {
        message?: string;
        error?: string;
        details?: string;
        hint?: string;
      };
      return parsed.message || parsed.error || parsed.details || fallback;
    } catch {
      return text.slice(0, 200) || fallback;
    }
  } catch {
    return fallback;
  }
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

async function callSupabaseRpc<T>(
  rpcName: string,
  body: Record<string, unknown>,
  sessionToken?: string
): Promise<{ data: T | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: 'Supabase backend is not configured.' };
  }

  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
  };

  if (sessionToken) {
    headers['x-uchat-token'] = sessionToken;
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${rpcName}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const msg = await parseJsonErrorMessage(
        res,
        `Request failed (${res.status}).`
      );
      return { data: null, error: msg };
    }

    const text = await res.text();
    if (!text) {
      return { data: null, error: null };
    }

    const parsed: unknown = JSON.parse(text);
    return { data: unwrapSingleRpcRow<T>(parsed), error: null };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error
          ? err.message
          : 'Network error connecting to UChat backend.',
    };
  }
}

// =============================================================================
// 1. Public Profile Preview RPC (`uchat_public_profile_preview`)
// =============================================================================

export async function fetchPublicProfilePreview(username: string): Promise<{
  profile: PublicProfilePreview | null;
  error: string | null;
}> {
  const cleanHandle = username.trim().replace(/^@+/, '');
  if (!cleanHandle) {
    return { profile: null, error: null };
  }

  const { data, error } = await callSupabaseRpc<Record<string, unknown>>(
    'uchat_public_profile_preview',
    { p_username: cleanHandle }
  );

  if (error) {
    return { profile: null, error };
  }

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
}

// =============================================================================
// 2. Public Latest APK Release RPC (`uchat_get_latest_apk_release`)
// =============================================================================

function normalizeReleaseRow(
  data: Record<string, unknown> | null
): LatestApkRelease | null {
  if (!data) return null;

  const rawDownloadUrl =
    typeof data.download_url === 'string' ? data.download_url.trim() : '';
  const safeDownloadUrl = getSafeHttpUrl(rawDownloadUrl);

  if (!safeDownloadUrl) {
    return null;
  }

  const versionName =
    typeof data.version_name === 'string' && data.version_name.trim()
      ? data.version_name.trim().replace(/^v/i, '')
      : '1.0';
  const buildNumber =
    typeof data.build_number === 'number'
      ? data.build_number
      : Number.parseInt(String(data.build_number ?? '1'), 10) || 1;
  const fileName =
    typeof data.file_name === 'string' && data.file_name.trim()
      ? data.file_name.trim()
      : `uchat-v${versionName}.apk`;
  const fileSizeBytes =
    typeof data.file_size_bytes === 'number'
      ? data.file_size_bytes
      : Number(data.file_size_bytes ?? 0) || 0;

  return {
    version_name: versionName,
    build_number: buildNumber,
    file_name: fileName,
    file_size_bytes: fileSizeBytes,
    download_url: safeDownloadUrl,
    storage_path:
      typeof data.storage_path === 'string' && data.storage_path.trim()
        ? data.storage_path.trim()
        : LATEST_APK_STORAGE_PATH,
    release_notes:
      typeof data.release_notes === 'string' && data.release_notes.trim()
        ? data.release_notes.trim()
        : null,
    updated_at: typeof data.updated_at === 'string' ? data.updated_at : null,
    is_published: data.is_published !== false,
  };
}

export async function fetchLatestApkRelease(): Promise<{
  release: LatestApkRelease | null;
  error: string | null;
}> {
  const { data, error } = await callSupabaseRpc<Record<string, unknown>>(
    'uchat_get_latest_apk_release',
    {}
  );

  if (error) {
    return { release: null, error };
  }

  const normalized = normalizeReleaseRow(data);
  if (!normalized || normalized.is_published === false) {
    return { release: null, error: null };
  }

  return { release: normalized, error: null };
}

// =============================================================================
// 3. Admin Sign-In (`uchat_signin`) & Cloudflare R2 APK Upload
// =============================================================================

export async function signInUChatAdmin(
  rawUsername: string,
  password: string
): Promise<AdminSession> {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase backend is not configured.');
  }

  const cleanUsername = rawUsername.trim().replace(/^@+/, '');
  if (!cleanUsername || !password) {
    throw new Error('Enter your UChat admin username and password.');
  }

  const { data, error } = await callSupabaseRpc<Record<string, unknown>>(
    'uchat_signin',
    {
      p_username: cleanUsername,
      p_password: password,
    }
  );

  if (error || !data) {
    throw new Error(error || 'Invalid username or password.');
  }

  const sessionToken =
    typeof data.session_token === 'string' ? data.session_token.trim() : '';
  const signedInUsername =
    typeof data.username === 'string' && data.username.trim()
      ? data.username.trim()
      : cleanUsername;
  const userId =
    typeof data.user_id === 'string' ? data.user_id : String(data.user_id ?? '');
  const displayName =
    typeof data.display_name === 'string' && data.display_name.trim()
      ? data.display_name.trim()
      : signedInUsername;

  if (!sessionToken) {
    throw new Error('Sign-in did not return a valid session token.');
  }

  // Verify admin privileges via uchat_public_profile_preview
  const { profile, error: profileErr } =
    await fetchPublicProfilePreview(signedInUsername);

  if (profileErr) {
    throw new Error(`Could not verify admin role: ${profileErr}`);
  }

  if (!profile || profile.is_admin !== true) {
    throw new Error('Access denied. This account is not a UChat admin.');
  }

  return {
    user_id: userId,
    username: profile.username,
    display_name: profile.display_name || displayName,
    session_token: sessionToken,
  };
}

function sanitizeAsciiHeaderValue(raw: string, fallback: string): string {
  const cleaned = raw
    .replace(/[^\x20-\x7E]/g, '_')
    .replace(/[\r\n"\\]/g, '')
    .trim();
  return cleaned || fallback;
}

function uploadApkToR2WithProgress(params: {
  file: File;
  sessionToken: string;
  onProgress: (progress: ApkUploadProgress) => void;
}): Promise<{ url: string; key: string; size: number }> {
  const { file, sessionToken, onProgress } = params;
  const mediaApiUrl = getR2MediaApiUrl();
  const endpoint = `${mediaApiUrl}/upload/${LATEST_APK_STORAGE_PATH}`;
  const safeFileNameHeader = sanitizeAsciiHeaderValue(
    file.name,
    'uchat-latest.apk'
  );
  const safeTokenHeader = sanitizeAsciiHeaderValue(sessionToken, '');

  if (!safeTokenHeader) {
    return Promise.reject(
      new Error('Invalid admin session token. Please log out and sign in again.')
    );
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', endpoint, true);
    xhr.timeout = 0;
    xhr.withCredentials = false;

    try {
      xhr.setRequestHeader('x-uchat-token', safeTokenHeader);
      xhr.setRequestHeader('x-file-name', safeFileNameHeader);
      xhr.setRequestHeader(
        'Content-Type',
        'application/vnd.android.package-archive'
      );
    } catch (headerErr) {
      reject(
        new Error(
          headerErr instanceof Error
            ? `Invalid upload header: ${headerErr.message}`
            : 'Invalid upload request headers.'
        )
      );
      return;
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(95, Math.round((event.loaded / event.total) * 95));
        onProgress({
          percent: pct,
          loadedBytes: event.loaded,
          totalBytes: event.total,
          stage: 'Uploading APK to Cloudflare R2...',
        });
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        let parsed: R2UploadResponse | null = null;
        try {
          parsed = JSON.parse(xhr.responseText) as R2UploadResponse;
        } catch {
          reject(
            new Error(
              `R2 gateway returned an invalid JSON response (HTTP ${xhr.status}).`
            )
          );
          return;
        }

        const safeUrl = getSafeHttpUrl(parsed?.url);
        if (!parsed || parsed.ok === false || !safeUrl) {
          reject(
            new Error(
              parsed?.error ||
                parsed?.message ||
                'R2 upload succeeded without a valid public URL.'
            )
          );
          return;
        }

        onProgress({
          percent: 96,
          loadedBytes: file.size,
          totalBytes: file.size,
          stage: 'Publishing release metadata...',
        });

        resolve({
          url: safeUrl,
          key: parsed.key || LATEST_APK_STORAGE_PATH,
          size:
            typeof parsed.size === 'number' && parsed.size > 0
              ? Math.round(parsed.size)
              : Math.round(file.size),
        });
      } else {
        let details = xhr.responseText || xhr.statusText;
        try {
          const parsed = JSON.parse(xhr.responseText) as R2UploadResponse;
          details = parsed.message || parsed.error || details;
        } catch {
          // keep raw response text
        }
        if (xhr.status === 413) {
          reject(
            new Error(
              `APK file exceeds Cloudflare Worker upload limit (${formatFileSize(file.size)}).`
            )
          );
          return;
        }
        reject(new Error(`R2 upload failed (HTTP ${xhr.status}): ${details}`));
      }
    };

    xhr.onerror = () => {
      const origin =
        typeof window !== 'undefined' ? window.location.origin : '';
      const isProdOrigin = origin === 'https://uchatsocial.pages.dev';
      const hint = isProdOrigin
        ? 'Check your internet connection or verify the file size is within Cloudflare Worker limits (100 MB on Free plan).'
        : `Uploads to the R2 Media Gateway must be performed from https://uchatsocial.pages.dev/admin (current origin: ${origin || 'unknown'}).`;
      reject(new Error(`R2 upload network/CORS error. ${hint}`));
    };

    xhr.onabort = () => {
      reject(new Error('APK upload was cancelled.'));
    };

    xhr.ontimeout = () => {
      reject(new Error('APK upload timed out. Please try again.'));
    };

    xhr.send(file);
  });
}

export interface PublishAdminApkInput {
  file: File;
  versionName: string;
  buildNumber: number;
  releaseNotes: string;
  sessionToken: string;
  onProgress: (progress: ApkUploadProgress) => void;
}

export async function uploadAndPublishAdminApk(
  input: PublishAdminApkInput
): Promise<LatestApkRelease> {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase backend is not configured.');
  }

  if (!input.sessionToken) {
    throw new Error('Admin session expired. Please sign in again.');
  }

  const lowerFileName = input.file.name.toLowerCase();
  const isValidApk =
    lowerFileName.endsWith('.apk') ||
    lowerFileName.includes('.apk') ||
    input.file.type === 'application/vnd.android.package-archive';

  if (!isValidApk) {
    throw new Error('Please select a valid Android .apk file.');
  }

  if (input.file.size <= 0) {
    throw new Error('Selected APK file is empty.');
  }

  const cleanVersion = input.versionName.trim().replace(/^v/i, '');
  if (!cleanVersion) {
    throw new Error('Enter a valid Version Name (e.g., 1.15).');
  }

  const safeBuildNumber = Math.max(1, Math.floor(input.buildNumber));
  const normalizedFileName = lowerFileName.endsWith('.apk')
    ? input.file.name.trim()
    : `${input.file.name.trim() || `uchat-v${cleanVersion}`}.apk`;

  input.onProgress({
    percent: 1,
    loadedBytes: 0,
    totalBytes: input.file.size,
    stage: 'Connecting to Cloudflare R2...',
  });

  // 1. Upload APK binary via PUT to Cloudflare R2 Media Gateway
  const uploaded = await uploadApkToR2WithProgress({
    file: input.file,
    sessionToken: input.sessionToken,
    onProgress: input.onProgress,
  });

  // 2. Publish release metadata via Supabase RPC `uchat_admin_publish_apk_release`
  const versionedDownloadUrl = `${uploaded.url}${
    uploaded.url.includes('?') ? '&' : '?'
  }v=${Date.now()}`;

  const { error: publishErr } = await callSupabaseRpc<unknown>(
    'uchat_admin_publish_apk_release',
    {
      p_version_name: cleanVersion,
      p_build_number: safeBuildNumber,
      p_file_name: normalizedFileName,
      p_file_size_bytes: Math.round(uploaded.size),
      p_download_url: versionedDownloadUrl,
      p_storage_path: LATEST_APK_STORAGE_PATH,
      p_release_notes: input.releaseNotes.trim(),
    },
    input.sessionToken
  );

  if (publishErr) {
    throw new Error(`Release publish failed: ${publishErr}`);
  }

  // Ensure newly uploaded APK is marked published if the visibility RPC is deployed
  await callSupabaseRpc<unknown>(
    'uchat_admin_set_apk_published',
    { p_is_published: true },
    input.sessionToken
  ).catch(() => null);

  input.onProgress({
    percent: 100,
    loadedBytes: input.file.size,
    totalBytes: input.file.size,
    stage: 'APK published live on R2!',
  });

  // Immediately refresh all Download UChat buttons across the site
  window.dispatchEvent(new CustomEvent('uchat-apk-release-updated'));

  const refreshed = await fetchAdminApkRelease(input.sessionToken);
  if (refreshed.release) {
    return refreshed.release;
  }

  return {
    version_name: cleanVersion,
    build_number: safeBuildNumber,
    file_name: normalizedFileName,
    file_size_bytes: Math.round(uploaded.size),
    download_url: versionedDownloadUrl,
    storage_path: LATEST_APK_STORAGE_PATH,
    release_notes: input.releaseNotes.trim() || null,
    updated_at: new Date().toISOString(),
    is_published: true,
  };
}

// =============================================================================
// 4. Admin Release Visibility (Publish / Unpublish) & Delete APK Helpers
// =============================================================================

export async function fetchAdminApkRelease(sessionToken: string): Promise<{
  release: LatestApkRelease | null;
  error: string | null;
}> {
  if (!sessionToken) {
    return fetchLatestApkRelease();
  }

  const { data, error } = await callSupabaseRpc<Record<string, unknown>>(
    'uchat_admin_get_apk_release',
    {},
    sessionToken
  );

  if (error) {
    // Graceful fallback if the new admin SQL RPC hasn't been executed yet
    if (error.toLowerCase().includes('could not find the function')) {
      return fetchLatestApkRelease();
    }
    return { release: null, error };
  }

  return { release: normalizeReleaseRow(data), error: null };
}

export async function setAdminApkPublished(
  isPublished: boolean,
  sessionToken: string
): Promise<LatestApkRelease | null> {
  if (!sessionToken) {
    throw new Error('Admin session expired. Please sign in again.');
  }

  const { data, error } = await callSupabaseRpc<Record<string, unknown>>(
    'uchat_admin_set_apk_published',
    { p_is_published: isPublished },
    sessionToken
  );

  if (error) {
    throw new Error(error);
  }

  window.dispatchEvent(new CustomEvent('uchat-apk-release-updated'));
  return normalizeReleaseRow(data);
}

async function tryDeleteApkFromR2(
  storagePath: string,
  sessionToken: string
): Promise<void> {
  const cleanPath =
    (storagePath || LATEST_APK_STORAGE_PATH).replace(/^\/+/, '') ||
    LATEST_APK_STORAGE_PATH;
  const mediaApiUrl = getR2MediaApiUrl();
  const safeToken = sanitizeAsciiHeaderValue(sessionToken, '');
  if (!safeToken) return;

  const candidateUrls = [
    `${mediaApiUrl}/object/${cleanPath}`,
    `${mediaApiUrl}/delete/${cleanPath}`,
    `${mediaApiUrl}/upload/${cleanPath}`,
  ];

  for (const url of candidateUrls) {
    try {
      const res = await fetch(url, {
        method: 'DELETE',
        headers: {
          'x-uchat-token': safeToken,
        },
      });
      if (res.ok) {
        return;
      }
      if (res.status !== 404 && res.status !== 405) {
        return;
      }
    } catch {
      return;
    }
  }
}

export async function deleteAdminApkRelease(
  storagePath: string,
  sessionToken: string
): Promise<void> {
  if (!sessionToken) {
    throw new Error('Admin session expired. Please sign in again.');
  }

  // 1. Delete APK binary from Cloudflare R2 (best-effort across supported Worker DELETE routes)
  await tryDeleteApkFromR2(storagePath, sessionToken);

  // 2. Delete release record from Supabase Postgres via authenticated admin RPC
  const { error } = await callSupabaseRpc<unknown>(
    'uchat_admin_delete_apk_release',
    {},
    sessionToken
  );

  if (error) {
    throw new Error(`Delete failed: ${error}`);
  }

  window.dispatchEvent(new CustomEvent('uchat-apk-release-updated'));
}
