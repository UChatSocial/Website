import { useState } from 'react';
import { Check, Copy, Download, Smartphone } from 'lucide-react';
import { useLatestApkRelease } from '../hooks/useLatestApkRelease';
import {
  formatFileSize,
  formatReleaseDate,
  formatVersionTag,
  PUBLIC_DOWNLOAD_PAGE_URL,
} from '../lib/supabase';

interface LatestApkDownloadButtonProps {
  variant?: 'header' | 'hero' | 'sidebar' | 'card';
  showCopyLink?: boolean;
}

export function LatestApkDownloadButton({
  variant = 'hero',
  showCopyLink = false,
}: LatestApkDownloadButtonProps) {
  const { release, hasActiveApk, loading, directApkUrl } =
    useLatestApkRelease();
  const [copied, setCopied] = useState(false);

  const downloadFileName = release?.file_name || 'uchat-latest.apk';
  const versionLabel = formatVersionTag(release?.version_name);
  const sizeLabel = release?.file_size_bytes
    ? formatFileSize(release.file_size_bytes)
    : '';
  const updatedLabel = release?.updated_at
    ? formatReleaseDate(release.updated_at)
    : '';

  const handleCopyDirectUrl = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!hasActiveApk) return;
    try {
      await navigator.clipboard.writeText(PUBLIC_DOWNLOAD_PAGE_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (variant === 'header') {
    if (!hasActiveApk) {
      return (
        <span
          aria-disabled="true"
          className="inline-flex shrink-0 cursor-not-allowed select-none items-center gap-2 whitespace-nowrap rounded-lg border border-[#0B2416]/12 bg-[#EEF3F0] px-3.5 py-2 text-xs font-semibold text-[#50685A]"
        >
          <Download className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
          <span>Download UChat</span>
        </span>
      );
    }

    return (
      <a
        href={directApkUrl}
        download={downloadFileName}
        rel="noopener noreferrer"
        className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#0E7A3D]/30 bg-[#E8F7EE] px-3.5 py-2 text-xs font-semibold text-[#0B1A13] transition-colors duration-150 hover:border-[#0E7A3D]/60 hover:bg-[#DCF3E5]"
        title={`Download Latest Android APK (${versionLabel} • Build ${release?.build_number ?? 1} • ${sizeLabel})`}
      >
        <Download className="h-3.5 w-3.5 text-[#0E7A3D]" aria-hidden="true" />
        <span>Download UChat</span>
        <span className="font-mono text-[11px] font-medium tabular-nums text-[#0E7A3D]">
          {`${versionLabel}${sizeLabel ? ` · ${sizeLabel}` : ''}`}
        </span>
      </a>
    );
  }

  if (variant === 'sidebar') {
    return (
      <div className="rounded-xl border border-[#17B274]/30 bg-[#E8F7EE]/85 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Smartphone
              className="h-4 w-4 shrink-0 text-[#0E7A3D]"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold text-[#0B1A13]">
              UChat Android APK
            </span>
          </div>
          {hasActiveApk && versionLabel && (
            <span className="font-mono text-[10px] font-semibold tabular-nums text-[#0E7A3D]">
              {versionLabel}
            </span>
          )}
        </div>

        <p className="mt-1 font-mono text-[10px] tabular-nums text-[#364D40]">
          {loading
            ? 'Checking...'
            : hasActiveApk && release
              ? `Build ${release.build_number} · ${sizeLabel} · ${updatedLabel}`
              : 'Latest Android APK will appear here once uploaded by admin.'}
        </p>

        <div className="mt-2.5 flex items-center gap-1.5">
          {hasActiveApk ? (
            <>
              <a
                href={directApkUrl}
                download={downloadFileName}
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download APK</span>
              </a>
              <button
                type="button"
                onClick={handleCopyDirectUrl}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#0B2416]/15 bg-white text-[#0B1A13] transition-colors duration-150 hover:border-[#0E7A3D]"
                title="Copy direct APK download link"
                aria-label="Copy direct APK download link"
              >
                {copied ? (
                  <Check
                    className="h-3.5 w-3.5 text-[#0E7A3D]"
                    aria-hidden="true"
                  />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex flex-1 cursor-not-allowed items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#DDE7E1] px-3 py-1.5 text-xs font-semibold text-[#50685A]"
            >
              <Download className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              <span>Download APK</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex w-full flex-wrap items-center gap-2.5">
        {hasActiveApk ? (
          <a
            href={directApkUrl}
            download={downloadFileName}
            rel="noopener noreferrer"
            className={`inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-lg bg-[#25D366] px-5 py-3 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A] ${
              variant === 'card' ? 'w-full' : ''
            }`}
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Download APK</span>
            {versionLabel && (
              <span className="font-mono text-xs font-bold tabular-nums text-[#06140C]/85">
                ({versionLabel})
              </span>
            )}
          </a>
        ) : (
          <button
            type="button"
            disabled
            className={`inline-flex min-h-[46px] shrink-0 cursor-not-allowed items-center justify-center gap-2.5 whitespace-nowrap rounded-lg bg-[#DDE7E1] px-5 py-3 text-sm font-semibold text-[#50685A] ${
              variant === 'card' ? 'w-full' : ''
            }`}
          >
            <Download className="h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />
            <span>Download APK</span>
          </button>
        )}

        {showCopyLink && hasActiveApk && (
          <button
            type="button"
            onClick={handleCopyDirectUrl}
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0B2416]/15 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0B1A13] transition-colors duration-150 hover:border-[#0E7A3D]/50 hover:text-[#0E7A3D]"
          >
            {copied ? (
              <>
                <Check
                  className="h-3.5 w-3.5 text-[#0E7A3D]"
                  aria-hidden="true"
                />
                <span>Direct Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Direct Link</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Live Metadata Line: Version • Build • File Size • Android APK */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs tabular-nums text-[#364D40]">
        {loading ? (
          <span className="text-[#50685A]">Checking latest Android APK...</span>
        ) : hasActiveApk && release ? (
          <>
            <span className="font-semibold text-[#0E7A3D]">{versionLabel}</span>
            <span aria-hidden="true">•</span>
            <span>Build {release.build_number}</span>
            <span aria-hidden="true">•</span>
            <span>{sizeLabel}</span>
            <span aria-hidden="true">•</span>
            <span>Android APK</span>
            {updatedLabel && (
              <>
                <span aria-hidden="true">•</span>
                <span className="text-[#50685A]">{updatedLabel}</span>
              </>
            )}
          </>
        ) : (
          <span className="font-sans text-xs text-[#50685A]">
            Latest Android APK will appear here once uploaded by admin.
          </span>
        )}
      </div>
    </div>
  );
}
