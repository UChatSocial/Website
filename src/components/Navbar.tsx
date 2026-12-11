import { useEffect, useState } from 'react';
import { ArrowUpRight, Download, Menu, X } from 'lucide-react';
import { UChatLogo } from './UChatLogo';
import { useLatestApkRelease } from '../hooks/useLatestApkRelease';
import { formatFileSize, formatVersionTag } from '../lib/supabase';

export const UCHAT_WEB_URL = 'https://web-uchat.pages.dev/';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string, hash?: string) => void;
}

const NAV_ITEMS: ReadonlyArray<{
  label: string;
  path: string;
  hash?: string;
}> = [
  { label: 'Features', path: '/', hash: 'features' },
  { label: 'UChat Web', path: '/', hash: 'uchat-web' },
  { label: 'Platforms', path: '/', hash: 'platforms' },
  { label: 'Privacy', path: '/privacy' },
];

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { release, hasActiveApk, directApkUrl } = useLatestApkRelease();

  const downloadFileName = release?.file_name || 'uchat-latest.apk';
  const versionBadge = formatVersionTag(release?.version_name);
  const sizeBadge = release?.file_size_bytes
    ? ` · ${formatFileSize(release.file_size_bytes)}`
    : '';

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentPath]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleBrandClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate('/');
  };

  const handleNavItemClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: string,
    hash?: string
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path, hash);
  };

  const handleRouteClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#0B2416]/10 bg-[#F8FAF9]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="/"
          onClick={handleBrandClick}
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg font-bold tracking-tight text-[#0B1A13] transition-opacity duration-150 hover:opacity-85"
          aria-label="UChat Home"
        >
          <UChatLogo size={32} className="shrink-0" />
          <span>UChat</span>
        </a>

        {/* Zone 2: Clean single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const href = item.hash ? `/#${item.hash}` : item.path;
            const isActive = !item.hash && currentPath === item.path;
            return (
              <a
                key={item.label}
                href={href}
                onClick={(event) =>
                  handleNavItemClick(event, item.path, item.hash)
                }
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-[#0E7A3D] after:transition-transform after:duration-150 ${
                  isActive
                    ? 'text-[#0B1A13] after:scale-x-100'
                    : 'text-[#50685A] hover:text-[#0B1A13] after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Mobile Drawer Trigger */}
        <div className="flex shrink-0 items-center gap-3">
          {hasActiveApk ? (
            <a
              href={directApkUrl}
              download={downloadFileName}
              rel="noopener noreferrer"
              className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#25D366] px-4 py-2 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A] md:inline-flex"
              title={`Download Latest Android APK (${versionBadge}${sizeBadge})`}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download APK</span>
              {versionBadge && (
                <span className="font-mono text-xs font-bold tabular-nums text-[#06140C]/80">
                  {versionBadge}
                </span>
              )}
            </a>
          ) : (
            <button
              type="button"
              disabled
              title="Latest Android APK will appear here once uploaded by admin."
              className="hidden shrink-0 cursor-not-allowed items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#DDE7E1] px-4 py-2 text-sm font-semibold text-[#50685A] md:inline-flex"
            >
              <Download className="h-4 w-4 opacity-60" aria-hidden="true" />
              <span>Download APK</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#0B2416]/12 bg-white text-[#0B1A13] transition-colors duration-150 hover:border-[#0B2416]/25 md:hidden"
            aria-label={
              mobileMenuOpen
                ? 'Close navigation menu'
                : 'Open navigation menu'
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#0B2416]/10 bg-[#F8FAF9] px-5 pb-6 pt-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.filter((item) => item.hash).map((item) => (
              <a
                key={item.label}
                href={`/#${item.hash}`}
                onClick={(event) =>
                  handleNavItemClick(event, item.path, item.hash)
                }
                className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[#0B1A13] transition-colors duration-150 hover:bg-[#EBF2EE]"
              >
                {item.label}
              </a>
            ))}
            <div className="my-2 h-px bg-[#0B2416]/10" />
            <a
              href="/privacy"
              onClick={(event) => handleRouteClick(event, '/privacy')}
              className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150 hover:bg-[#EBF2EE] ${
                currentPath === '/privacy'
                  ? 'text-[#0E7A3D]'
                  : 'text-[#50685A] hover:text-[#0B1A13]'
              }`}
            >
              Privacy Policy
            </a>
            <a
              href="/terms"
              onClick={(event) => handleRouteClick(event, '/terms')}
              className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150 hover:bg-[#EBF2EE] ${
                currentPath === '/terms'
                  ? 'text-[#0E7A3D]'
                  : 'text-[#50685A] hover:text-[#0B1A13]'
              }`}
            >
              Terms &amp; Conditions
            </a>
            <a
              href="/admin-apk"
              onClick={(event) => handleRouteClick(event, '/admin-apk')}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[#50685A] transition-colors duration-150 hover:bg-[#EBF2EE] hover:text-[#0B1A13]"
            >
              Admin APK Upload
            </a>
            <div className="mt-3 flex flex-col gap-2">
              {hasActiveApk ? (
                <a
                  href={directApkUrl}
                  download={downloadFileName}
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Download APK ({versionBadge}
                    {sizeBadge})
                  </span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="flex min-h-[44px] w-full cursor-not-allowed items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#DDE7E1] px-4 py-2.5 text-sm font-semibold text-[#50685A]"
                >
                  <Download className="h-4 w-4 opacity-60" aria-hidden="true" />
                  <span>Download APK</span>
                </button>
              )}
              <a
                href={UCHAT_WEB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#0B2416]/15 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1A13] transition-colors duration-150 hover:border-[#0E7A3D]"
              >
                <span>Open UChat Web</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
