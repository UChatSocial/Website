import { useEffect } from 'react';
import { AlertCircle, ArrowLeft, Download } from 'lucide-react';
import {
  formatFileSize,
  formatReleaseDate,
  formatVersionTag,
} from '../lib/supabase';
import { useLatestApkRelease } from '../hooks/useLatestApkRelease';

interface DownloadApkRedirectPageProps {
  onNavigate: (path: string) => void;
}

export function DownloadApkRedirectPage({
  onNavigate,
}: DownloadApkRedirectPageProps) {
  const { release, hasActiveApk, loading, directApkUrl, configured } =
    useLatestApkRelease();
  const downloadFileName = release?.file_name || 'uchat-latest.apk';
  const versionTag = formatVersionTag(release?.version_name);

  useEffect(() => {
    if (!loading && hasActiveApk && directApkUrl.startsWith('http')) {
      window.location.replace(directApkUrl);
    }
  }, [loading, hasActiveApk, directApkUrl]);

  return (
    <div className="mx-auto max-w-2xl px-5 py-20 sm:px-8">
      <div className="rounded-2xl border border-[#0B2416]/12 bg-white p-8 shadow-sm">
        <span className="font-mono text-xs font-semibold text-[#0E7A3D]">
          Direct APK Download
        </span>

        {!configured ? (
          <>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0B1A13]">
              Download Unavailable
            </h1>
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <p>
                Latest Android APK will appear here once uploaded by admin.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#0B2416]/15 bg-white px-4 py-2.5 text-sm font-medium text-[#0B1A13] transition-colors duration-150 hover:border-[#0E7A3D]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Return to UChat Home</span>
              </button>
            </div>
          </>
        ) : loading ? (
          <>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0B1A13]">
              Checking latest APK...
            </h1>
            <p className="mt-2 text-sm text-[#50685A]">
              Please wait while we fetch the latest Android APK release.
            </p>
          </>
        ) : hasActiveApk && release ? (
          <>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0B1A13]">
              Downloading UChat for Android...
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#50685A]">
              Redirecting your browser to the latest Android APK. If your
              download does not start automatically, tap the button below.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-xl border border-[#0B2416]/8 bg-[#F8FAF9] px-4 py-3 font-mono text-xs tabular-nums text-[#0B1A13]">
              <span className="font-semibold text-[#0E7A3D]">{versionTag}</span>
              <span aria-hidden="true">•</span>
              <span>Build {release.build_number}</span>
              <span aria-hidden="true">•</span>
              <span>{formatFileSize(release.file_size_bytes)}</span>
              <span aria-hidden="true">•</span>
              <span>Android APK</span>
              {release.updated_at && (
                <>
                  <span aria-hidden="true">•</span>
                  <span className="text-[#50685A]">
                    Updated {formatReleaseDate(release.updated_at)}
                  </span>
                </>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={directApkUrl}
                download={downloadFileName}
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download UChat APK</span>
              </a>

              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#0B2416]/15 bg-white px-4 py-2.5 text-sm font-medium text-[#0B1A13] transition-colors duration-150 hover:border-[#0E7A3D]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Return to UChat Home</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0B1A13]">
              APK Not Uploaded Yet
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#50685A]">
              Latest Android APK will appear here once uploaded by admin.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#0B2416]/15 bg-white px-4 py-2.5 text-sm font-medium text-[#0B1A13] transition-colors duration-150 hover:border-[#0E7A3D]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Return to UChat Home</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
