import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileArchive,
  LogOut,
  Trash2,
  Upload,
} from 'lucide-react';
import { useLatestApkRelease } from '../hooks/useLatestApkRelease';
import {
  AdminStoredReleaseItem,
  ApkUploadProgress,
  checkAdminDeviceAccess,
  checkCurrentAdminSession,
  deleteAdminUploadedFile,
  fetchAdminUploadedFiles,
  formatFileSize,
  formatReleaseDate,
  formatVersionTag,
  isSupabaseConfigured,
  MAX_APK_FILE_SIZE_MB,
  signInAdminWithUsername,
  signOutAdmin,
  uploadAdminReleaseFile,
} from '../lib/supabase';

interface AdminReleaseManagerPageProps {
  onNavigate: (path: string) => void;
}

export function AdminReleaseManagerPage({
  onNavigate,
}: AdminReleaseManagerPageProps) {
  const configured = isSupabaseConfigured();
  const { release, refresh: refreshLatest } = useLatestApkRelease();

  const [checkingAccess, setCheckingAccess] = useState(true);
  const [deviceBlocked, setDeviceBlocked] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);

  // Minimal Login Form (Username + Password only)
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Upload Form
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [versionName, setVersionName] = useState('');
  const [buildNumber, setBuildNumber] = useState('1');
  const [releaseNotes, setReleaseNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] =
    useState<ApkUploadProgress | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [justUploadedMessage, setJustUploadedMessage] = useState<string | null>(
    null
  );

  // Uploaded / Old Files List
  const [files, setFiles] = useState<AdminStoredReleaseItem[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loadUploadedFiles = useCallback(async () => {
    setLoadingFiles(true);
    setDeleteError(null);
    try {
      const list = await fetchAdminUploadedFiles();
      setFiles(list);
    } catch {
      setFiles([]);
    } finally {
      setLoadingFiles(false);
    }
  }, []);

  useEffect(() => {
    const nextBuild = (release?.build_number ?? 0) + 1;
    setBuildNumber(String(nextBuild));
  }, [release?.build_number]);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (!configured) {
        setCheckingAccess(false);
        return;
      }

      const access = await checkAdminDeviceAccess();
      if (cancelled) return;

      if (!access.allowed) {
        setDeviceBlocked(true);
        setCheckingAccess(false);
        return;
      }

      const sessionCheck = await checkCurrentAdminSession();
      if (cancelled) return;

      setIsSignedIn(sessionCheck.isAdmin);
      setCheckingAccess(false);

      if (sessionCheck.isAdmin) {
        void loadUploadedFiles();
      }
    }

    void init();
    return () => {
      cancelled = true;
    };
  }, [configured, loadUploadedFiles]);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError(null);
    setSigningIn(true);

    try {
      const result = await signInAdminWithUsername(username, password);
      if (result.deviceBlocked) {
        setDeviceBlocked(true);
        setIsSignedIn(false);
        return;
      }
      setIsSignedIn(true);
      setPassword('');
      await Promise.all([refreshLatest(), loadUploadedFiles()]);
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : 'Admin credentials failed.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setIsSignedIn(false);
    setSelectedFile(null);
    setUploadProgress(null);
    setUploadError(null);
    setJustUploadedMessage(null);
    setFiles([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    setJustUploadedMessage(null);
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);

    if (file && !versionName.trim()) {
      const match = file.name.match(/(\d+\.\d+(?:\.\d+)?)/);
      if (match?.[1]) {
        setVersionName(match[1]);
      }
    }
  };

  const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setUploadError(null);
    setJustUploadedMessage(null);

    if (!selectedFile) {
      setUploadError('Select an .apk or .zip file first.');
      return;
    }

    const parsedBuild = Number.parseInt(buildNumber.trim(), 10) || 1;
    setUploading(true);

    try {
      const published = await uploadAdminReleaseFile({
        file: selectedFile,
        versionName: versionName.trim() || '1.0',
        buildNumber: parsedBuild,
        releaseNotes,
        onProgress: (progress) => setUploadProgress(progress),
      });

      await Promise.all([refreshLatest(), loadUploadedFiles()]);
      setJustUploadedMessage(
        `Uploaded ${formatVersionTag(published.version_name)} (${published.file_name}) live.`
      );
      setSelectedFile(null);
      setVersionName('');
      setReleaseNotes('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (item: AdminStoredReleaseItem) => {
    setDeleteError(null);
    setDeletingId(item.id);
    try {
      await deleteAdminUploadedFile(item);
      await Promise.all([refreshLatest(), loadUploadedFiles()]);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'Failed to delete file.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Unregistered device -> "No page found"
  if (deviceBlocked) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#F8FAF9] px-5 text-center text-[#0B1A13]">
        <p className="font-mono text-xs font-semibold text-[#50685A]">404</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          No page found
        </h1>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mt-6 rounded-lg border border-[#0B2416]/15 bg-white px-4 py-2 text-sm font-medium text-[#0B1A13] transition-colors hover:border-[#0E7A3D]"
        >
          Go Home
        </button>
      </div>
    );
  }

  if (checkingAccess) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#F8FAF9] px-5 text-sm text-[#50685A]">
        Loading...
      </div>
    );
  }

  // Minimal Login Screen: ONLY Username & Password fields
  if (!isSignedIn) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#F8FAF9] px-5">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm space-y-4 rounded-2xl border border-[#0B2416]/12 bg-white p-7 shadow-sm"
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
              onChange={(event) => setUsername(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#0B2416]/15 bg-white px-3.5 py-2.5 text-sm text-[#0B1A13] outline-none focus:border-[#0E7A3D]"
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
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#0B2416]/15 bg-white px-3.5 py-2.5 text-sm text-[#0B1A13] outline-none focus:border-[#0E7A3D]"
            />
          </div>

          {loginError && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={signingIn}
            className="w-full rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-[#06140C] transition-colors hover:bg-[#20BD5A] disabled:opacity-60"
          >
            {signingIn ? 'Signing in...' : 'Log In'}
          </button>
        </form>
      </div>
    );
  }

  // Authenticated Admin Upload + File Management View
  return (
    <div className="min-h-dvh bg-[#F8FAF9] px-5 py-10 text-[#0B1A13] sm:px-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-xl font-bold tracking-tight">APK Manager</h1>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#0B2416]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1A13] transition-colors hover:border-red-400 hover:text-red-700"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Log Out</span>
          </button>
        </div>

        {/* Upload APK or ZIP Form */}
        <section className="rounded-2xl border border-[#0B2416]/12 bg-white p-6 shadow-sm">
          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label
                htmlFor="admin-release-file"
                className="block text-xs font-semibold text-[#0B1A13]"
              >
                Upload APK or ZIP (Max {MAX_APK_FILE_SIZE_MB} MB)
              </label>
              <label
                htmlFor="admin-release-file"
                className={`mt-1.5 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 py-4 transition-colors ${
                  selectedFile
                    ? 'border-[#0E7A3D] bg-[#E8F7EE]/70'
                    : 'border-[#0B2416]/20 bg-[#F8FAF9] hover:border-[#0E7A3D]'
                }`}
              >
                <FileArchive
                  className="h-5 w-5 shrink-0 text-[#0E7A3D]"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  {selectedFile ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#0B1A13]">
                        {selectedFile.name}
                      </p>
                      <p className="font-mono text-xs tabular-nums text-[#0E7A3D]">
                        {formatFileSize(selectedFile.size)}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-[#50685A]">
                      Select .apk or .zip file
                    </p>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  id="admin-release-file"
                  type="file"
                  accept=".apk,.zip,application/vnd.android.package-archive,application/zip"
                  onChange={handleFileChange}
                  disabled={uploading}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="admin-version"
                  className="block text-xs font-semibold text-[#0B1A13]"
                >
                  Version
                </label>
                <input
                  id="admin-version"
                  type="text"
                  required
                  disabled={uploading}
                  value={versionName}
                  onChange={(event) => setVersionName(event.target.value)}
                  placeholder="1.15"
                  className="mt-1 w-full rounded-lg border border-[#0B2416]/15 px-3.5 py-2 font-mono text-sm outline-none focus:border-[#0E7A3D]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-build"
                  className="block text-xs font-semibold text-[#0B1A13]"
                >
                  Build Number
                </label>
                <input
                  id="admin-build"
                  type="number"
                  min={1}
                  required
                  disabled={uploading}
                  value={buildNumber}
                  onChange={(event) => setBuildNumber(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#0B2416]/15 px-3.5 py-2 font-mono text-sm tabular-nums outline-none focus:border-[#0E7A3D]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-notes"
                className="block text-xs font-semibold text-[#0B1A13]"
              >
                Release Notes (Optional)
              </label>
              <input
                id="admin-notes"
                type="text"
                disabled={uploading}
                value={releaseNotes}
                onChange={(event) => setReleaseNotes(event.target.value)}
                placeholder="Optional notes"
                className="mt-1 w-full rounded-lg border border-[#0B2416]/15 px-3.5 py-2 text-sm outline-none focus:border-[#0E7A3D]"
              />
            </div>

            {uploadProgress && (
              <div className="rounded-xl border border-[#0E7A3D]/25 bg-[#F4FBF7] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#0B1A13]">
                    {uploadProgress.stage}
                  </span>
                  <span className="font-mono font-bold tabular-nums text-[#0E7A3D]">
                    {uploadProgress.percent}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#DCECE2]">
                  <div
                    className="h-full rounded-full bg-[#25D366] transition-all duration-150"
                    style={{ width: `${uploadProgress.percent}%` }}
                  />
                </div>
                <p className="mt-1.5 font-mono text-[11px] tabular-nums text-[#50685A]">
                  {formatFileSize(uploadProgress.loadedBytes)} /{' '}
                  {formatFileSize(uploadProgress.totalBytes)}
                </p>
              </div>
            )}

            {uploadError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {justUploadedMessage && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0E7A3D]/30 bg-[#E8F7EE] px-4 py-3 text-xs text-[#0B1A13]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0E7A3D]" />
                  <span className="font-medium">{justUploadedMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1A13] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1B3A29]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Log Out</span>
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-[#06140C] transition-colors hover:bg-[#20BD5A] disabled:cursor-not-allowed disabled:opacity-55"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
            </button>
          </form>
        </section>

        {/* Uploaded / Old APK & ZIP Files with Complete Delete */}
        <section className="rounded-2xl border border-[#0B2416]/12 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-[#0B1A13]">
              Uploaded APK / ZIP Files ({files.length})
            </h2>
          </div>

          {deleteError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{deleteError}</span>
            </div>
          )}

          {loadingFiles ? (
            <p className="mt-4 text-xs text-[#50685A]">Loading files...</p>
          ) : files.length === 0 ? (
            <p className="mt-4 text-xs text-[#50685A]">
              No APK or ZIP files uploaded.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[#0B2416]/10">
              {files.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-mono text-xs font-semibold text-[#0B1A13]">
                        {item.fileName}
                      </p>
                      {item.isLatest && (
                        <span className="rounded bg-[#E8F7EE] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0E7A3D]">
                          LIVE
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#50685A]">
                      {item.versionName
                        ? `${formatVersionTag(item.versionName)} · Build ${item.buildNumber ?? 1} · `
                        : ''}
                      {formatFileSize(item.fileSizeBytes)}
                      {item.updatedAt
                        ? ` · ${formatReleaseDate(item.updatedAt)}`
                        : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={deletingId === item.id}
                    onClick={() => void handleDeleteFile(item)}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {deletingId === item.id ? 'Deleting...' : 'Delete'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
