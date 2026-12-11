import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { AdminPage } from './pages/AdminPage';
import { DownloadApkRedirectPage } from './pages/DownloadApkRedirectPage';
import { ProfilePreviewPage } from './pages/ProfilePreviewPage';

type AppRoute =
  | { kind: 'home'; path: '/' }
  | { kind: 'privacy'; path: '/privacy' }
  | { kind: 'terms'; path: '/terms' }
  | { kind: 'admin'; path: '/admin' }
  | { kind: 'download-apk'; path: '/download-apk' }
  | { kind: 'profile'; path: string; username: string };

function safeDecodeSegment(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

function parseRouteFromLocation(
  pathname: string,
  search: string,
  hash = ''
): AppRoute {
  const params = new URLSearchParams(search);

  const queryUsername = params.get('u')?.trim();
  if (queryUsername) {
    const clean = queryUsername.replace(/^@+/, '');
    if (clean) {
      return {
        kind: 'profile',
        path: `/u/${encodeURIComponent(clean)}`,
        username: clean,
      };
    }
  }

  if (params.get('download')?.toLowerCase() === 'apk') {
    return { kind: 'download-apk', path: '/download-apk' };
  }

  const normalizedHash = hash.trim().toLowerCase();
  if (
    params.get('admin') === '1' ||
    normalizedHash === '#/admin' ||
    normalizedHash === '#admin'
  ) {
    return { kind: 'admin', path: '/admin' };
  }

  const cleaned = pathname.replace(/\/+$/, '') || '/';
  const lowerCleaned = cleaned.toLowerCase();

  const profileMatch = cleaned.match(/^\/(?:u|profile)\/([^/]+)$/i);
  if (profileMatch?.[1]) {
    const username = safeDecodeSegment(profileMatch[1]).replace(/^@+/, '');
    if (username) {
      return {
        kind: 'profile',
        path: cleaned,
        username,
      };
    }
  }

  if (lowerCleaned === '/privacy') return { kind: 'privacy', path: '/privacy' };
  if (lowerCleaned === '/terms') return { kind: 'terms', path: '/terms' };
  if (
    lowerCleaned === '/admin' ||
    lowerCleaned.startsWith('/admin/') ||
    lowerCleaned === '/admin-apk'
  ) {
    return { kind: 'admin', path: '/admin' };
  }
  if (lowerCleaned === '/download-apk') {
    return { kind: 'download-apk', path: '/download-apk' };
  }

  return { kind: 'home', path: '/' };
}

const STATIC_ROUTE_TITLES: Record<
  Exclude<AppRoute['kind'], 'profile'>,
  string
> = {
  home: 'UChat — Private Real-Time Messaging for Android & Desktop',
  privacy: 'Privacy Policy — UChat',
  terms: 'Terms & Conditions — UChat',
  admin: 'UChat Admin',
  'download-apk': 'Downloading UChat Android APK — UChat',
};

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRouteFromLocation(
      window.location.pathname,
      window.location.search,
      window.location.hash
    )
  );

  // Sync browser back/forward, hash changes, and mobile bfcache restores
  useEffect(() => {
    const syncFromWindow = () => {
      const nextRoute = parseRouteFromLocation(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      setRoute(nextRoute);
      if (!window.location.hash) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('popstate', syncFromWindow);
    window.addEventListener('hashchange', syncFromWindow);
    window.addEventListener('pageshow', syncFromWindow);
    return () => {
      window.removeEventListener('popstate', syncFromWindow);
      window.removeEventListener('hashchange', syncFromWindow);
      window.removeEventListener('pageshow', syncFromWindow);
    };
  }, []);

  // Sync page title (non-profile routes) and canonical URL on route changes
  useEffect(() => {
    if (route.kind !== 'profile') {
      document.title = STATIC_ROUTE_TITLES[route.kind];
    }

    const canonicalPath =
      route.kind === 'profile'
        ? `/u/${encodeURIComponent(route.username)}`
        : route.path;
    const canonicalUrl = `${window.location.origin}${canonicalPath}`;

    let canonicalLink = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]'
    );
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;
  }, [route]);

  const navigate = useCallback(
    (rawPath: string, hash?: string) => {
      const [pathOnly, searchPart = ''] = rawPath.split('?');
      const nextRoute = parseRouteFromLocation(
        pathOnly || '/',
        searchPart ? `?${searchPart}` : ''
      );
      const nextUrl = hash ? `${nextRoute.path}#${hash}` : nextRoute.path;

      const currentFull =
        window.location.pathname +
        window.location.search +
        window.location.hash;
      if (currentFull !== nextUrl) {
        window.history.pushState({}, '', nextUrl);
      }

      const changingRoute =
        nextRoute.kind !== route.kind || nextRoute.path !== route.path;
      setRoute(nextRoute);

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
    },
    [route.kind, route.path]
  );

  if (route.kind === 'profile') {
    return (
      <ProfilePreviewPage username={route.username} onNavigate={navigate} />
    );
  }

  if (route.kind === 'admin') {
    return <AdminPage onNavigate={navigate} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAF9] text-[#0B1A13]">
      <Navbar currentPath={route.path} onNavigate={navigate} />

      <main className="flex-1">
        {route.kind === 'privacy' && (
          <PrivacyPolicyPage onNavigate={navigate} />
        )}
        {route.kind === 'terms' && <TermsPage onNavigate={navigate} />}
        {route.kind === 'download-apk' && (
          <DownloadApkRedirectPage onNavigate={navigate} />
        )}
        {route.kind === 'home' && <HomePage />}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
