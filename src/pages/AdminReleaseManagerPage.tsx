import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  FileArchive,
  LogOut,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';
import {
  AppReleaseRecord,
  fetchAllApkReleases,
  fetchUserProfileSafely,
  formatFileSize,
  formatReleaseDate,
  getPermanentLatestApkUrl,
  getSupabaseClient,
  getVersionedArchivePath,
  isSupabaseConfigured,
  isUChatAdminProfile,
  LATEST_APK_STORAGE_PATH,
  publishApkRelease,
  UCHAT_MEDIA_BUCKET,
  UserProfileRecord,
} from '../lib/supabase';
import { APK_RELEASES_SQL_MIGRATION } from '../data/apkMigrationSql';

interface AdminReleaseManagerPageProps {
  onNavigate: (path: string) => void;
}

export function AdminReleaseManagerPage({
  onNavigate,
}: AdminReleaseManagerPageProps) {
  const [authChecking, setAuthChecking] = useState(true);
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);

  // Admin Login Form State
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // APK Release Manager State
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

  // Releases Table & Copy States
  const [releasesList, setReleasesList] = useState<AppReleaseRecord[]>([]);
  const [releasesError, setReleasesError] = useState<string | null>(null);
  const [copiedDirectLink, setCopiedDirectLink] = useState(false);
  const [copiedShortLink, setCopiedShortLink] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [showSqlSection, setShowSqlSection] = useState(false);

  const configured = isSupabaseConfigured();
  const directStorageApkUrl =
    getPermanentLatestApkUrl() ||
    '${SUPABASE_URL}/storage/v1/object/public/uchat-media/releases/uchat-latest.apk';
  const shortRedirectUrl = `${window.location.origin}/download-apk`;
  const isAdmin = isUChatAdminProfile(profile);

  const loadProfileAndReleases = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setAuthChecking(false);
      return;
    }

    setAuthChecking(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        setSessionUserId(null);
        setSessionEmail(null);
        setProfile(null);
      } else {
        setSessionUserId(session.user.id);
        setSessionEmail(session.user.email ?? null);

        const resolvedProfile = await fetchUserProfileSafely(
          session.user.id,
          session.user.user_metadata as Record<string, unknown> | undefined,
          session.user.email
        );
        setProfile(resolvedProfile);
      }

      const { releases, error } = await fetchAllApkReleases();
      setReleasesList(releases);
      setReleasesError(error);
      if (releases.length > 0) {
        const latest = releases[0];
        setBuildNumber(String((latest.build_number || 1) + 1));
      }
    } finally {
      setAuthChecking(false);
    }
  }, []);

  useEffect(() => {
    void loadProfileAndReleases();
  }, [loadProfileAndReleases]);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginError(null);

    const supabase = getSupabaseClient();
    if (!supabase) {
      setLoginError(
        'Supabase environment variables (SUPABASE_URL & SUPABASE_ANON_KEY) are not configured in this build. Add them in Cloudflare Pages → Settings → Environment Variables and redeploy.'
      );
      return;
    }

    const rawId = identifier.trim();
    if (!rawId || !password) {
      setLoginError('Enter your admin email or @username and password.');
      return;
    }

    setLoginLoading(true);
    try {
      const isDirectEmail = rawId.includes('@') && !rawId.startsWith('@');
      const emailsToTry: string[] = [];

      if (isDirectEmail) {
        emailsToTry.push(rawId);
      } else {
        const handleClean = rawId.replace(/^@/, '').toLowerCase();

        // Safely look up email from profiles if the column exists and is readable
        const lookupByLower = await supabase
          .from('profiles')
          .select('*')
          .eq('username_lower', handleClean)
          .limit(1)
          .maybeSingle();

        let matchedRow = lookupByLower.data as Record<string, unknown> | null;
        if (!matchedRow) {
          const lookupByUsername = await supabase
            .from('profiles')
            .select('*')
            .ilike('username', handleClean)
            .limit(1)
            .maybeSingle();
          matchedRow = lookupByUsername.data as Record<string, unknown> | null;
        }

        if (matchedRow && typeof matchedRow.email === 'string' && matchedRow.email) {
          emailsToTry.push(matchedRow.email);
        }

        emailsToTry.push(
          `${handleClean}@uchat.app`,
          `${handleClean}@uchat.local`,
          `${handleClean}@uchat.com`
        );
      }

      let lastErrorMsg = 'Invalid login credentials.';
      let signedIn = false;

      for (const candidateEmail of emailsToTry) {
        const { error } = await supabase.auth.signInWithPassword({
          email: candidateEmail,
          password,
        });
        if (!error) {
          signedIn = true;
          break;
        }
        lastErrorMsg = error.message;
      }

      if (!signedIn) {
        setLoginError(
          isDirectEmail
            ? lastErrorMsg
            : `${lastErrorMsg} If your admin account uses a Gmail or custom email in Supabase Auth, sign in using that email address directly.`
        );
        return;
      }

      setPassword('');
      await loadProfileAndReleases();
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSessionUserId(null);
    setSessionEmail(null);
    setProfile(null);
    setPublishedRelease(null);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (!file.name.toLowerCase().endsWith('.apk')) {
      setUploadError('Please select a valid Android package (.apk) file.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleUploadApk = async (event: React.FormEvent) => {
    event.preventDefault();
    setUploadError(null);
    setPublishedRelease(null);

    if (!isAdmin) {
      setUploadError(
        'Access denied: only admin accounts (profile.is_admin === true or username_lower === "uchat") can publish APK releases.'
      );
      return;
    }

    if (!selectedFile) {
      setUploadError('Please choose an .apk file from your device first.');
      return;
    }

    const cleanVer = versionName.trim().replace(/^v/i, '');
    const parsedBuild = Number.parseInt(buildNumber.trim(), 10);

    if (!cleanVer) {
      setUploadError('Please enter a Version Name (for example, 1.12).');
      return;
    }

    if (Number.isNaN(parsedBuild) || parsedBuild < 1) {
      setUploadError('Please enter a valid positive Build Number.');
      return;
    }

    setUploading(true);
    setUploadProgress(1);
    setUploadStage('Preparing upload to Supabase Storage...');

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
      const { releases, error } = await fetchAllApkReleases();
      setReleasesList(releases);
      setReleasesError(error);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to upload APK release.';
      setUploadError(message);
    } finally {
      setUploading(false);
    }
  };

  const handleCopyText = async (
    text: string,
    kind: 'direct' | 'short' | 'sql'
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      if (kind === 'direct') {
        setCopiedDirectLink(true);
        window.setTimeout(() => setCopiedDirectLink(false), 2200);
      } else if (kind === 'short') {
        setCopiedShortLink(true);
        window.setTimeout(() => setCopiedShortLink(false), 2200);
      } else {
        setCopiedSql(true);
        window.setTimeout(() => setCopiedSql(false), 2200);
      }
    } catch {
      // Ignore clipboard failure
    }
  };

  const archivePreviewPath = getVersionedArchivePath(
    versionName || '1.12',
    buildNumber || '1'
  );

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0B2416]/10 pb-8">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#50685A] transition-colors duration-150 hover:text-[#0E7A3D]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B1A13] sm:text-4xl">
            Admin Panel · APK Release Manager
          </h1>
          <p className="mt-2 text-sm text-[#50685A]">
            Upload official UChat Android builds directly to Supabase Storage (
            <span className="font-mono text-xs text-[#0B1A13]">
              {UCHAT_MEDIA_BUCKET}
            </span>
            ) and publish live metadata to{' '}
            <span className="font-mono text-xs text-[#0B1A13]">
              public.app_releases
            </span>
            .
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowSqlSection((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#0B2416]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B1A13] transition-colors duration-150 hover:border-[#0E7A3D] hover:text-[#0E7A3D]"
          >
            <Database className="h-4 w-4 text-[#0E7A3D]" aria-hidden="true" />
            <span>
              {showSqlSection
                ? 'Hide Supabase SQL Migration'
                : 'View Supabase SQL Migration'}
            </span>
          </button>

          {sessionUserId && (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B2416]/15 bg-white px-3.5 py-2.5 text-xs font-medium text-[#50685A] transition-colors duration-150 hover:text-[#0B1A13]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </div>

      {/* Permanent Direct APK URL Banner */}
      <div className="mt-8 rounded-2xl border border-[#17B274]/30 bg-[#E8F7EE] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <span className="font-mono text-xs font-semibold text-[#0E7A3D]">
              Permanent Public Supabase Storage APK URL
            </span>
            <p className="mt-1 break-all font-mono text-xs text-[#0B1A13] sm:text-sm">
              {directStorageApkUrl}
            </p>
            <p className="mt-1.5 text-xs text-[#364D40]">
              Website auto-redirect link:{' '}
              <span className="font-mono text-[#0B1A13]">
                {shortRedirectUrl}
              </span>{' '}
              or{' '}
              <span className="font-mono text-[#0B1A13]">
                {window.location.origin}/?download=apk
              </span>
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleCopyText(directStorageApkUrl, 'direct')}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#25D366] px-4 py-2 text-xs font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
            >
              {copiedDirectLink ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copied Direct APK Link</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Direct APK Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleCopyText(shortRedirectUrl, 'short')}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0B2416]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1A13] transition-colors duration-150 hover:border-[#0E7A3D]"
            >
              {copiedShortLink ? (
                <>
                  <Check
                    className="h-3.5 w-3.5 text-[#0E7A3D]"
                    aria-hidden="true"
                  />
                  <span>Copied /download-apk</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy /download-apk URL</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Supabase SQL Migration Section */}
      {showSqlSection && (
        <div className="mt-8 rounded-2xl border border-[#0B2416]/12 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#0B1A13]">
                Supabase SQL Migration (public.app_releases &amp; Storage
                Protection)
              </h2>
              <p className="mt-1 text-xs text-[#50685A]">
                Run this once in your Supabase SQL Editor. Also saved in{' '}
                <span className="font-mono text-[#0B1A13]">
                  supabase/migrations/20261208_app_releases_apk.sql
                </span>
                .
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopyText(APK_RELEASES_SQL_MIGRATION, 'sql')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-4 py-2 text-xs font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
            >
              {copiedSql ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copied SQL Migration</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy SQL Migration</span>
                </>
              )}
            </button>
          </div>
          <pre className="mt-4 max-h-[380px] overflow-auto rounded-xl border border-[#0B2416]/10 bg-[#F8FAF9] p-4 font-mono text-xs leading-relaxed text-[#0B1A13]">
            {APK_RELEASES_SQL_MIGRATION}
          </pre>
        </div>
      )}

      {/* Environment Variable Notice if Supabase is not configured */}
      {!configured && (
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-50 p-5 text-sm text-amber-950">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">
              Supabase environment variables not detected in this build
            </p>
            <p className="mt-1 text-xs leading-relaxed text-amber-900">
              In Cloudflare Pages → Settings → Environment Variables, add{' '}
              <span className="font-mono font-semibold">SUPABASE_URL</span> and{' '}
              <span className="font-mono font-semibold">SUPABASE_ANON_KEY</span>{' '}
              (or <span className="font-mono">VITE_SUPABASE_URL</span> and{' '}
              <span className="font-mono">VITE_SUPABASE_ANON_KEY</span>), then
              redeploy so live release fetching and admin APK uploads connect to
              your UChat Supabase project.
            </p>
          </div>
        </div>
      )}

      {/* Database Table Missing Notice */}
      {configured && releasesError && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-50 p-5 text-xs leading-relaxed text-amber-950">
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">
              Could not query public.app_releases: {releasesError}
            </p>
            <p className="mt-1">
              Click{' '}
              <button
                type="button"
                onClick={() => setShowSqlSection(true)}
                className="font-semibold underline"
              >
                View Supabase SQL Migration
              </button>{' '}
              above and run it in your Supabase SQL Editor to create{' '}
              <span className="font-mono">public.app_releases</span> and storage
              policies.
            </p>
          </div>
        </div>
      )}

      {/* Main Content Area: Auth Check -> Login Form -> Admin APK Release Manager */}
      <div className="mt-8">
        {authChecking ? (
          <div className="rounded-2xl border border-[#0B2416]/10 bg-white p-8 text-sm text-[#50685A]">
            Checking Supabase admin session...
          </div>
        ) : !sessionUserId ? (
          <div className="mx-auto max-w-md rounded-2xl border border-[#0B2416]/12 bg-white p-7 shadow-xs">
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              Admin Sign In
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#50685A]">
              Sign in with your UChat admin account (
              <span className="font-mono text-[#0B1A13]">
                profile.is_admin === true
              </span>{' '}
              or{' '}
              <span className="font-mono text-[#0B1A13]">
                username_lower === &apos;uchat&apos;
              </span>
              ) to access the APK Release Manager.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-identifier"
                  className="block text-xs font-semibold text-[#0B1A13]"
                >
                  Admin Email or @username
                </label>
                <input
                  id="admin-identifier"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="services.uchat@gmail.com or @uchat"
                  className="mt-1.5 w-full rounded-lg border border-[#0B2416]/15 bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#0B1A13] placeholder-[#50685A]/70 focus:border-[#0E7A3D] focus:bg-white focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#50685A]">
                  Tip: Use the exact email &amp; password from Supabase Auth (or
                  your @username).
                </p>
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
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-lg border border-[#0B2416]/15 bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#0B1A13] placeholder-[#50685A]/70 focus:border-[#0E7A3D] focus:bg-white focus:outline-none"
                />
              </div>

              {loginError && (
                <div className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A] disabled:opacity-50"
              >
                {loginLoading ? 'Signing in...' : 'Sign In to Admin Panel'}
              </button>
            </form>
          </div>
        ) : !isAdmin ? (
          <div className="rounded-2xl border border-red-300 bg-red-50 p-7 text-sm text-red-900">
            <h2 className="text-lg font-bold">Admin Permission Required</h2>
            <p className="mt-2 text-xs leading-relaxed">
              Signed in as{' '}
              <span className="font-mono font-semibold">
                {profile?.username
                  ? `@${profile.username}`
                  : sessionEmail || sessionUserId}
              </span>
              , which does not have{' '}
              <span className="font-mono">profile.is_admin === true</span> or{' '}
              <span className="font-mono">
                profile.username_lower === &apos;uchat&apos;
              </span>
              . Please sign in with the official UChat admin account.
            </p>
          </div>
        ) : (
          /* ADMIN APK RELEASE MANAGER */
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Column: APK Uploader Form */}
            <section className="rounded-2xl border border-[#0B2416]/12 bg-white p-6 sm:p-8 lg:col-span-7">
              <div className="flex items-center justify-between gap-4 border-b border-[#0B2416]/10 pb-5">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck
                    className="h-5 w-5 text-[#0E7A3D]"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-lg font-bold text-[#0B1A13]">
                      APK Release Manager
                    </h2>
                    <p className="font-mono text-xs text-[#50685A]">
                      Admin:{' '}
                      {profile?.username_lower
                        ? `@${profile.username_lower}`
                        : sessionEmail}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-[#0E7A3D]">
                  upsert: true
                </span>
              </div>

              <form onSubmit={handleUploadApk} className="mt-6 space-y-5">
                {/* APK File Selector */}
                <div>
                  <label
                    htmlFor="apk-file-input"
                    className="block text-xs font-semibold text-[#0B1A13]"
                  >
                    1. Select Android APK Package (.apk)
                  </label>
                  <div className="mt-2">
                    <input
                      ref={fileInputRef}
                      id="apk-file-input"
                      type="file"
                      accept=".apk,application/vnd.android.package-archive"
                      onChange={handleFileChange}
                      disabled={uploading}
                      className="block w-full cursor-pointer rounded-xl border border-dashed border-[#0B2416]/25 bg-[#F8FAF9] px-4 py-3.5 text-xs text-[#0B1A13] file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#25D366] file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-[#06140C] hover:border-[#0E7A3D]"
                    />
                  </div>
                  {selectedFile && (
                    <div className="mt-2.5 flex items-center justify-between rounded-lg border border-[#17B274]/30 bg-[#E8F7EE] px-3.5 py-2 font-mono text-xs">
                      <span className="flex items-center gap-2 truncate text-[#0B1A13]">
                        <FileArchive
                          className="h-4 w-4 shrink-0 text-[#0E7A3D]"
                          aria-hidden="true"
                        />
                        <span className="truncate">{selectedFile.name}</span>
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums text-[#0E7A3D]">
                        {formatFileSize(selectedFile.size)} (
                        {selectedFile.size.toLocaleString()} bytes)
                      </span>
                    </div>
                  )}
                </div>

                {/* Version Name & Build Number */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="apk-version-name"
                      className="block text-xs font-semibold text-[#0B1A13]"
                    >
                      2. Version Name (e.g., 1.12)
                    </label>
                    <input
                      id="apk-version-name"
                      type="text"
                      required
                      disabled={uploading}
                      value={versionName}
                      onChange={(e) => setVersionName(e.target.value)}
                      placeholder="1.12"
                      className="mt-1.5 w-full rounded-lg border border-[#0B2416]/15 bg-[#F8FAF9] px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#0B1A13] focus:border-[#0E7A3D] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="apk-build-number"
                      className="block text-xs font-semibold text-[#0B1A13]"
                    >
                      3. Build Number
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
                      className="mt-1.5 w-full rounded-lg border border-[#0B2416]/15 bg-[#F8FAF9] px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#0B1A13] focus:border-[#0E7A3D] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Release Notes */}
                <div>
                  <label
                    htmlFor="apk-release-notes"
                    className="block text-xs font-semibold text-[#0B1A13]"
                  >
                    4. Release Notes
                  </label>
                  <textarea
                    id="apk-release-notes"
                    rows={3}
                    disabled={uploading}
                    value={releaseNotes}
                    onChange={(e) => setReleaseNotes(e.target.value)}
                    placeholder="Faster QR desktop linking, WebRTC call stability improvements, and bug fixes."
                    className="mt-1.5 w-full rounded-lg border border-[#0B2416]/15 bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#0B1A13] placeholder-[#50685A]/70 focus:border-[#0E7A3D] focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Target Storage Paths Preview */}
                <div className="rounded-xl border border-[#0B2416]/10 bg-[#F8FAF9] p-3.5 text-xs">
                  <p className="font-semibold text-[#0B1A13]">
                    Dual Upload Targets in{' '}
                    <span className="font-mono text-[#0E7A3D]">
                      {UCHAT_MEDIA_BUCKET}
                    </span>{' '}
                    (upsert: true):
                  </p>
                  <ul className="mt-1.5 space-y-1 font-mono text-[11px] text-[#364D40]">
                    <li>a) {LATEST_APK_STORAGE_PATH} (permanent latest URL)</li>
                    <li>b) {archivePreviewPath} (versioned archive URL)</li>
                  </ul>
                </div>

                {/* Live Upload Progress Bar */}
                {(uploading || uploadProgress > 0) && (
                  <div className="rounded-xl border border-[#17B274]/35 bg-[#E8F7EE] p-4">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0B1A13]">
                      <span>{uploadStage || 'Uploading APK...'}</span>
                      <span className="font-mono tabular-nums text-[#0E7A3D]">
                        {uploadProgress}%
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-[#25D366] transition-all duration-150"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {uploadError && (
                  <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
                    {uploadError}
                  </div>
                )}

                {publishedRelease && (
                  <div className="rounded-xl border border-[#17B274]/40 bg-[#E8F7EE] p-4">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#0E7A3D]"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#0B1A13]">
                          Published UChat v{publishedRelease.version_name}{' '}
                          (Build {publishedRelease.build_number})
                        </p>
                        <p className="mt-1 break-all font-mono text-xs text-[#364D40]">
                          {publishedRelease.download_url}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(directStorageApkUrl, 'direct')
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 py-2 text-xs font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
                          >
                            {copiedDirectLink ? (
                              <>
                                <Check
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Copied Direct APK Link</span>
                              </>
                            ) : (
                              <>
                                <Copy
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Copy Direct APK Link</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={uploading || !selectedFile}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-6 py-3 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <UploadCloud className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {uploading
                      ? `Uploading APK (${uploadProgress}%)...`
                      : 'Upload & Publish Latest APK'}
                  </span>
                </button>
              </form>
            </section>

            {/* Right Column: Release History Table */}
            <section className="rounded-2xl border border-[#0B2416]/12 bg-white p-6 sm:p-8 lg:col-span-5">
              <h2 className="text-lg font-bold text-[#0B1A13]">
                Published APK Releases
              </h2>
              <p className="mt-1 text-xs text-[#50685A]">
                Live records from{' '}
                <span className="font-mono text-[#0B1A13]">
                  public.app_releases
                </span>
                .
              </p>

              {releasesList.length === 0 ? (
                <div className="mt-6 rounded-xl border border-[#0B2416]/8 bg-[#F8FAF9] p-6 text-center text-xs text-[#50685A]">
                  No releases found in{' '}
                  <span className="font-mono">public.app_releases</span> yet.
                  Upload your first APK on the left to populate the live
                  download buttons.
                </div>
              ) : (
                <ul className="mt-5 divide-y divide-[#0B2416]/10">
                  {releasesList.map((item) => (
                    <li key={item.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-bold tabular-nums text-[#0B1A13]">
                              v{item.version_name}
                            </span>
                            <span className="font-mono text-xs tabular-nums text-[#50685A]">
                              Build {item.build_number}
                            </span>
                            {item.is_latest && (
                              <span className="font-mono text-[11px] font-semibold text-[#0E7A3D]">
                                · Latest
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-mono text-xs tabular-nums text-[#50685A]">
                            {formatFileSize(item.file_size_bytes)} ·{' '}
                            {formatReleaseDate(item.updated_at)}
                          </p>
                        </div>

                        <a
                          href={item.archive_url || item.download_url}
                          download
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#0B2416]/15 bg-[#F8FAF9] px-2.5 py-1.5 text-xs font-semibold text-[#0B1A13] transition-colors duration-150 hover:border-[#0E7A3D] hover:text-[#0E7A3D]"
                        >
                          <Download
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>APK</span>
                        </a>
                      </div>

                      {item.release_notes && (
                        <p className="mt-2 text-xs leading-relaxed text-[#364D40]">
                          {item.release_notes}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
