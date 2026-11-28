import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { UChatLogo } from './UChatLogo';

export const UCHAT_WEB_URL = 'https://web-uchat.pages.dev/';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string, hash?: string) => void;
}

const NAV_ITEMS = [
  { label: 'Features', hash: 'features' },
  { label: 'UChat Web', hash: 'uchat-web' },
  { label: 'Privacy', hash: 'privacy-architecture' },
  { label: 'Download', hash: 'download' },
] as const;

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const handleSectionClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    hash: string
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate('/', hash);
  };

  const handleLegalClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#E9F2EC]/8 bg-[#08100C]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="/"
          onClick={handleBrandClick}
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg font-bold tracking-tight text-white transition-opacity duration-150 hover:opacity-90"
          aria-label="UChat Home"
        >
          <UChatLogo size={32} className="shrink-0" />
          <span>UChat</span>
        </a>

        {/* Zone 2: Clean single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.hash}
              href={`/#${item.hash}`}
              onClick={(event) => handleSectionClick(event, item.hash)}
              className="relative shrink-0 whitespace-nowrap py-1 text-sm font-medium text-[#8AA796] transition-colors duration-150 hover:text-white after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-[#25D366] after:transition-transform after:duration-150 hover:after:scale-x-100"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary CTA + Mobile Drawer Trigger */}
        <div className="flex shrink-0 items-center gap-3">
          <a
            href={UCHAT_WEB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#25D366] px-4 py-2 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A] md:inline-flex"
          >
            <span>Open UChat Web</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E9F2EC]/10 bg-[#0D1612] text-[#E9F2EC] transition-colors duration-150 hover:border-[#E9F2EC]/20 hover:text-white md:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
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
          className="border-t border-[#E9F2EC]/8 bg-[#08100C] px-5 pb-6 pt-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.hash}
                href={`/#${item.hash}`}
                onClick={(event) => handleSectionClick(event, item.hash)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[#E9F2EC] transition-colors duration-150 hover:bg-[#0D1612] hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <div className="my-2 h-px bg-[#E9F2EC]/8" />
            <a
              href="/privacy"
              onClick={(event) => handleLegalClick(event, '/privacy')}
              className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150 hover:bg-[#0D1612] ${
                currentPath === '/privacy' ? 'text-[#25D366]' : 'text-[#8AA796] hover:text-white'
              }`}
            >
              Privacy Policy
            </a>
            <a
              href="/terms"
              onClick={(event) => handleLegalClick(event, '/terms')}
              className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150 hover:bg-[#0D1612] ${
                currentPath === '/terms' ? 'text-[#25D366]' : 'text-[#8AA796] hover:text-white'
              }`}
            >
              Terms &amp; Conditions
            </a>
            <div className="pt-3">
              <a
                href={UCHAT_WEB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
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
