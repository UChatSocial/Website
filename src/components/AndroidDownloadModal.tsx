import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, ShieldCheck, Smartphone, X } from 'lucide-react';
import { UCHAT_WEB_URL } from './Navbar';

interface AndroidDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const APK_DOWNLOAD_HREF = '/downloads/uchat-android.apk';

export function AndroidDownloadModal({
  isOpen,
  onClose,
}: AndroidDownloadModalProps) {
  const [downloadInitiated, setDownloadInitiated] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setDownloadInitiated(false);
      setCopiedUrl(false);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyWebUrl = async () => {
    try {
      await navigator.clipboard.writeText(UCHAT_WEB_URL);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="android-download-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#E9F2EC]/12 bg-[#0D1612] p-6 sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#25D366]/25 bg-[#0B2416] text-[#25D366]">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="android-download-title"
                className="text-lg font-bold tracking-tight text-white"
              >
                Download UChat for Android
              </h2>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-[#8AA796]">
                Android 8.0+ · ARM64 &amp; Universal APK
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E9F2EC]/10 bg-[#08100C] text-[#8AA796] transition-colors duration-150 hover:text-white"
            aria-label="Close download modal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#E9F2EC]/85">
          Install the official UChat Android package directly on your device.
          Once signed in with your <span className="font-mono text-white">@username</span>,
          you can link UChat Web in seconds from Settings.
        </p>

        {/* Release Install Steps */}
        <ol className="mt-6 space-y-3 border-y border-[#E9F2EC]/8 py-5 text-sm">
          <li className="flex gap-3">
            <span className="font-mono text-xs font-semibold tabular-nums text-[#25D366] pt-0.5">
              01
            </span>
            <span className="text-[#E9F2EC]/90">
              Download <span className="font-mono text-xs text-white">uchat-android.apk</span> and open it from your Android notification shade or Files app.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-xs font-semibold tabular-nums text-[#25D366] pt-0.5">
              02
            </span>
            <span className="text-[#E9F2EC]/90">
              If prompted by Android, allow installation from your browser under <span className="text-white">Install unknown apps</span>.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-xs font-semibold tabular-nums text-[#25D366] pt-0.5">
              03
            </span>
            <span className="text-[#E9F2EC]/90">
              Launch UChat, choose your <span className="font-mono text-xs text-white">@username</span>, and pair your desktop via QR code.
            </span>
          </li>
        </ol>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={APK_DOWNLOAD_HREF}
            download="uchat-android.apk"
            onClick={() => setDownloadInitiated(true)}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download APK Package</span>
          </a>

          <a
            href={UCHAT_WEB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E9F2EC]/15 bg-[#08100C] px-4 py-2.5 text-sm font-medium text-[#E9F2EC] transition-colors duration-150 hover:border-[#E9F2EC]/30 hover:text-white"
          >
            <span>Open UChat Web</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {downloadInitiated && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#25D366]/25 bg-[#0B2416]/70 px-3.5 py-3 text-xs leading-relaxed text-[#E9F2EC]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#25D366]" aria-hidden="true" />
            <span>
              Your APK download request was triggered for{' '}
              <span className="font-mono text-white">/downloads/uchat-android.apk</span>.
              Place your signed Android release APK in <span className="font-mono text-white">public/downloads/uchat-android.apk</span> before deploying to Cloudflare Pages.
            </span>
          </div>
        )}

        <div className="mt-5 flex items-center justify-between gap-4 text-xs text-[#8AA796]">
          <span className="truncate font-mono">{UCHAT_WEB_URL}</span>
          <button
            type="button"
            onClick={handleCopyWebUrl}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#E9F2EC] transition-colors duration-150 hover:text-[#25D366]"
          >
            {copiedUrl ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#25D366]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Web URL</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
