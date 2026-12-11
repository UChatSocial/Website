import { UChatLogo } from './UChatLogo';
import { UCHAT_WEB_URL } from './Navbar';
import { useLatestApkRelease } from '../hooks/useLatestApkRelease';

interface FooterProps {
  onNavigate: (path: string, hash?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { hasActiveApk } = useLatestApkRelease();
  const handleLink = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: string,
    hash?: string
  ) => {
    event.preventDefault();
    onNavigate(path, hash);
  };

  return (
    <footer className="border-t border-[#0B2416]/10 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          {/* Brand + Short Tagline */}
          <div className="max-w-sm">
            <a
              href="/"
              onClick={(event) => handleLink(event, '/')}
              className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0B1A13] transition-opacity duration-150 hover:opacity-85"
            >
              <UChatLogo size={30} />
              <span>UChat</span>
            </a>
            <p className="mt-3 text-sm leading-relaxed text-[#50685A]">
              Fast, private real-time messaging and HD calls across Android and
              Desktop Web. Built around local-first speed and @username control.
            </p>
          </div>

          {/* Structured Footer Links */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 sm:gap-12">
            <div>
              <h2 className="text-sm font-semibold text-[#0B1A13]">Product</h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#50685A]">
                <li>
                  <a
                    href="/#features"
                    onClick={(event) => handleLink(event, '/', 'features')}
                    className="transition-colors duration-150 hover:text-[#0B1A13]"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href={UCHAT_WEB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors duration-150 hover:text-[#0B1A13]"
                  >
                    UChat Web
                  </a>
                </li>
                <li>
                  {hasActiveApk ? (
                    <a
                      href="/download-apk"
                      onClick={(event) => handleLink(event, '/download-apk')}
                      className="transition-colors duration-150 hover:text-[#0B1A13]"
                    >
                      Direct APK Download
                    </a>
                  ) : (
                    <span
                      aria-disabled="true"
                      className="cursor-not-allowed select-none text-[#50685A]/55"
                    >
                      Direct APK Download
                    </span>
                  )}
                </li>
                <li>
                  <a
                    href="/admin-apk"
                    onClick={(event) => handleLink(event, '/admin-apk')}
                    className="transition-colors duration-150 hover:text-[#0B1A13]"
                  >
                    Admin APK Upload
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[#0B1A13]">Legal</h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#50685A]">
                <li>
                  <a
                    href="/privacy"
                    onClick={(event) => handleLink(event, '/privacy')}
                    className="transition-colors duration-150 hover:text-[#0B1A13]"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href="/terms"
                    onClick={(event) => handleLink(event, '/terms')}
                    className="transition-colors duration-150 hover:text-[#0B1A13]"
                  >
                    Terms &amp; Conditions
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="text-sm font-semibold text-[#0B1A13]">Support</h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#50685A]">
                <li>
                  <a
                    href="mailto:services.uchat@gmail.com"
                    className="font-mono text-xs text-[#0B1A13] transition-colors duration-150 hover:text-[#0E7A3D]"
                  >
                    services.uchat@gmail.com
                  </a>
                </li>
                <li className="text-xs leading-relaxed text-[#50685A]">
                  Account, security, and privacy inquiries.
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#0B2416]/8 pt-6 text-xs text-[#50685A] sm:flex-row sm:items-center">
          <p>© 2026 UChat. All rights reserved.</p>
          <p className="font-mono tabular-nums text-[#50685A]">
            Android · Desktop Web (web-uchat.pages.dev)
          </p>
        </div>
      </div>
    </footer>
  );
}
