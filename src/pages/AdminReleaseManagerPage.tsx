import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileArchive,
  Lock,
  LogOut,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { UChatLogo } from '../components/UChatLogo';
import { useLatestApkRelease } from '../hooks/useLatestApkRelease';
import {
  AdminSession,
  ApkUploadProgress,
  formatFileSize,
  formatReleaseDate,
  formatVersionTag,
  isSupabaseConfigured,
  MAX_APK_FILE_SIZE_MB,
  PUBLIC_DOWNLOAD_PAGE_URL,
  signInUChatAdmin,
  uploadAndPublishAdminApk,
} from '../lib/supabase';

interface AdminReleaseManagerPageProps {
  onNavigate: (path: string) => void;
}

export function AdminReleaseManagerPage({
  onNavigate,
}: AdminReleaseManagerPageProps) {
  const configured = isSupabaseConfigured();
  const {
    release,
    hasActiveApk,
    loading: loadingRelease,
    directApkUrl,
    refresh: refreshRelease,
  } = useLatestApkRelease();

  // Strictly in-memory admin session — never stored in localStorage/sessionStorage
  const [session, setSession] = useState<AdminSession | null>(null);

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
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  // Copy direct link feedback
  const [copiedDirectLink, setCopiedDirectLink] = useState(false);

  // Auto-increment build number whenever the live release loads or updates
  useEffect(() => {
    const nextBuild = (release?.build_number ?? 0) + 1;
    setBuildNumber(String(nextBuild));
  }, [release?.build_number]);

  const handleSignIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError(null);
    setSigningIn(true);

    try {
      const adminSession = await signInUChatAdmin(username, password);
      setSession(adminSession);
      setPassword('');
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : 'Admin sign-in failed.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = () => {
    setSession(null);
    setSelectedFile(null);
    setUploadProgress(null);
    setUploadError(null);
    setUploadSuccess(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCopyDirectLink = async () => {
    try {
      await navigator.clipboard.writeText(PUBLIC_DOWNLOAD_PAGE_URL);
      setCopiedDirectLink(true);
      window.setTimeout(() => setCopiedDirectLink(false), 2000);
    } catch {
      setCopiedDirectLink(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    setUploadSuccess(null);
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);

    // Suggest version name from filename if user hasn't typed one yet (e.g. uchat-1.15.apk -> 1.15)
    if (file && !versionName.trim()) {
      const match = file.name.match(/(\d+\.\d+(?:\.\d+)?)/);
      if (match?.[1]) {
        setVersionName(match[1]);
      }
    }
  };

  const handlePublishApk = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!session) return;

    setUploadError(null);
    setUploadSuccess(null);

    if (!selectedFile) {
      setUploadError('Please select an .apk file to upload.');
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
        onProgress: (progress) => {
          setUploadProgress(progress);
        },
      });

      await refreshRelease();
      setUploadSuccess(
        `Published ${formatVersionTag(published.version_name)} (Build ${published.build_number}) — all Download UChat buttons are now live.`
      );
      setSelectedFile(null);
      setVersionName('');
      setReleaseNotes('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'APK upload failed.'
      );
    } finally {
      setUploading(false);
    }
  };

  const liveVersionTag = formatVersionTag(release?.version_name);

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#04140B] text-[#F2FBF5] selection:bg-[#25D366]/30 selection:text-white">
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 45% at 50% 0%, rgba(37, 211, 102, 0.12) 0%, rgba(4, 20, 11, 0) 70%)',
        }}
        aria-hidden="true"
      />

      {/* Top Bar */}
      <header className="relative z-10 border-b border-white/10 bg-[#04140B]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-5 sm:px-8">
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-white transition-opacity duration-150 hover:opacity-85"
          >
            <UChatLogo size={30} className="shrink-0" />
            <span>UChat Admin APK</span>
          </a>

          <div className="flex items-center gap-2.5">
            {session && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B2416] px-3.5 py-2 text-xs font-semibold text-[#E8F8EE] transition-colors duration-150 hover:border-red-400/50 hover:text-red-200"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log Out</span>
              </button>
            )}

            <a
              href="/"
              onClick={(event) => {
                event.preventDefault();
                onNavigate('/');
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[#9CC7AC] transition-colors duration-150 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>UChat Home</span>
            </a>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-5 py-10 sm:px-8 sm:py-14">
        {!configured ? (
          <div className="mx-auto w-full max-w-md rounded-2xl border border-amber-400/30 bg-[#0B2416] p-7">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-amber-400"
                aria-hidden="true"
              />
              <div>
                <h1 className="text-lg font-bold text-white">
                  Backend Not Configured
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-[#A3C7B1]">
                  Configure your Supabase URL and Anon Key environment variables
                  to use the Admin APK Release Manager.
                </p>
              </div>
            </div>
          </div>
        ) : !session ? (
          /* Admin Login Card */
          <section className="mx-auto w-full max-w-md rounded-3xl border border-[#25D366]/18 bg-[#0B2416] p-7 shadow-[0_24px_64px_rgba(0,0,0,0.45)] sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#25D366]/25 bg-[#25D366]/10 text-[#25D366]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">
                  Admin APK Release Manager
                </h1>
                <p className="text-xs text-[#9CC7AC]">
                  Sign in with your UChat admin @username
                </p>
              </div>
            </div>

            <form onSubmit={handleSignIn} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="uchat-admin-username"
                  className="block text-xs font-semibold text-[#CBE5D4]"
                >
                  Admin @username
                </label>
                <input
                  id="uchat-admin-username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="@username"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#06180E] px-4 py-3 text-sm text-white placeholder-[#6D927B] outline-none transition-colors duration-150 focus:border-[#25D366]"
                />
              </div>

              <div>
                <label
                  htmlFor="uchat-admin-password"
                  className="block text-xs font-semibold text-[#CBE5D4]"
                >
                  Password
                </label>
                <input
                  id="uchat-admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter admin password"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#06180E] px-4 py-3 text-sm text-white placeholder-[#6D927B] outline-none transition-colors duration-150 focus:border-[#25D366]"
                />
              </div>

              {loginError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-950/50 px-3.5 py-3 text-xs leading-relaxed text-red-200"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                    aria-hidden="true"
                  />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-[#04140B] transition-colors duration-150 hover:bg-[#20BD5A] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {signingIn ? 'Verifying admin access...' : 'Sign In as Admin'}
              </button>
            </form>

            <p className="mt-5 text-center text-[11px] text-[#7CA48C]">
              Session token is kept strictly in memory and cleared on logout or
              tab close.
            </p>
          </section>
        ) : (
          /* Authenticated Admin Release Manager */
          <div className="space-y-6">
            {/* Signed-in Admin Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#25D366]/20 bg-[#0B2416] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#25D366]/15 text-[#25D366]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    {session.display_name}
                  </p>
                  <p className="font-mono text-xs text-[#7AE8A3]">
                    @{session.username} · Verified Admin
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#06180E] px-4 py-2 text-xs font-semibold text-[#E8F8EE] transition-colors duration-150 hover:border-red-400/50 hover:text-red-200"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log Out</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Column: Current Live Release Info */}
              <section className="rounded-3xl border border-white/10 bg-[#0B2416] p-6 sm:p-7 lg:col-span-5">
                <span className="font-mono text-xs font-semibold text-[#25D366]">
                  Live Release
                </span>
                <h2 className="mt-1.5 text-lg font-bold text-white">
                  Current Published APK
                </h2>

                {loadingRelease ? (
                  <div className="mt-5 space-y-3">
                    <div className="h-5 w-32 animate-pulse rounded bg-[#143925]" />
                    <div className="h-4 w-48 animate-pulse rounded bg-[#143925]" />
                    <div className="h-10 w-full animate-pulse rounded-xl bg-[#143925]" />
                  </div>
                ) : hasActiveApk && release ? (
                  <div className="mt-5 space-y-4">
                    <dl className="space-y-2.5 rounded-2xl border border-white/10 bg-[#06180E] p-4 font-mono text-xs">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-[#8AB39A]">Version</dt>
                        <dd className="font-bold text-[#7AE8A3]">
                          {liveVersionTag}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-[#8AB39A]">Build</dt>
                        <dd className="tabular-nums text-white">
                          Build {release.build_number}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-[#8AB39A]">File Size</dt>
                        <dd className="tabular-nums text-white">
                          {formatFileSize(release.file_size_bytes)}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-[#8AB39A]">Updated</dt>
                        <dd className="text-white">
                          {formatReleaseDate(release.updated_at)}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-2.5">
                        <dt className="text-[#8AB39A]">File</dt>
                        <dd className="truncate text-[#CDE5D6]">
                          {release.file_name}
                        </dd>
                      </div>
                    </dl>

                    {release.release_notes && (
                      <div className="rounded-xl border border-white/10 bg-[#06180E] px-4 py-3">
                        <p className="font-mono text-[11px] font-semibold text-[#8AB39A]">
                          Release Notes
                        </p>
                        <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[#D8EFE0]">
                          {release.release_notes}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-5 rounded-2xl border border-white/10 bg-[#06180E] p-4 text-xs leading-relaxed text-[#9CC7AC]">
                    No Android APK has been published yet. Upload your first
                    `.apk` build using the form to enable downloads site-wide.
                  </div>
                )}

                {/* Copy Direct APK Link + Test Download */}
                <div className="mt-6 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyDirectLink}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/35 bg-[#06180E] px-4 py-2.5 text-xs font-semibold text-[#E8F8EE] transition-colors duration-150 hover:border-[#25D366]"
                  >
                    {copiedDirectLink ? (
                      <>
                        <Check
                          className="h-4 w-4 text-[#25D366]"
                          aria-hidden="true"
                        />
                        <span>Copied Direct APK Link</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copy Direct APK Link</span>
                      </>
                    )}
                  </button>

                  {hasActiveApk && release ? (
                    <a
                      href={directApkUrl}
                      download={release.file_name}
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#163C27] px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#1D4E33]"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Test Download</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex min-h-[44px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[#112A1C] px-4 py-2.5 text-xs font-semibold text-[#6F917D]"
                    >
                      <Download
                        className="h-4 w-4 opacity-60"
                        aria-hidden="true"
                      />
                      <span>Test Download</span>
                    </button>
                  )}

                  <p className="truncate text-center font-mono text-[11px] text-[#7CA48C]">
                    {PUBLIC_DOWNLOAD_PAGE_URL}
                  </p>
                </div>
              </section>

              {/* Right Column: Upload New APK Form */}
              <section className="rounded-3xl border border-[#25D366]/20 bg-[#0B2416] p-6 sm:p-7 lg:col-span-7">
                <span className="font-mono text-xs font-semibold text-[#25D366]">
                  Publish Update
                </span>
                <h2 className="mt-1.5 text-lg font-bold text-white">
                  Upload New Android APK
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#9CC7AC]">
                  Replaces{' '}
                  <span className="font-mono text-[#CBE5D4]">
                    releases/uchat-latest.apk
                  </span>{' '}
                  and immediately updates every Download UChat button across the
                  site (max {MAX_APK_FILE_SIZE_MB} MB).
                </p>

                <form onSubmit={handlePublishApk} className="mt-6 space-y-4">
                  {/* APK File Picker */}
                  <div>
                    <label
                      htmlFor="uchat-apk-file"
                      className="block text-xs font-semibold text-[#CBE5D4]"
                    >
                      Android APK File (.apk)
                    </label>
                    <label
                      htmlFor="uchat-apk-file"
                      className={`mt-1.5 flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed px-4 py-4 transition-colors duration-150 ${
                        selectedFile
                          ? 'border-[#25D366]/60 bg-[#25D366]/10'
                          : 'border-white/20 bg-[#06180E] hover:border-[#25D366]/45'
                      }`}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F2F1E] text-[#25D366]">
                        <FileArchive className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        {selectedFile ? (
                          <>
                            <p className="truncate text-sm font-semibold text-white">
                              {selectedFile.name}
                            </p>
                            <p className="font-mono text-xs tabular-nums text-[#7AE8A3]">
                              {formatFileSize(selectedFile.size)} · Ready to
                              upload
                            </p>
                          </>
                        ) : (
                          <>
                            <p className="text-sm font-medium text-white">
                              Choose UChat .apk file
                            </p>
                            <p className="text-xs text-[#8AB39A]">
                              Accepts .apk files up to {MAX_APK_FILE_SIZE_MB} MB
                            </p>
                          </>
                        )}
                      </div>
                      <input
                        ref={fileInputRef}
                        id="uchat-apk-file"
                        type="file"
                        accept=".apk,application/vnd.android.package-archive"
                        onChange={handleFileChange}
                        disabled={uploading}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  {/* Version Name & Build Number */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="uchat-version-name"
                        className="block text-xs font-semibold text-[#CBE5D4]"
                      >
                        Version Name
                      </label>
                      <input
                        id="uchat-version-name"
                        type="text"
                        required
                        disabled={uploading}
                        value={versionName}
                        onChange={(event) => setVersionName(event.target.value)}
                        placeholder="1.15"
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#06180E] px-4 py-2.5 font-mono text-sm text-white placeholder-[#6D927B] outline-none transition-colors duration-150 focus:border-[#25D366] disabled:opacity-60"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="uchat-build-number"
                        className="block text-xs font-semibold text-[#CBE5D4]"
                      >
                        Build Number
                      </label>
                      <input
                        id="uchat-build-number"
                        type="number"
                        min={1}
                        step={1}
                        required
                        disabled={uploading}
                        value={buildNumber}
                        onChange={(event) => setBuildNumber(event.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#06180E] px-4 py-2.5 font-mono text-sm tabular-nums text-white placeholder-[#6D927B] outline-none transition-colors duration-150 focus:border-[#25D366] disabled:opacity-60"
                      />
                    </div>
                  </div>

                  {/* Optional Release Notes */}
                  <div>
                    <label
                      htmlFor="uchat-release-notes"
                      className="block text-xs font-semibold text-[#CBE5D4]"
                    >
                      Release Notes{' '}
                      <span className="font-normal text-[#7CA48C]">
                        (Optional)
                      </span>
                    </label>
                    <textarea
                      id="uchat-release-notes"
                      rows={3}
                      disabled={uploading}
                      value={releaseNotes}
                      onChange={(event) => setReleaseNotes(event.target.value)}
                      placeholder="Bug fixes, faster sync, and improved call quality..."
                      className="mt-1.5 w-full resize-y rounded-xl border border-white/15 bg-[#06180E] px-4 py-2.5 text-sm text-white placeholder-[#6D927B] outline-none transition-colors duration-150 focus:border-[#25D366] disabled:opacity-60"
                    />
                  </div>

                  {/* Live XHR Percentage + MB Progress Bar */}
                  {uploadProgress && (
                    <div className="rounded-2xl border border-[#25D366]/30 bg-[#06180E] p-4">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-white">
                          {uploadProgress.stage}
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[#25D366]">
                          {uploadProgress.percent}%
                        </span>
                      </div>

                      <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#123020]">
                        <div
                          className="h-full rounded-full bg-[#25D366] transition-all duration-150"
                          style={{ width: `${uploadProgress.percent}%` }}
                        />
                      </div>

                      <p className="mt-2 font-mono text-[11px] tabular-nums text-[#8AB39A]">
                        {formatFileSize(uploadProgress.loadedBytes)} /{' '}
                        {formatFileSize(uploadProgress.totalBytes)}
                      </p>
                    </div>
                  )}

                  {uploadError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-950/50 px-3.5 py-3 text-xs leading-relaxed text-red-200"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                        aria-hidden="true"
                      />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  {uploadSuccess && (
                    <div
                      role="status"
                      className="flex items-start gap-2.5 rounded-xl border border-[#25D366]/40 bg-[#25D366]/12 px-3.5 py-3 text-xs leading-relaxed text-[#D8FBE4]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#25D366]"
                        aria-hidden="true"
                      />
                      <span>{uploadSuccess}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={uploading || !selectedFile}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-[#04140B] shadow-[0_10px_28px_rgba(37,211,102,0.22)] transition-colors duration-150 hover:bg-[#20BD5A] disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {uploading
                        ? 'Uploading & Publishing APK...'
                        : 'Upload & Publish APK'}
                    </span>
                  </button>
                </form>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
