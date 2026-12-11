import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileArchive,
  LogOut,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { UChatLogo } from '../components/UChatLogo';
import {
  AdminSession,
  ApkUploadProgress,
  buildForceDownloadUrl,
  deleteAdminApkRelease,
  fetchAdminApkRelease,
  formatFileSize,
  formatReleaseDate,
  formatVersionTag,
  getR2MediaApiUrl,
  isCloudflareR2Url,
  isSupabaseConfigured,
  LatestApkRelease,
  MAX_APK_FILE_SIZE_MB,
  PUBLIC_DOWNLOAD_PAGE_URL,
  setAdminApkPublished,
  signInUChatAdmin,
  uploadAndPublishAdminApk,
} from '../lib/supabase';

interface AdminPageProps {
  onNavigate: (path: string) => void;
}

export function AdminPage({ onNavigate }: AdminPageProps) {
  const configured = isSupabaseConfigured();

  // Admin session token is kept strictly in memory (never stored in localStorage/sessionStorage)
  const [session, setSession] = useState<AdminSession | null>(null);

  // Admin release state (includes unpublished releases so admin can re-publish or delete)
  const [adminRelease, setAdminRelease] = useState<LatestApkRelease | null>(
    null
  );
  const [loadingRelease, setLoadingRelease] = useState(false);

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Upload form state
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

  // Publish toggle + Delete states
  const [togglingVisibility, setTogglingVisibility] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deletingApk, setDeletingApk] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const loadAdminRelease = useCallback(async (token: string) => {
    setLoadingRelease(true);
    try {
      const result = await fetchAdminApkRelease(token);
      setAdminRelease(result.release);
    } finally {
      setLoadingRelease(false);
    }
  }, []);

  // Auto-increment build number whenever the stored release loads or updates
  useEffect(() => {
    const nextBuild = (adminRelease?.build_number ?? 0) + 1;
    setBuildNumber(String(nextBuild));
  }, [adminRelease?.build_number]);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError(null);
    setSigningIn(true);

    try {
      const adminSession = await signInUChatAdmin(username, password);
      setSession(adminSession);
      setPassword('');
      await loadAdminRelease(adminSession.session_token);
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : 'Admin credentials failed.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = () => {
    setSession(null);
    setAdminRelease(null);
    setSelectedFile(null);
    setUploadProgress(null);
    setUploadError(null);
    setJustUploadedMessage(null);
    setActionError(null);
    setActionSuccess(null);
    setConfirmingDelete(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCopyDownloadLink = async () => {
    try {
      await navigator.clipboard.writeText(PUBLIC_DOWNLOAD_PAGE_URL);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleTogglePublish = async () => {
    if (!session || !adminRelease) return;
    setActionError(null);
    setActionSuccess(null);
    setTogglingVisibility(true);

    const nextPublished = !adminRelease.is_published;
    try {
      const updated = await setAdminApkPublished(
        nextPublished,
        session.session_token
      );
      if (updated) {
        setAdminRelease(updated);
      } else {
        setAdminRelease((prev) =>
          prev ? { ...prev, is_published: nextPublished } : prev
        );
      }
      setActionSuccess(
        nextPublished
          ? 'APK is now Published — Download buttons are visible on the website and profile pages.'
          : 'APK is now Unpublished — Download buttons are hidden across the website and profile pages.'
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Could not update publish status. Run the updated SQL first.'
      );
    } finally {
      setTogglingVisibility(false);
    }
  };

  const handleDeleteApk = async () => {
    if (!session || !adminRelease) return;
    setActionError(null);
    setActionSuccess(null);
    setDeletingApk(true);

    try {
      await deleteAdminApkRelease(
        adminRelease.storage_path,
        session.session_token
      );
      setAdminRelease(null);
      setConfirmingDelete(false);
      setJustUploadedMessage(null);
      setActionSuccess(
        'APK deleted completely. Download buttons are now hidden until you upload a new APK.'
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to delete APK file.'
      );
    } finally {
      setDeletingApk(false);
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
    if (!session) return;

    setUploadError(null);
    setJustUploadedMessage(null);
    setActionError(null);
    setActionSuccess(null);

    if (!selectedFile) {
      setUploadError('Please select a valid .apk file.');
      return;
    }

    const parsedBuild = Number.parseInt(buildNumber.trim(), 10);
    if (!Number.isFinite(parsedBuild) || parsedBuild < 1) {
      setUploadError('Enter a valid positive Build Number.');
      return;
    }

    setUploading(true);

    try {
      const published = await uploadAndPublishAdminApk({
        file: selectedFile,
        versionName: versionName.trim(),
        buildNumber: parsedBuild,
        releaseNotes,
        sessionToken: session.session_token,
        onProgress: (progress) => setUploadProgress(progress),
      });

      setAdminRelease(published);
      setConfirmingDelete(false);
      setJustUploadedMessage(
        `Published ${formatVersionTag(published.version_name)} (Build ${published.build_number}) on Cloudflare R2 — all Download UChat buttons updated.`
      );
      setSelectedFile(null);
      setVersionName('');
      setReleaseNotes('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setUploadProgress(null);
      setUploadError(err instanceof Error ? err.message : 'APK upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const directApkUrl = adminRelease
    ? buildForceDownloadUrl(adminRelease.download_url, adminRelease.file_name)
    : '';
  const liveIsR2 = Boolean(
    adminRelease && isCloudflareR2Url(adminRelease.download_url)
  );
  const isPublished = Boolean(adminRelease?.is_published);

  // Minimal Login Screen: Username + Password matching UChat UI
  if (!session) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#F8FAF9] px-5 py-12">
        <div className="w-full max-w-sm rounded-2xl border border-[#0B2416]/12 bg-white p-7 shadow-sm">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <UChatLogo size={30} />
              <span className="text-base font-bold tracking-tight text-[#0B1A13]">
                UChat Admin
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#50685A] transition-colors hover:text-[#0B1A13]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </button>
          </div>

          {!configured && (
            <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              Supabase environment variables are not configured in this preview.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-semibold text-[#0B1A13]"
              >
                Admin @username
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="@username"
                className="mt-1.5 w-full rounded-lg border border-[#0B2416]/15 bg-white px-3.5 py-2.5 text-sm text-[#0B1A13] outline-none transition-colors focus:border-[#0E7A3D]"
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
                placeholder="Password"
                className="mt-1.5 w-full rounded-lg border border-[#0B2416]/15 bg-white px-3.5 py-2.5 text-sm text-[#0B1A13] outline-none transition-colors focus:border-[#0E7A3D]"
              />
            </div>

            {loginError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={signingIn || !configured}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-[#06140C] transition-colors hover:bg-[#20BD5A] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {signingIn ? 'Verifying admin...' : 'Log In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Authenticated Admin APK Release Manager (Cloudflare R2 Upload + Visibility Toggle + Delete)
  return (
    <div className="min-h-dvh bg-[#F8FAF9] text-[#0B1A13]">
      <header className="border-b border-[#0B2416]/10 bg-white">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <UChatLogo size={28} />
            <div>
              <span className="block text-sm font-bold tracking-tight text-[#0B1A13]">
                UChat APK Admin
              </span>
              <span className="flex items-center gap-1 font-mono text-[11px] text-[#0E7A3D]">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />@
                {session.username}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#0B2416]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#364D40] transition-colors hover:border-[#0E7A3D] hover:text-[#0B1A13]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#0B2416]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B1A13] transition-colors hover:border-red-400 hover:text-red-700"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-5 py-8 sm:px-8">
        {/* Current Uploaded APK Card: Publish/Unpublish Toggle + Delete Old APK */}
        <section className="rounded-2xl border border-[#0B2416]/12 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-[#0B1A13]">
                Current Uploaded APK
              </h2>
              {adminRelease && (
                <>
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                      isPublished
                        ? 'bg-[#E8F7EE] text-[#0E7A3D]'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {isPublished ? 'PUBLISHED' : 'UNPUBLISHED (HIDDEN)'}
                  </span>
                  <span className="rounded bg-[#F1F6F3] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#364D40]">
                    {liveIsR2 ? 'Cloudflare R2' : 'Hosted APK'}
                  </span>
                </>
              )}
            </div>
          </div>

          {loadingRelease ? (
            <p className="mt-3 text-xs text-[#50685A]">
              Checking uploaded APK...
            </p>
          ) : adminRelease ? (
            <div className="mt-4 space-y-4">
              {/* Release Metadata Box */}
              <div className="rounded-xl border border-[#0B2416]/10 bg-[#F8FAF9] p-4">
                <p className="font-mono text-xs tabular-nums text-[#0B1A13]">
                  <span className="font-bold">
                    {formatVersionTag(adminRelease.version_name)}
                  </span>{' '}
                  · Build {adminRelease.build_number} ·{' '}
                  {formatFileSize(adminRelease.file_size_bytes)} · Updated{' '}
                  {formatReleaseDate(adminRelease.updated_at)}
                </p>
                <p className="mt-1 truncate font-mono text-[11px] text-[#50685A]">
                  {adminRelease.file_name} ({adminRelease.storage_path})
                </p>
                {adminRelease.release_notes && (
                  <p className="mt-2 text-xs text-[#364D40]">
                    {adminRelease.release_notes}
                  </p>
                )}
              </div>

              {/* Publish / Unpublish Visibility Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#0B2416]/10 bg-white px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      isPublished
                        ? 'bg-[#E8F7EE] text-[#0E7A3D]'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {isPublished ? (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0B1A13]">
                      {isPublished
                        ? 'APK Visible (Published)'
                        : 'APK Hidden (Unpublished)'}
                    </p>
                    <p className="text-[11px] text-[#50685A]">
                      {isPublished
                        ? 'Download UChat buttons are visible on the website and profile pages.'
                        : 'Download UChat buttons are hidden from all visitors.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isPublished}
                  disabled={togglingVisibility || deletingApk}
                  onClick={() => void handleTogglePublish()}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none disabled:cursor-not-allowed disabled:opacity-55 ${
                    isPublished ? 'bg-[#25D366]' : 'bg-[#CBD5CF]'
                  }`}
                >
                  <span className="sr-only">
                    {isPublished ? 'Unpublish APK' : 'Publish APK'}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                      isPublished ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Action Buttons: Copy Link, Test Download, Delete APK */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyDownloadLink()}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#0B2416]/15 bg-[#F8FAF9] px-3 py-1.5 text-xs font-semibold text-[#0B1A13] transition-colors hover:border-[#0E7A3D]"
                  >
                    {copiedLink ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-[#0E7A3D]"
                          aria-hidden="true"
                        />
                        <span>Copied Link</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Direct APK Link</span>
                      </>
                    )}
                  </button>

                  {directApkUrl && (
                    <a
                      href={directApkUrl}
                      download={adminRelease.file_name}
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 py-1.5 text-xs font-semibold text-[#06140C] transition-colors hover:bg-[#20BD5A]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Test Download</span>
                    </a>
                  )}
                </div>

                {/* Delete Old / Current APK File with Inline Confirmation */}
                {!confirmingDelete ? (
                  <button
                    type="button"
                    disabled={deletingApk || togglingVisibility}
                    onClick={() => setConfirmingDelete(true)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete APK File</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={deletingApk}
                      onClick={() => void handleDeleteApk()}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {deletingApk ? 'Deleting...' : 'Confirm Delete'}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={deletingApk}
                      onClick={() => setConfirmingDelete(false)}
                      className="inline-flex min-h-[38px] items-center rounded-lg border border-[#0B2416]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#364D40] hover:text-[#0B1A13]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs text-[#50685A]">
              No APK file uploaded right now — Download buttons are hidden on
              profile pages and disabled on the homepage.
            </p>
          )}

          {actionError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{actionError}</span>
            </div>
          )}

          {actionSuccess && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2 rounded-lg border border-[#0E7A3D]/30 bg-[#E8F7EE] px-3 py-2.5 text-xs text-[#0B1A13]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E7A3D]" />
              <span>{actionSuccess}</span>
            </div>
          )}
        </section>

        {/* Upload New Android APK to Cloudflare R2 */}
        <section className="rounded-2xl border border-[#0B2416]/12 bg-white p-6 shadow-sm">
          <h1 className="text-base font-bold text-[#0B1A13]">
            Upload New Android APK (Cloudflare R2)
          </h1>
          <p className="mt-1 text-xs text-[#50685A]">
            Uploads directly to{' '}
            <span className="font-mono text-[#0B1A13]">
              {getR2MediaApiUrl()}/upload/releases/uchat-latest.apk
            </span>{' '}
            and replaces any previous APK (max {MAX_APK_FILE_SIZE_MB} MB on
            Worker Free plan).
          </p>

          <form onSubmit={handleUpload} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="admin-release-file"
                className={`flex cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 py-4 transition-colors ${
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
                        {formatFileSize(selectedFile.size)} · Ready to upload to
                        R2
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-[#50685A]">
                      Click to choose .apk file
                    </p>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  id="admin-release-file"
                  type="file"
                  accept=".apk,application/vnd.android.package-archive"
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
                  Version Name
                </label>
                <input
                  id="admin-version"
                  type="text"
                  required
                  disabled={uploading}
                  value={versionName}
                  onChange={(event) => setVersionName(event.target.value)}
                  placeholder="3.8"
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
                  step={1}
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
              <textarea
                id="admin-notes"
                rows={2}
                disabled={uploading}
                value={releaseNotes}
                onChange={(event) => setReleaseNotes(event.target.value)}
                placeholder="Bug fixes, faster sync, and call quality improvements"
                className="mt-1 w-full resize-y rounded-lg border border-[#0B2416]/15 px-3.5 py-2 text-sm outline-none focus:border-[#0E7A3D]"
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
                  onClick={handleLogout}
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
              <span>
                {uploading ? 'Uploading to R2...' : 'Upload & Publish APK'}
              </span>
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
