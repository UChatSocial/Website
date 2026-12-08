import { useEffect } from 'react';
import { AlertCircle, ArrowLeft, Download } from 'lucide-react';
import {
  formatFileSize,
  formatReleaseDate,
  getPermanentLatestApkUrl,
  isSupabaseConfigured,
} from '../lib/supabase';
import { useLatestApkRelease } from '../hooks/useLatestApkRelease';

interface DownloadApkRedirectPageProps {
  onNavigate: (path: string) => void;
}

export function DownloadApkRedirectPage({
  onNavigate,
}: DownloadApkRedirectPageProps) {
  const { release } = useLatestApkRelease();
  const configured = isSupabaseConfigured();
  const targetUrl = getPermanentLatestApkUrl();

  useEffect(() => {
    // Immediately redirect via window.location.replace(...) to the permanent public Supabase Storage APK URL
    if (configured && targetUrl.startsWith('http')) {
      window.location.replace(targetUrl);
    }
  }, [configured, targetUrl]);

  return (
    <div className="mx-auto max-w-2xl px-5 py-20 sm:px-8">
      <div className="rounded-2xl border border-[#0B2416]/12 bg-white p-8 shadow-sm">
        <span className="font-mono text-xs font-semibold text-[#0E7A3D]">
          Direct APK Auto-Download
        </span>

        {configured && targetUrl.startsWith('http') ? (
          <>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0B1A13]">
              Downloading UChat for Android...
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#50685A]">
              Redirecting your browser to the permanent public Supabase Storage
              APK endpoint. If your download does not start automatically within
              a few seconds, use the direct link below.
            </p>

            {release && (
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#0B2416]/8 bg-[#F8FAF9] px-4 py-3 font-mono text-xs tabular-nums text-[#0B1A13]">
                <span className="font-semibold text-[#0E7A3D]">
                  v{release.version_name} (Build {release.build_number})
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatFileSize(release.file_size_bytes)}</span>
                <span aria-hidden="true">·</span>
                <span>Updated {formatReleaseDate(release.updated_at)}</span>
              </div>
            )}

            <div className="mt-6 rounded-xl border border-[#0B2416]/10 bg-[#F8FAF9] p-3.5">
              <p className="text-[11px] font-medium text-[#50685A]">
                Permanent Direct APK URL:
              </p>
              <p className="mt-1 break-all font-mono text-xs text-[#0B1A13]">
                {targetUrl}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={targetUrl}
                download="uchat-latest.apk"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download uchat-latest.apk Now</span>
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
              Supabase Backend URL Not Configured Yet
            </h1>
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  To activate automatic APK downloads, add your Supabase
                  environment variables in Cloudflare Pages and redeploy:
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4 font-mono">
                  <li>SUPABASE_URL = https://&lt;your-project&gt;.supabase.co</li>
                  <li>SUPABASE_ANON_KEY = &lt;your-anon-key&gt;</li>
                </ul>
                <p className="mt-2">
                  Once set, <span className="font-mono">/download-apk</span> and{' '}
                  <span className="font-mono">/?download=apk</span> will
                  immediately redirect to{' '}
                  <span className="font-mono">
                    &#36;&#123;SUPABASE_URL&#125;/storage/v1/object/public/uchat-media/releases/uchat-latest.apk
                  </span>
                  .
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
              >
                Open Admin Release Manager
              </button>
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
