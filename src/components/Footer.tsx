import { UChatLogo } from './UChatLogo';
import { UCHAT_WEB_URL } from './Navbar';

interface FooterProps {
  onNavigate: (path: string, hash?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const handleLink = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: string,
    hash?: string
  ) => {
    event.preventDefault();
    onNavigate(path, hash);
  };

  return (
    <footer className="border-t border-[#E9F2EC]/8 bg-[#08100C]">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          {/* Brand + Short Tagline */}
          <div className="max-w-sm">
            <a
              href="/"
              onClick={(event) => handleLink(event, '/')}
              className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-white transition-opacity duration-150 hover:opacity-90"
            >
              <UChatLogo size={30} />
              <span>UChat</span>
            </a>
            <p className="mt-3 text-sm leading-relaxed text-[#8AA796]">
              Fast, private real-time messaging and HD calls across Android and
              Desktop Web. Built around local-first speed and @username control.
            </p>
          </div>

          {/* Structured Footer Links */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 sm:gap-12">
            <div>
              <h2 className="text-sm font-semibold text-white">Product</h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#8AA796]">
                <li>
                  <a
                    href="/#features"
                    onClick={(event) => handleLink(event, '/', 'features')}
                    className="transition-colors duration-150 hover:text-white"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href={UCHAT_WEB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors duration-150 hover:text-white"
                  >
                    UChat Web
                  </a>
                </li>
                <li>
                  <a
                    href="/#download"
                    onClick={(event) => handleLink(event, '/', 'download')}
                    className="transition-colors duration-150 hover:text-white"
                  >
                    Download Android
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-white">Legal</h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#8AA796]">
                <li>
                  <a
                    href="/privacy"
                    onClick={(event) => handleLink(event, '/privacy')}
                    className="transition-colors duration-150 hover:text-white"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href="/terms"
                    onClick={(event) => handleLink(event, '/terms')}
                    className="transition-colors duration-150 hover:text-white"
                  >
                    Terms &amp; Conditions
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="text-sm font-semibold text-white">Support</h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#8AA796]">
                <li>
                  <a
                    href="mailto:support@uchat.app"
                    className="font-mono text-xs text-[#E9F2EC] transition-colors duration-150 hover:text-[#25D366]"
                  >
                    support@uchat.app
                  </a>
                </li>
                <li className="text-xs leading-relaxed text-[#8AA796]">
                  Account, security, and privacy inquiries.
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#E9F2EC]/8 pt-6 text-xs text-[#8AA796] sm:flex-row sm:items-center">
          <p>© 2026 UChat. All rights reserved.</p>
          <p className="font-mono tabular-nums text-[#8AA796]/85">
            Android · Desktop Web (web-uchat.pages.dev)
          </p>
        </div>
      </div>
    </footer>
  );
}
