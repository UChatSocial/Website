import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Download,
  ExternalLink,
  UserX,
} from 'lucide-react';
import { UChatLogo } from '../components/UChatLogo';
import { useLatestApkRelease } from '../hooks/useLatestApkRelease';
import {
  fetchPublicProfilePreview,
  formatFileSize,
  formatJoinedDate,
  formatVersionTag,
  PublicProfilePreview,
} from '../lib/supabase';

interface ProfilePreviewPageProps {
  username: string;
  onNavigate: (path: string) => void;
}

function VerifiedBadge() {
  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label="Verified account"
    >
      <path
        d="M12 2.25l2.38 1.62 2.86-.24 1.15 2.63 2.53 1.38-.46 2.84L22 12l-1.54 1.52.46 2.84-2.53 1.38-1.15 2.63-2.86-.24L12 21.75l-2.38-1.62-2.86.24-1.15-2.63-2.53-1.38.46-2.84L2 12l1.54-1.52-.46-2.84 2.53-1.38 1.15-2.63 2.86.24L12 2.25z"
        fill="#1D9BF0"
      />
      <path
        d="M8.75 12.2l2.15 2.15 4.45-4.7"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ProfilePreviewPage({
  username,
  onNavigate,
}: ProfilePreviewPageProps) {
  const [profile, setProfile] = useState<PublicProfilePreview | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const {
    release,
    hasActiveApk,
    loading: loadingRelease,
    directApkUrl,
  } = useLatestApkRelease();

  useEffect(() => {
    let cancelled = false;
    setLoadingProfile(true);
    setAvatarFailed(false);

    void fetchPublicProfilePreview(username).then(({ profile: fetched }) => {
      if (cancelled) return;
      setProfile(fetched);
      setLoadingProfile(false);

      if (fetched) {
        document.title = `${fetched.display_name} (@${fetched.username}) — UChat`;
      } else {
        document.title = 'Profile Not Found — UChat';
      }
    });

    return () => {
      cancelled = true;
    };
  }, [username]);

  const showDownloadButton = !loadingRelease && hasActiveApk && Boolean(release);
  const isZipRelease = Boolean(
    release?.file_name?.toLowerCase().endsWith('.zip')
  );
  const versionTag = formatVersionTag(release?.version_name);
  const apkMetaLine =
    showDownloadButton && release
      ? `${versionTag} • Build ${release.build_number} • ${formatFileSize(
          release.file_size_bytes
        )} • ${isZipRelease ? 'Android ZIP' : 'Android APK'}`
      : null;

  const isVerified = Boolean(
    profile &&
      (profile.is_admin || profile.is_affiliate || profile.is_service_account)
  );
  const joinedLabel = profile ? formatJoinedDate(profile.joined_at) : '';
  const deepLinkUrl = profile
    ? `uchat://u/${encodeURIComponent(profile.username_lower)}`
    : '';

  const initialLetter = profile
    ? (profile.display_name || profile.username || 'U')
        .trim()
        .charAt(0)
        .toUpperCase()
    : 'U';

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#04140B] text-[#F2FBF5] selection:bg-[#25D366]/30 selection:text-white">
      {/* Subtle dark-emerald ambient depth */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 45% at 50% 0%, rgba(37, 211, 102, 0.14) 0%, rgba(4, 20, 11, 0) 70%)',
        }}
        aria-hidden="true"
      />

      {/* Compact Top Brand Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
        <a
          href="/"
          onClick={(event) => {
            event.preventDefault();
            onNavigate('/');
          }}
          className="inline-flex min-h-[44px] items-center gap-2.5 text-base font-bold tracking-tight text-white transition-opacity duration-150 hover:opacity-85"
        >
          <UChatLogo size={30} className="shrink-0" />
          <span>UChat</span>
        </a>

        <a
          href="/"
          onClick={(event) => {
            event.preventDefault();
            onNavigate('/');
          }}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-[#9CC7AC] transition-colors duration-150 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>UChat Home</span>
        </a>
      </header>

      {/* Main Centered Mobile-First Profile Preview Area */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-12 pt-4 sm:px-8">
        <section className="w-full max-w-[440px] rounded-3xl border border-[#25D366]/18 bg-[#0B2416] p-7 shadow-[0_24px_64px_rgba(0,0,0,0.45)] sm:p-8">
          {loadingProfile ? (
            <div className="flex flex-col items-center py-8 text-center">
              <div className="h-28 w-28 animate-pulse rounded-full bg-[#133824] ring-2 ring-[#25D366]/25" />
              <div className="mt-5 h-6 w-40 animate-pulse rounded-lg bg-[#133824]" />
              <div className="mt-2.5 h-5 w-28 animate-pulse rounded-full bg-[#133824]" />
              <div className="mt-7 h-12 w-full animate-pulse rounded-xl bg-[#133824]" />
            </div>
          ) : profile ? (
            <div className="flex flex-col items-center text-center">
              {/* 1. Profile Picture with subtle emerald glow ring */}
              <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-[#071B10] ring-2 ring-[#25D366]/55 shadow-[0_0_32px_rgba(37,211,102,0.24)]">
                {profile.avatar_url && !avatarFailed ? (
                  <img
                    src={profile.avatar_url}
                    alt={`${profile.display_name} profile picture`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : profile.is_service_account ? (
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-[#092014] p-4">
                    <UChatLogo size={72} />
                  </div>
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-[#164A2C] to-[#0A2616] text-4xl font-bold text-[#7AE8A3]"
                    aria-hidden="true"
                  >
                    {initialLetter}
                  </div>
                )}
              </div>

              {/* 2. Display Name + Verified Checkmark Badge */}
              <div className="mt-5 flex max-w-full items-center justify-center gap-1.5">
                <h1 className="truncate text-2xl font-bold tracking-tight text-white">
                  {profile.display_name}
                </h1>
                {isVerified && <VerifiedBadge />}
              </div>

              {/* 3. @username Handle Pill */}
              <div className="mt-2 inline-flex max-w-full items-center rounded-full border border-[#25D366]/25 bg-[#25D366]/10 px-3.5 py-1">
                <span className="truncate font-mono text-xs font-medium tracking-wide text-[#7AE8A3]">
                  @{profile.username}
                </span>
              </div>

              {/* 4. Bio / About (shown only if non-empty) */}
              {profile.about && (
                <p className="mt-4 max-w-sm whitespace-pre-line break-words text-sm leading-relaxed text-[#CDE5D6]">
                  {profile.about}
                </p>
              )}

              {/* 5. Date of Joining Chip */}
              {joinedLabel && (
                <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#071A10] px-3 py-1.5 text-xs font-medium text-[#9CC7AC]">
                  <Calendar
                    className="h-3.5 w-3.5 shrink-0 text-[#25D366]"
                    aria-hidden="true"
                  />
                  <span>{joinedLabel}</span>
                </div>
              )}

              {/* Divider */}
              <div className="my-6 h-px w-full bg-white/10" />

              {/* Action Buttons: Show Download UChat ONLY if an APK/ZIP is uploaded & available */}
              <div className="flex w-full flex-col gap-3">
                {showDownloadButton && release && (
                  <>
                    <a
                      href={directApkUrl}
                      download={release.file_name}
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-[#04140B] shadow-[0_10px_28px_rgba(37,211,102,0.28)] transition-all duration-150 hover:bg-[#20BD5A] active:scale-[0.99]"
                    >
                      <Download
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Download UChat</span>
                    </a>

                    {apkMetaLine && (
                      <p className="font-mono text-[11px] tabular-nums text-[#8FB99F]">
                        {apkMetaLine}
                      </p>
                    )}
                  </>
                )}

                <a
                  href={deepLinkUrl}
                  className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors duration-150 ${
                    showDownloadButton
                      ? 'mt-1 border border-[#25D366]/30 bg-[#071A10] text-[#E8F8EE] hover:border-[#25D366]/65 hover:bg-[#0D2A1B]'
                      : 'bg-[#25D366] font-bold text-[#04140B] shadow-[0_10px_28px_rgba(37,211,102,0.24)] hover:bg-[#20BD5A]'
                  }`}
                >
                  <span>Open in UChat App</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            /* Profile Not Found Fallback (shows Download UChat ONLY if APK is available) */
            <div className="flex flex-col items-center text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/10 bg-[#071A10] text-[#7FA890]">
                <UserX className="h-10 w-10" aria-hidden="true" />
              </div>

              <h1 className="mt-5 text-2xl font-bold tracking-tight text-white">
                Profile not found
              </h1>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#A3C7B1]">
                We couldn&apos;t find a UChat profile for{' '}
                <span className="font-mono text-xs text-[#7AE8A3]">
                  @{username.trim().replace(/^@+/, '')}
                </span>
                . It may have changed or been removed.
              </p>

              <div className="my-6 h-px w-full bg-white/10" />

              <div className="flex w-full flex-col gap-3">
                {showDownloadButton && release && (
                  <>
                    <a
                      href={directApkUrl}
                      download={release.file_name}
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-[#04140B] shadow-[0_10px_28px_rgba(37,211,102,0.28)] transition-all duration-150 hover:bg-[#20BD5A] active:scale-[0.99]"
                    >
                      <Download
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Download UChat</span>
                    </a>

                    {apkMetaLine && (
                      <p className="font-mono text-[11px] tabular-nums text-[#8FB99F]">
                        {apkMetaLine}
                      </p>
                    )}
                  </>
                )}

                <button
                  type="button"
                  onClick={() => onNavigate('/')}
                  className="mt-1 inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-[#071A10] px-5 py-2.5 text-sm font-semibold text-[#E8F8EE] transition-colors duration-150 hover:border-[#25D366]/50"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Explore UChat</span>
                </button>
              </div>
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-[#739982]">
          Private messaging &amp; HD calls by @username on Android and Desktop
          Web.
        </p>
      </main>
    </div>
  );
}
