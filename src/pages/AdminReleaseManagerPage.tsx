import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  FileArchive,
  HardDrive,
  LogOut,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  AdminApkFileItem,
  AppReleaseRecord,
  checkAdminDeviceAccess,
  deleteAdminApkFile,
  fetchAdminApkFiles,
  fetchUserProfileSafely,
  formatFileSize,
  formatReleaseDate,
  getPermanentLatestApkUrl,
  getSupabaseClient,
  isSupportedReleaseFileName,
  isUChatAdminProfile,
  MAX_APK_FILE_SIZE_BYTES,
  MAX_APK_FILE_SIZE_MB,
  publishApkRelease,
  registerCurrentAdminDevice,
  resolveAdminLoginEmails,
  UserProfileRecord,
  verifyIsUChatAdmin,
} from '../lib/supabase';

interface AdminReleaseManagerPageProps {
  onNavigate: (path: string) => void;
}

export function AdminReleaseManagerPage({
  onNavigate,
}: AdminReleaseManagerPageProps) {
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [deviceAllowed, setDeviceAllowed] = useState(false);

  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);

  // Minimal Login Form State (Username + Password only)
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // APK Upload State
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [versionName, setVersionName] = useState('1.12');
  const [buildNumber, setBuildNumber] = useState('12');
  const [releaseNotes, setReleaseNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStage, setUploadStage] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [publishedRelease, setPublishedRelease] =
    useState<AppReleaseRecord | null>(null);
  const [copiedDirectLink, setCopiedDirectLink] = useState(false);

  // Uploaded APK Files Storage Management State (live + old)
  const [storedApks, setStoredApks] = useState<AdminApkFileItem[]>([]);
  const [loadingStoredApks, setLoadingStoredApks] = useState(false);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [deletingAll, setDeletingAll] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  const isAdmin = isUChatAdminProfile(profile);
  const directApkUrl = getPermanentLatestApkUrl();

  const loadStoredApkFiles = useCallback(async () => {
    setLoadingStoredApks(true);
    setStorageError(null);
    try {
      const { items, latestRelease, error } = await fetchAdminApkFiles();
      if (error) {
        setStorageError(error);
      }
      setStoredApks(items);
      if (latestRelease) {
        setBuildNumber(String((latestRelease.build_number || 1) + 1));
      }
    } finally {
      setLoadingStoredApks(false);
    }
  }, []);

  const initializeAdminPage = useCallback(async () => {
    setCheckingAccess(true);
    try {
      // 1. Check whether this device is allowed (unregistered yet OR matches the first registered admin device)
      const access = await checkAdminDeviceAccess();
      if (!access.allowed) {
        setDeviceAllowed(false);
        document.title = '404 — No page found';
        return;
      }

      setDeviceAllowed(true);

      const supabase = getSupabaseClient();
      if (!supabase) return;

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        const resolvedProfile = await fetchUserProfileSafely(
          session.user.id,
          session.user.user_metadata as Record<string, unknown> | undefined,
          session.user.email
        );

        const authorized = await verifyIsUChatAdmin(resolvedProfile);
        if (authorized) {
          // Verify/register this device in Supabase
          const reg = await registerCurrentAdminDevice();
          if (!reg.allowed) {
            await supabase.auth.signOut();
            setDeviceAllowed(false);
            document.title = '404 — No page found';
            return;
          }
          setSessionUserId(session.user.id);
          setProfile({ ...resolvedProfile, is_admin: true });
          await loadStoredApkFiles();
        } else {
          await supabase.auth.signOut();
          setSessionUserId(null);
          setProfile(null);
        }
      } else {
        setSessionUserId(null);
        setProfile(null);
      }
    } finally {
      setCheckingAccess(false);
    }
  }, [loadStoredApkFiles]);

  useEffect(() => {
    void initializeAdminPage();
  }, [initializeAdminPage]);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginError(null);

    const supabase = getSupabaseClient();
    if (!supabase) {
      setLoginError('Service unavailable.');
      return;
    }

    const rawUsername = username.trim();
    if (!rawUsername || !password) {
      setLoginError('Enter username and password.');
      return;
    }

    setLoginLoading(true);
    try {
      const candidateEmails = await resolveAdminLoginEmails(rawUsername);

      let signedInUser: {
        id: string;
        email?: string | null;
        user_metadata?: Record<string, unknown>;
      } | null = null;
      let lastError = 'Invalid username or password.';

      for (const email of candidateEmails) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (!error && data.user) {
          signedInUser = data.user;
          break;
        }
        if (error) {
          lastError = error.message;
        }
      }

      if (!signedInUser) {
        setLoginError(lastError);
        return;
      }

      const resolvedProfile = await fetchUserProfileSafely(
        signedInUser.id,
        signedInUser.user_metadata,
        signedInUser.email
      );

      const authorized = await verifyIsUChatAdmin(resolvedProfile);
      if (!authorized) {
        await supabase.auth.signOut();
        setLoginError('Invalid admin credentials.');
        return;
      }

      // Register this device as the first (and only) authorized admin device
      const registration = await registerCurrentAdminDevice();
      if (!registration.allowed) {
        await supabase.auth.signOut();
        setDeviceAllowed(false);
        document.title = '404 — No page found';
        return;
      }

      setPassword('');
      setSessionUserId(signedInUser.id);
      setProfile({ ...resolvedProfile, is_admin: true });
      await loadStoredApkFiles();
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogOut = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSessionUserId(null);
    setProfile(null);
    setPublishedRelease(null);
    setSelectedFile(null);
    setUploadProgress(0);
    setUploadStage('');
    setUploadError(null);
    setStoredApks([]);
    setConfirmDeleteKey(null);
    setConfirmDeleteAll(false);
    setStorageError(null);
    setUsername('');
    setPassword('');
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (!isSupportedReleaseFileName(file.name)) {
      setUploadError('Please select a valid .zip or .apk file.');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }
    if (file.size > MAX_APK_FILE_SIZE_BYTES) {
      setUploadError(
        `File is ${formatFileSize(file.size)}. Maximum allowed size is ${MAX_APK_FILE_SIZE_MB} MB.`
      );
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }
    setSelectedFile(file);
  };

  const handleUploadApk = async (event: React.FormEvent) => {
    event.preventDefault();
    setUploadError(null);

    if (!selectedFile) {
      setUploadError('Please select a .zip or .apk file.');
      return;
    }

    if (selectedFile.size > MAX_APK_FILE_SIZE_BYTES) {
      setUploadError(
        `File is ${formatFileSize(selectedFile.size)}. Maximum allowed size is ${MAX_APK_FILE_SIZE_MB} MB.`
      );
      return;
    }

    const cleanVer = versionName.trim().replace(/^v/i, '');
    const parsedBuild = Number.parseInt(buildNumber.trim(), 10);

    if (!cleanVer) {
      setUploadError('Enter a Version Name (e.g. 1.12).');
      return;
    }

    if (Number.isNaN(parsedBuild) || parsedBuild < 1) {
      setUploadError('Enter a valid Build Number.');
      return;
    }

    setUploading(true);
    setUploadProgress(1);
    setUploadStage('Starting upload...');

    try {
      const saved = await publishApkRelease({
        file: selectedFile,
        versionName: cleanVer,
        buildNumber: parsedBuild,
        releaseNotes,
        onProgress: (percent, stage) => {
          setUploadProgress(percent);
          setUploadStage(stage);
        },
      });

      setPublishedRelease(saved);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      await loadStoredApkFiles();
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'APK upload failed.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteStoredApk = async (item: AdminApkFileItem) => {
    setStorageError(null);
    setDeletingKey(item.key);
    try {
      await deleteAdminApkFile(item);
      setConfirmDeleteKey(null);
      await loadStoredApkFiles();
    } catch (err) {
      setStorageError(
        err instanceof Error ? err.message : 'Failed to delete APK file.'
      );
    } finally {
      setDeletingKey(null);
    }
  };

  const handleDeleteAllStoredApks = async () => {
    if (storedApks.length === 0) return;
    setStorageError(null);
    setDeletingAll(true);
    try {
      for (const item of storedApks) {
        await deleteAdminApkFile(item);
      }
      setStoredApks([]);
      setConfirmDeleteAll(false);
      setConfirmDeleteKey(null);
      await loadStoredApkFiles();
    } catch (err) {
      setStorageError(
        err instanceof Error
          ? err.message
          : 'Failed to delete some APK files.'
      );
      await loadStoredApkFiles();
    } finally {
      setDeletingAll(false);
    }
  };

  const handleCopyDirectLink = async () => {
    const link = publishedRelease?.download_url || directApkUrl;
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedDirectLink(true);
      window.setTimeout(() => setCopiedDirectLink(false), 2000);
    } catch {
      setCopiedDirectLink(false);
    }
  };

  // While checking device access, render neutral blank canvas so unauthorized devices never see any flash of login UI
  if (checkingAccess) {
    return <div className="min-h-screen bg-[#F8FAF9]" />;
  }

  // Unregistered device -> show "No page found"
  if (!deviceAllowed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAF9] px-5 text-center">
        <p className="font-mono text-sm font-semibold text-[#50685A]">404</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0B1A13]">
          No page found
        </h1>
        <p className="mt-2 max-w-sm text-sm text-[#50685A]">
          The page you are looking for does not exist or has been moved.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#0B2416]/15 bg-white px-5 py-2 text-sm font-medium text-[#0B1A13] transition-colors duration-150 hover:border-[#0E7A3D] hover:text-[#0E7A3D]"
        >
          Go to Home
        </button>
      </div>
    );
  }

  // Authorized device, NOT logged in -> ONLY Username & Password fields
  if (!sessionUserId || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAF9] px-5">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm space-y-4 rounded-2xl border border-[#0B2416]/10 bg-white p-7 shadow-xs"
        >
          <div>
            <label
              htmlFor="admin-username"
              className="block text-xs font-semibold text-[#0B1A13]"
            >
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              className="mt-1.5 w-full rounded-lg border border-[#0B2416]/15 bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#0B1A13] placeholder-[#50685A]/70 focus:border-[#0E7A3D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-[#0B1A13]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="mt-1.5 w-full rounded-lg border border-[#0B2416]/15 bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#0B1A13] placeholder-[#50685A]/70 focus:border-[#0E7A3D] focus:bg-white focus:outline-none"
            />
          </div>

          {loginError && (
            <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loginLoading}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A] disabled:opacity-50"
          >
            {loginLoading ? 'Signing in...' : 'Log In'}
          </button>
        </form>
      </div>
    );
  }

  // Logged in as Admin -> After APK upload finishes, directly show success + Copy Direct APK Link + Log Out button
  if (publishedRelease) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAF9] px-5">
        <div className="w-full max-w-md rounded-2xl border border-[#17B274]/35 bg-white p-7 shadow-xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2
              className="h-6 w-6 shrink-0 text-[#0E7A3D]"
              aria-hidden="true"
            />
            <div>
              <h1 className="text-lg font-bold text-[#0B1A13]">
                APK Uploaded (v{publishedRelease.version_name} · Build{' '}
                {publishedRelease.build_number})
              </h1>
              <p className="font-mono text-xs tabular-nums text-[#50685A]">
                {formatFileSize(publishedRelease.file_size_bytes)}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[#0B2416]/10 bg-[#F8FAF9] p-3">
            <p className="break-all font-mono text-xs text-[#0B1A13]">
              {publishedRelease.download_url || directApkUrl}
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleCopyDirectLink}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
            >
              {copiedDirectLink ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Direct APK Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Direct APK Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleLogOut}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#0B2416]/20 bg-[#0B1A13] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#173023]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Log Out</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPublishedRelease(null);
                setUploadProgress(0);
                setUploadStage('');
              }}
              className="inline-flex min-h-[40px] w-full items-center justify-center rounded-lg border border-[#0B2416]/12 bg-[#F8FAF9] px-4 py-2 text-xs font-semibold text-[#50685A] transition-colors duration-150 hover:border-[#0E7A3D] hover:text-[#0B1A13]"
            >
              Manage Uploaded APK Files
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalStoredApkBytes = storedApks.reduce(
    (sum, item) => sum + (item.fileSizeBytes || 0),
    0
  );

  // Logged in as Admin -> Clean APK Upload Form + Uploaded APK Files Manager
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAF9] px-5 py-10">
      <div className="w-full max-w-md space-y-5">
        <div className="rounded-2xl border border-[#0B2416]/10 bg-white p-7 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-lg font-bold text-[#0B1A13]">
              Upload Release (ZIP / APK)
            </h1>
            <button
              type="button"
              onClick={handleLogOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B2416]/15 bg-[#F8FAF9] px-3 py-1.5 text-xs font-semibold text-[#0B1A13] transition-colors duration-150 hover:border-[#0E7A3D]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Log Out</span>
            </button>
          </div>

          <form onSubmit={handleUploadApk} className="mt-5 space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="apk-file-input"
                  className="block text-xs font-semibold text-[#0B1A13]"
                >
                  Release File (.zip or .apk)
                </label>
                <span className="font-mono text-[11px] text-[#50685A]">
                  Max {MAX_APK_FILE_SIZE_MB} MB
                </span>
              </div>
              <input
                ref={fileInputRef}
                id="apk-file-input"
                type="file"
                accept=".zip,.apk,application/zip,application/x-zip-compressed,application/vnd.android.package-archive"
                onChange={handleFileChange}
                disabled={uploading}
                className="mt-1.5 block w-full cursor-pointer rounded-xl border border-dashed border-[#0B2416]/25 bg-[#F8FAF9] px-3.5 py-3 text-xs text-[#0B1A13] file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#25D366] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#06140C] hover:border-[#0E7A3D]"
              />
              {selectedFile && (
                <div className="mt-2 flex items-center justify-between rounded-lg border border-[#17B274]/30 bg-[#E8F7EE] px-3 py-2 font-mono text-xs">
                  <span className="flex items-center gap-1.5 truncate text-[#0B1A13]">
                    <FileArchive
                      className="h-3.5 w-3.5 shrink-0 text-[#0E7A3D]"
                      aria-hidden="true"
                    />
                    <span className="truncate">{selectedFile.name}</span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-[#0E7A3D]">
                    {formatFileSize(selectedFile.size)}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="apk-version-name"
                  className="block text-xs font-semibold text-[#0B1A13]"
                >
                  Version Name
                </label>
                <input
                  id="apk-version-name"
                  type="text"
                  required
                  disabled={uploading}
                  value={versionName}
                  onChange={(e) => setVersionName(e.target.value)}
                  placeholder="1.12"
                  className="mt-1.5 w-full rounded-lg border border-[#0B2416]/15 bg-[#F8FAF9] px-3 py-2 font-mono text-sm tabular-nums text-[#0B1A13] focus:border-[#0E7A3D] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="apk-build-number"
                  className="block text-xs font-semibold text-[#0B1A13]"
                >
                  Build Number
                </label>
                <input
                  id="apk-build-number"
                  type="number"
                  min={1}
                  required
                  disabled={uploading}
                  value={buildNumber}
                  onChange={(e) => setBuildNumber(e.target.value)}
                  placeholder="12"
                  className="mt-1.5 w-full rounded-lg border border-[#0B2416]/15 bg-[#F8FAF9] px-3 py-2 font-mono text-sm tabular-nums text-[#0B1A13] focus:border-[#0E7A3D] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="apk-release-notes"
                className="block text-xs font-semibold text-[#0B1A13]"
              >
                Release Notes
              </label>
              <textarea
                id="apk-release-notes"
                rows={3}
                disabled={uploading}
                value={releaseNotes}
                onChange={(e) => setReleaseNotes(e.target.value)}
                placeholder="What's new in this release..."
                className="mt-1.5 w-full rounded-lg border border-[#0B2416]/15 bg-[#F8FAF9] px-3 py-2 text-sm text-[#0B1A13] placeholder-[#50685A]/70 focus:border-[#0E7A3D] focus:bg-white focus:outline-none"
              />
            </div>

            {(uploading || uploadProgress > 0) && (
              <div className="rounded-xl border border-[#17B274]/35 bg-[#E8F7EE] p-3.5">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0B1A13]">
                  <span className="truncate">{uploadStage}</span>
                  <span className="font-mono tabular-nums text-[#0E7A3D]">
                    {uploadProgress}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-[#25D366] transition-all duration-150"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {uploadError && (
              <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-800">
                {uploadError}
              </p>
            )}

            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UploadCloud className="h-4 w-4" aria-hidden="true" />
              <span>
                {uploading ? `Uploading (${uploadProgress}%)...` : 'Upload APK'}
              </span>
            </button>
          </form>
        </div>

        {/* Uploaded APK Files (Live & Old) Storage Cleanup */}
        <div className="rounded-2xl border border-[#0B2416]/10 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <HardDrive
                className="h-4 w-4 text-[#0E7A3D]"
                aria-hidden="true"
              />
              <h2 className="text-sm font-bold text-[#0B1A13]">
                Uploaded APK Files
              </h2>
            </div>

            {storedApks.length > 0 && (
              <span className="font-mono text-xs tabular-nums text-[#50685A]">
                {storedApks.length} {storedApks.length === 1 ? 'file' : 'files'}
                {totalStoredApkBytes > 0
                  ? ` · ${formatFileSize(totalStoredApkBytes)}`
                  : ''}
              </span>
            )}
          </div>

          <p className="mt-1.5 text-[11px] leading-relaxed text-[#50685A]">
            Delete old or live APK files to free Supabase Storage. If the live
            APK is deleted, website download buttons become linkless until a new
            APK is uploaded.
          </p>

          {storageError && (
            <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
              {storageError}
            </p>
          )}

          {loadingStoredApks ? (
            <p className="mt-4 text-xs text-[#50685A]">
              Loading APK files...
            </p>
          ) : storedApks.length === 0 ? (
            <p className="mt-3 text-xs text-[#50685A]">
              No APK files in storage. Website download buttons are currently
              linkless.
            </p>
          ) : (
            <>
              <ul className="mt-4 divide-y divide-[#0B2416]/8">
                {storedApks.map((item) => {
                  const isDeleting = deletingKey === item.key || deletingAll;
                  const isConfirming = confirmDeleteKey === item.key;

                  return (
                    <li
                      key={item.key}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-xs font-semibold text-[#0B1A13]">
                            {item.versionLabel}
                          </p>
                          <span
                            className={`shrink-0 font-mono text-[10px] font-semibold ${
                              item.isLive ? 'text-[#0E7A3D]' : 'text-[#50685A]'
                            }`}
                          >
                            {item.isLive ? '· Live' : '· Old'}
                          </span>
                        </div>
                        <p className="truncate font-mono text-[11px] text-[#50685A]">
                          {item.fileName}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#50685A]">
                          {item.fileSizeBytes > 0
                            ? formatFileSize(item.fileSizeBytes)
                            : 'Size unknown'}
                          {item.updatedAt
                            ? ` · ${formatReleaseDate(item.updatedAt)}`
                            : ''}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {isConfirming ? (
                          <>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleDeleteStoredApk(item)}
                              className="inline-flex items-center rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-red-700 disabled:opacity-50"
                            >
                              {isDeleting ? 'Deleting...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmDeleteKey(null)}
                              className="inline-flex items-center rounded-lg border border-[#0B2416]/15 bg-white px-2.5 py-1.5 text-xs font-medium text-[#50685A] transition-colors duration-150 hover:text-[#0B1A13]"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => {
                              setConfirmDeleteAll(false);
                              setConfirmDeleteKey(item.key);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition-colors duration-150 hover:border-red-300 hover:bg-red-100 disabled:opacity-50"
                            aria-label={`Delete ${item.fileName}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>

              {storedApks.length > 1 && (
                <div className="mt-4 border-t border-[#0B2416]/8 pt-3">
                  {confirmDeleteAll ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-red-700">
                        Delete all {storedApks.length} APK files?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={deletingAll}
                          onClick={handleDeleteAllStoredApks}
                          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-red-700 disabled:opacity-50"
                        >
                          {deletingAll ? 'Deleting...' : 'Delete All'}
                        </button>
                        <button
                          type="button"
                          disabled={deletingAll}
                          onClick={() => setConfirmDeleteAll(false)}
                          className="rounded-lg border border-[#0B2416]/15 bg-white px-2.5 py-1.5 text-xs font-medium text-[#50685A]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={deletingAll || deletingKey !== null}
                      onClick={() => {
                        setConfirmDeleteKey(null);
                        setConfirmDeleteAll(true);
                      }}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition-colors duration-150 hover:border-red-300 hover:bg-red-100 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        Delete All APKs
                        {totalStoredApkBytes > 0
                          ? ` (Free ${formatFileSize(totalStoredApkBytes)})`
                          : ''}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
