import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';

type RoutePath = '/' | '/privacy' | '/terms';

function normalizePath(pathname: string): RoutePath {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/privacy') return '/privacy';
  if (cleaned === '/terms') return '/terms';
  return '/';
}

const ROUTE_TITLES: Record<RoutePath, string> = {
  '/': 'UChat — Private Real-Time Messaging for Android & Desktop',
  '/privacy': 'Privacy Policy — UChat',
  '/terms': 'Terms & Conditions — UChat',
};

export default function App() {
  const [currentPath, setCurrentPath] = useState<RoutePath>(() =>
    normalizePath(window.location.pathname)
  );

  // Sync browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const nextPath = normalizePath(window.location.pathname);
      setCurrentPath(nextPath);
      if (!window.location.hash) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync page title and canonical URL on route changes
  useEffect(() => {
    document.title = ROUTE_TITLES[currentPath];
    const canonicalUrl = `${window.location.origin}${currentPath === '/' ? '/' : currentPath}`;
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;
  }, [currentPath]);

  const navigate = useCallback((rawPath: string, hash?: string) => {
    const targetPath = normalizePath(rawPath);
    const nextUrl = hash ? `${targetPath}#${hash}` : targetPath;

    if (window.location.pathname + window.location.hash !== nextUrl) {
      window.history.pushState({}, '', nextUrl);
    }

    const changingRoute = targetPath !== currentPath;
    setCurrentPath(targetPath);

    if (hash) {
      const scrollToTarget = () => {
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };

      if (changingRoute) {
        window.requestAnimationFrame(() => {
          window.setTimeout(scrollToTarget, 40);
        });
      } else {
        scrollToTarget();
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentPath]);

  return (
    <div className="flex min-h-screen flex-col bg-[#08100C] text-[#E9F2EC]">
      <Navbar currentPath={currentPath} onNavigate={navigate} />

      <main className="flex-1">
        {currentPath === '/privacy' && (
          <PrivacyPolicyPage onNavigate={navigate} />
        )}
        {currentPath === '/terms' && <TermsPage onNavigate={navigate} />}
        {currentPath === '/' && <HomePage onNavigate={navigate} />}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
