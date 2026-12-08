import { createClient, SupabaseClient } from '@supabase/supabase-js';

declare const __UCHAT_SUPABASE_URL__: string | undefined;
declare const __UCHAT_SUPABASE_ANON_KEY__: string | undefined;

export const UCHAT_MEDIA_BUCKET = 'uchat-media';
export const LATEST_APK_STORAGE_PATH = 'releases/uchat-latest.apk';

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
  username?: string | null;
  username_lower?: string | null;
  display_name?: string | null;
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
  if (!base || base.includes('YOUR_PROJECT_ID')) {
    return `/storage/v1/object/public/${UCHAT_MEDIA_BUCKET}/${LATEST_APK_STORAGE_PATH}`;
  }
  return `${base}/storage/v1/object/public/${UCHAT_MEDIA_BUCKET}/${LATEST_APK_STORAGE_PATH}`;
}

export function getVersionedArchivePath(
  versionName: string,
  buildNumber: number | string
): string {
  const cleanVer = versionName.trim().replace(/^v/i, '').replace(/[^a-zA-Z0-9._-]/g, '');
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
  if (!base || base.includes('YOUR_PROJECT_ID')) {
    return `/storage/v1/object/public/${UCHAT_MEDIA_BUCKET}/${archivePath}`;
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

export async function fetchLatestApkRelease(): Promise<AppReleaseRecord | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('app_releases')
    .select('*')
    .eq('platform', 'android')
    .order('is_latest', { ascending: false })
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data as AppReleaseRecord;
}

export async function fetchAllApkReleases(): Promise<AppReleaseRecord[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('app_releases')
    .select('*')
    .eq('platform', 'android')
    .order('updated_at', { ascending: false })
    .limit(20);

  if (error || !data) return [];
  return data as AppReleaseRecord[];
}

/**
 * Uploads a single file to Supabase Storage using XMLHttpRequest with `x-upsert: true`
 * so we get real-time byte-by-byte upload progress percentage.
 * Falls back to `supabase.storage.from('uchat-media').upload(..., { upsert: true })` if needed.
 */
async function uploadFileToStorageWithProgress(params: {
  objectPath: string;
  file: File;
  accessToken: string;
  onProgress: (fraction: number) => void;
}): Promise<void> {
  const { objectPath, file, accessToken, onProgress } = params;
  const endpoint = `${SUPABASE_URL}/storage/v1/object/${UCHAT_MEDIA_BUCKET}/${objectPath}`;

  try {
    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', endpoint, true);
      xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
      xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY);
      xhr.setRequestHeader('x-upsert', 'true');
      xhr.setRequestHeader(
        'cache-control',
        'public, max-age=60, must-revalidate'
      );
      xhr.setRequestHeader(
        'Content-Type',
        file.type || 'application/vnd.android.package-archive'
      );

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
            new Error(
              `Storage upload failed (${xhr.status}): ${xhr.responseText || xhr.statusText}`
            )
          );
        }
      };

      xhr.onerror = () => {
        reject(new Error('Network error while uploading APK to Supabase Storage.'));
      };

      xhr.send(file);
    });
  } catch (xhrError) {
    // Fallback to standard supabase-js storage upload with upsert: true
    const supabase = getSupabaseClient();
    if (!supabase) throw xhrError;

    const { error } = await supabase.storage
      .from(UCHAT_MEDIA_BUCKET)
      .upload(objectPath, file, {
        upsert: true,
        contentType: 'application/vnd.android.package-archive',
        cacheControl: '60',
      });

    if (error) {
      throw new Error(error.message);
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
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or SUPABASE_URL and SUPABASE_ANON_KEY).'
    );
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token || !session.user) {
    throw new Error('You must be signed in as an admin to upload an APK release.');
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
      input.onProgress(
        pct,
        `Uploading permanent latest APK (${LATEST_APK_STORAGE_PATH})...`
      );
    },
  });

  // Step 2: Upload to `releases/uchat-v${versionName}-b${buildNumber}.apk` with upsert: true (48% -> 92%)
  input.onProgress(50, `Uploading archive ${archivePath}...`);
  await uploadFileToStorageWithProgress({
    objectPath: archivePath,
    file: input.file,
    accessToken: session.access_token,
    onProgress: (fraction) => {
      const pct = Math.round(50 + fraction * 42);
      input.onProgress(
        pct,
        `Uploading versioned archive (${archivePath})...`
      );
    },
  });

  // Step 3: Mark previous releases as is_latest = false and insert/update public.app_releases (92% -> 100%)
  input.onProgress(94, 'Saving release metadata to public.app_releases...');

  await supabase
    .from('app_releases')
    .update({ is_latest: false })
    .eq('platform', 'android')
    .eq('is_latest', true);

  // Check if a row with the same version_name & build_number already exists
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

  input.onProgress(100, 'APK release published!');
  window.dispatchEvent(new CustomEvent('uchat-apk-release-updated'));
  return savedRow;
}
