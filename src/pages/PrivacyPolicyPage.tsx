import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface PrivacyPolicyPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

const SECTIONS = [
  { id: 'overview', number: '01', title: 'Overview' },
  {
    id: 'information-collected',
    number: '02',
    title: 'Information We Collect and How We Use It',
  },
  {
    id: 'google-drive-api',
    number: '03',
    title: 'Google Drive API & Chat Backups',
  },
  { id: 'app-permissions', number: '04', title: 'App Permissions' },
  {
    id: 'data-sharing',
    number: '05',
    title: 'Data Sharing & Service Providers',
  },
  {
    id: 'data-retention',
    number: '06',
    title: 'Data Retention & Automatic Deletion',
  },
  {
    id: 'privacy-rights',
    number: '07',
    title: 'Your Privacy Rights & Controls',
  },
  { id: 'security', number: '08', title: 'Security' },
  { id: 'childrens-privacy', number: '09', title: "Children's Privacy" },
  {
    id: 'international-transfers',
    number: '10',
    title: 'International Data Transfers',
  },
  {
    id: 'changes',
    number: '11',
    title: 'Changes to This Privacy Policy',
  },
  { id: 'contact', number: '12', title: 'Contact & Grievance Officer' },
] as const;

const APP_PERMISSIONS: ReadonlyArray<{
  permission: string;
  purpose: string;
}> = [
  {
    permission: 'Internet & Network State',
    purpose:
      'Core messaging, media transfer, voice/video calls, Google Drive backups, and app update checks.',
  },
  {
    permission: 'Microphone & Audio Settings',
    purpose: 'Recording voice messages and participating in voice/video calls.',
  },
  {
    permission: 'Camera',
    purpose:
      'Scanning QR codes (linking devices / adding profiles), capturing photos, and video calls.',
  },
  {
    permission: 'Location (Fine / Coarse)',
    purpose:
      'Optional one-time GPS location sharing inside chats when you tap Location, and improving city-level accuracy in security login alerts if already granted. UChat does not track your location continuously in the background.',
  },
  {
    permission: 'Notifications, Vibrate, Wake Lock & Full-Screen Intent',
    purpose:
      'Delivering incoming message notifications, security alerts, and incoming call screens.',
  },
  {
    permission: 'Biometric',
    purpose:
      'Optional on-device App Lock alongside a 4-digit PIN (stored locally only as a random-salted SHA-256 hash). Biometric data never leaves your device.',
  },
  {
    permission: 'Foreground Service & Boot Completed',
    purpose:
      'Keeping real-time messaging and incoming call listeners reliable across device restarts (including optional battery-optimization exemption).',
  },
  {
    permission: 'Request Install Packages',
    purpose:
      'Checking, downloading, and installing verified UChat updates in-place from our official GitHub Releases repository (verified against package name, version, and signing certificate).',
  },
];

export function PrivacyPolicyPage({ onNavigate }: PrivacyPolicyPageProps) {
  const [activeId, setActiveId] = useState<string>(SECTIONS[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: 0 }
    );

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveId(id);
    }
  };

  const linkClass =
    'font-mono text-xs font-medium text-[#0E7A3D] underline decoration-[#0E7A3D]/35 underline-offset-2 transition-colors duration-150 hover:text-[#0B5C34] hover:decoration-[#0B5C34] break-all';

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
      {/* Top Bar Back Button + Editorial Header */}
      <div className="border-b border-[#0B2416]/10 pb-10">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#50685A] transition-colors duration-150 hover:text-[#0E7A3D]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-[#0B1A13] sm:text-5xl">
          Privacy Policy
        </h1>

        <p className="mt-4 font-mono text-xs tabular-nums text-[#50685A]">
          Last Updated: December 18, 2026 <span aria-hidden="true">·</span>{' '}
          Applies to UChat Android, UChat Web, and{' '}
          <a
            href="https://uchatsocial.pages.dev"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('/');
            }}
            className="text-[#0E7A3D] underline decoration-[#0E7A3D]/35 underline-offset-2 hover:text-[#0B5C34]"
          >
            uchatsocial.pages.dev
          </a>
        </p>
      </div>

      {/* Editorial 2-Column Layout with Sticky Table of Contents */}
      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <nav
            aria-label="Privacy Policy Table of Contents"
            className="lg:sticky lg:top-24"
          >
            <p className="font-mono text-xs font-medium text-[#0E7A3D]">
              On this page
            </p>
            <ul className="mt-4 space-y-1 border-l border-[#0B2416]/12 pl-4">
              {SECTIONS.map((section) => {
                const isActive = activeId === section.id;
                return (
                  <li key={section.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(section.id)}
                      className={`flex w-full items-baseline gap-2.5 py-1.5 text-left text-sm transition-colors duration-150 ${
                        isActive
                          ? 'font-semibold text-[#0B1A13]'
                          : 'text-[#50685A] hover:text-[#0B1A13]'
                      }`}
                    >
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isActive ? 'text-[#0E7A3D]' : 'text-[#50685A]/75'
                        }`}
                      >
                        {section.number}
                      </span>
                      <span>{section.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <article className="max-w-3xl space-y-12 text-[15px] leading-relaxed text-[#364D40] lg:col-span-8">
          {/* 1. Overview */}
          <section id="overview" className="scroll-mt-24">
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              1. Overview
            </h2>
            <p className="mt-3">
              UChat (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) is a
              privacy-focused messaging and calling application. We collect only
              the minimum information required to operate UChat, secure your
              account, deliver messages and calls, and provide optional features
              that you choose to enable—such as encrypted Google Drive chat
              backups.
            </p>
            <p className="mt-3 font-semibold text-[#0B1A13]">
              We never sell, rent, trade, or share your personal data or Google
              user data with advertisers, data brokers, or third parties for
              marketing, profiling, or AI/machine learning training.
            </p>
            <p className="mt-3">
              UChat does not include third-party advertising SDKs or analytics
              trackers.
            </p>
          </section>

          {/* 2. Information We Collect and How We Use It */}
          <section
            id="information-collected"
            className="scroll-mt-24 space-y-8 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              2. Information We Collect and How We Use It
            </h2>

            {/* 2.1 */}
            <div>
              <h3 className="text-base font-bold tracking-tight text-[#0B1A13]">
                2.1 Account &amp; Profile Information
              </h3>
              <p className="mt-2">
                UChat does not require your phone number or email address to
                create a standard account. When you register and use UChat, we
                process:
              </p>
              <ul className="mt-3 list-disc space-y-2.5 pl-5">
                <li>
                  <strong className="font-semibold text-[#0B1A13]">
                    Username (
                    <span className="font-mono text-xs">@username</span>),
                    display name, and password:
                  </strong>{' '}
                  Passwords are stored strictly as cryptographic bcrypt hashes
                  on our backend database—never in plaintext.
                </li>
                <li>
                  <strong className="font-semibold text-[#0B1A13]">
                    Session tokens:
                  </strong>{' '}
                  Random 256-bit authentication tokens stored as SHA-256 hashes
                  on our servers to keep you signed in securely.
                </li>
                <li>
                  <strong className="font-semibold text-[#0B1A13]">
                    Optional profile details:
                  </strong>{' '}
                  Profile photo, &quot;About&quot; bio, and birthday (if you
                  choose to provide them).
                </li>
                <li>
                  <strong className="font-semibold text-[#0B1A13]">
                    Privacy preferences:
                  </strong>{' '}
                  Your visibility settings (Last Seen, Online Status, About,
                  Profile Photo, Birthday, Read Receipts, and Discoverability).
                </li>
                <li>
                  <strong className="font-semibold text-[#0B1A13]">
                    Contacts, blocks, and followed channels:
                  </strong>{' '}
                  Lists of users you save, block, or channels you follow.
                </li>
              </ul>
            </div>

            {/* 2.2 */}
            <div>
              <h3 className="text-base font-bold tracking-tight text-[#0B1A13]">
                2.2 Messages, Media, and Calls (End-to-End Encryption)
              </h3>
              <ul className="mt-3 list-disc space-y-2.5 pl-5">
                <li>
                  <strong className="font-semibold text-[#0B1A13]">
                    Direct (1:1) Chats &amp; Media:
                  </strong>{' '}
                  Text messages, images, voice notes, audio files, documents,
                  and shared locations in 1:1 chats are protected with
                  End-to-End Encryption (E2EE). UChat generates an on-device
                  ECDH P-256 identity keypair (with your private key wrapped
                  using Android Keystore AES-256-GCM, falling back to
                  app-private AES-256-GCM wrapping on devices where hardware
                  Keystore wrapping is unavailable) and derives 256-bit AES-GCM
                  keys via HKDF-SHA256. When a contact&apos;s public key is not
                  yet synced, messages use a deterministic conversation-bound
                  HKDF-SHA256 + AES-256-GCM key and upgrade to ECDH once both
                  keys are available. You can verify encryption using the
                  60-digit safety number in chat info.
                </li>
                <li>
                  <strong className="font-semibold text-[#0B1A13]">
                    Voice &amp; Video Calls:
                  </strong>{' '}
                  Call audio and video streams are encrypted in transit using
                  WebRTC DTLS-SRTP (AES-GCM), and call signaling data (SDP
                  offers/answers and ICE candidates) is end-to-end encrypted
                  with AES-256-GCM. Active calls provide a 4-emoji verification
                  code (SAS) to verify connection security.
                </li>
                <li>
                  <strong className="font-semibold text-[#0B1A13]">
                    Channels &amp; Group Features:
                  </strong>{' '}
                  Messages, metadata, and media shared in channels or groups are
                  processed to deliver content to participating members.
                </li>
                <li>
                  <strong className="font-semibold text-[#0B1A13]">
                    Local-First Storage:
                  </strong>{' '}
                  UChat stores your chat history and downloaded media locally on
                  your device inside app-private storage (Room database and
                  internal media folders). Media files and messages relayed
                  through our servers are subject to temporary operational
                  storage and cleanup once delivered/pruned.
                </li>
              </ul>
            </div>

            {/* 2.3 */}
            <div>
              <h3 className="text-base font-bold tracking-tight text-[#0B1A13]">
                2.3 Device &amp; Login Security Information
              </h3>
              <p className="mt-2">
                To protect your account from unauthorized access and power
                automated Service Notification alerts (such as &quot;New Login
                Detected&quot;), when you sign in we collect:
              </p>
              <ul className="mt-3 list-disc space-y-2.5 pl-5">
                <li>
                  <strong className="font-semibold text-[#0B1A13]">
                    Hashed device fingerprint:
                  </strong>{' '}
                  A SHA-256 hash derived from Android device identifiers and
                  hardware attributes (
                  <span className="font-mono text-xs text-[#0B1A13]">
                    ANDROID_ID
                  </span>
                  , manufacturer, model, hardware, and board), or a randomly
                  generated app installation ID if unavailable.
                </li>
                <li>
                  <strong className="font-semibold text-[#0B1A13]">
                    Device model name:
                  </strong>{' '}
                  Manufacturer and model (for display in login alerts and linked
                  device management).
                </li>
                <li>
                  <strong className="font-semibold text-[#0B1A13]">
                    Approximate IP address and city/region/country:
                  </strong>{' '}
                  Obtained via IP geolocation lookup during sign-in (or from
                  your device&apos;s last-known location geocoded to
                  city/region/country only if you have already granted location
                  permission).
                </li>
                <li>
                  <strong className="font-semibold text-[#0B1A13]">
                    Login date and time.
                  </strong>
                </li>
              </ul>
              <p className="mt-3">
                This information is used strictly for account security alerts,
                session management, and device-lock verification on restricted
                tester builds.
              </p>
            </div>

            {/* 2.4 */}
            <div>
              <h3 className="text-base font-bold tracking-tight text-[#0B1A13]">
                2.4 Linked Devices (Web Companion)
              </h3>
              <p className="mt-2">
                When you choose to link a web browser session (by scanning a QR
                code), UChat temporarily stages encrypted/chunked chat history
                to transfer it to your linked device. These temporary sync
                chunks are deleted immediately after retrieval or automatically
                expire after 10 minutes.
              </p>
            </div>

            {/* 2.5 */}
            <div>
              <h3 className="text-base font-bold tracking-tight text-[#0B1A13]">
                2.5 Optional GIFs &amp; Stickers (KLIPY)
              </h3>
              <p className="mt-2">
                When you open or search inside the GIF and sticker picker, your
                search query, device locale/country code, and a customer
                identifier are sent to KLIPY (
                <a
                  href="https://api.klipy.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  api.klipy.com
                </a>
                ) to fetch trending/matching media and track shares. UChat
                strips interleaved ad objects from the feed.
              </p>
            </div>
          </section>

          {/* 3. Google Drive API & Chat Backups */}
          <section
            id="google-drive-api"
            className="scroll-mt-24 space-y-8 border-t border-[#0B2416]/10 pt-10"
          >
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
                3. Google Drive API &amp; Chat Backups (Google User Data
                Disclosure)
              </h2>
              <p className="mt-3">
                UChat offers an optional Google Drive Backup &amp; Restore
                feature that lets you back up your chat history and (optionally)
                downloaded media to your own Google Drive account.
              </p>
            </div>

            {/* 3.1 */}
            <div>
              <h3 className="text-base font-bold tracking-tight text-[#0B1A13]">
                3.1 Exact Google OAuth Scopes Requested
              </h3>
              <p className="mt-2">
                If you choose to connect Google Drive, UChat requests only these
                two non-sensitive scopes:
              </p>
              <ul className="mt-3 list-disc space-y-2.5 pl-5">
                <li>
                  <a
                    href="https://www.googleapis.com/auth/drive.appdata"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    https://www.googleapis.com/auth/drive.appdata
                  </a>{' '}
                  — Access strictly to UChat&apos;s own private, hidden App Data
                  folder (
                  <span className="font-mono text-xs text-[#0B1A13]">
                    appDataFolder
                  </span>
                  ) in your Google Drive.
                </li>
                <li>
                  <a
                    href="https://www.googleapis.com/auth/userinfo.email"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    https://www.googleapis.com/auth/userinfo.email
                  </a>{' '}
                  — Used solely to retrieve and display which Google account
                  email address is linked inside{' '}
                  <span className="font-medium text-[#0B1A13]">
                    Settings → Chat Backups
                  </span>
                  .
                </li>
              </ul>
            </div>

            {/* 3.2 */}
            <div>
              <h3 className="text-base font-bold tracking-tight text-[#0B1A13]">
                3.2 How Google Drive Data Is Used
              </h3>
              <ul className="mt-3 list-disc space-y-2.5 pl-5">
                <li>
                  UChat uses the Google Drive API (
                  <span className="font-mono text-xs text-[#0B1A13]">
                    drive.appdata
                  </span>
                  ) strictly to create, locate, upload, update, and restore your
                  encrypted chat backup archive (
                  <span className="font-mono text-xs text-[#0B1A13]">
                    .uchatbak
                  </span>
                  , containing your conversations, messages, chat preferences,
                  media index, and—if &quot;Include media&quot; is turned
                  on—your downloaded chat media files) inside your private,
                  hidden Google Drive App Data folder.
                </li>
                <li>
                  Before upload, every backup archive is compressed and
                  encrypted on your device using AES-256-GCM chunked encryption
                  (key derived via PBKDF2-HMAC-SHA256 bound to your UChat
                  account ID).
                </li>
                <li>
                  <strong className="font-semibold text-[#0B1A13]">
                    Zero access to other Drive files:
                  </strong>{' '}
                  The{' '}
                  <span className="font-mono text-xs text-[#0B1A13]">
                    drive.appdata
                  </span>{' '}
                  scope technically prevents UChat from viewing, reading,
                  modifying, or deleting any other files, photos, or folders in
                  your Google Drive.
                </li>
                <li>
                  Backups are stored under your own Google Drive quota (free 15
                  GB user quota), never on UChat&apos;s backup servers.
                </li>
                <li>
                  UChat never uses, transfers, or sells Google user data for
                  advertising, analytics, data brokering, creditworthiness, or
                  AI/ML model training.
                </li>
                <li>
                  Access to Google Drive data is strictly limited to automated
                  backup/restore actions requested or scheduled by you (Daily,
                  Weekly, Monthly, or Manual; Wi-Fi only by default). No human
                  at UChat reads your Google Drive backups.
                </li>
              </ul>
            </div>

            {/* 3.3 */}
            <div>
              <h3 className="text-base font-bold tracking-tight text-[#0B1A13]">
                3.3 Limited Use Compliance Statement
              </h3>
              <p className="mt-2">
                UChat&apos;s use and transfer to any other app of information
                received from Google APIs will adhere to the Google API Services
                User Data Policy, including the Limited Use requirements.
              </p>
            </div>

            {/* 3.4 */}
            <div>
              <h3 className="text-base font-bold tracking-tight text-[#0B1A13]">
                3.4 Disconnecting Google Drive &amp; Revoking Access
              </h3>
              <p className="mt-2">
                You may disconnect your Google account at any time inside{' '}
                <span className="font-medium text-[#0B1A13]">
                  UChat → Settings → Chat Backups
                </span>
                . Disconnecting revokes UChat&apos;s OAuth access token via
                Google (
                <a
                  href="https://oauth2.googleapis.com/revoke"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  oauth2.googleapis.com/revoke
                </a>
                ) and removes your stored Google email/display name and backup
                file ID from the app&apos;s local preferences. You can also
                revoke access anytime from your{' '}
                <a
                  href="https://myaccount.google.com/permissions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  Google Account Security Settings
                </a>
                .
              </p>
            </div>
          </section>

          {/* 4. App Permissions */}
          <section
            id="app-permissions"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              4. App Permissions
            </h2>
            <p className="mt-3">
              UChat requests device permissions only to enable specific
              features:
            </p>
            <div className="mt-5 overflow-x-auto rounded-xl border border-[#0B2416]/12 bg-white">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#0B2416]/10 bg-[#F8FAF9]">
                    <th className="px-4 py-3 font-semibold text-[#0B1A13] sm:w-1/3">
                      Permission
                    </th>
                    <th className="px-4 py-3 font-semibold text-[#0B1A13]">
                      Purpose
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0B2416]/10">
                  {APP_PERMISSIONS.map((item) => (
                    <tr key={item.permission}>
                      <td className="px-4 py-3 align-top font-semibold text-[#0B1A13]">
                        {item.permission}
                      </td>
                      <td className="px-4 py-3 align-top text-[#364D40]">
                        {item.purpose}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 5. Data Sharing & Service Providers */}
          <section
            id="data-sharing"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              5. Data Sharing &amp; Service Providers
            </h2>
            <p className="mt-3">
              We never sell or share your personal data for advertising,
              marketing, or commercial resale. We rely strictly on the following
              operational infrastructure providers solely to run UChat:
            </p>
            <ul className="mt-4 list-disc space-y-2.5 pl-5">
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  Supabase:
                </strong>{' '}
                Backend database, authentication RPCs, real-time signaling, and
                fallback media storage.
              </li>
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  Cloudflare:
                </strong>{' '}
                Cloudflare R2 media object storage (via authenticated Workers
                gateway) and Cloudflare Realtime STUN/TURN edge relays for call
                connectivity. If Cloudflare relay credentials are temporarily
                unavailable, WebRTC may fall back to standard public STUN/TURN
                servers (
                <span className="font-mono text-xs text-[#0B1A13]">
                  stun.l.google.com
                </span>
                ,{' '}
                <span className="font-mono text-xs text-[#0B1A13]">
                  openrelay.metered.ca
                </span>
                ) to establish calls.
              </li>
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  Google Play Services / Google Drive API:
                </strong>{' '}
                Only when you enable optional Google Drive chat backups.
              </li>
              <li>
                <strong className="font-semibold text-[#0B1A13]">KLIPY:</strong>{' '}
                GIF and sticker discovery/search API (
                <a
                  href="https://api.klipy.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  api.klipy.com
                </a>
                ).
              </li>
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  IP Geolocation Providers (
                  <a
                    href="https://ipinfo.io"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    ipinfo.io
                  </a>
                  ,{' '}
                  <a
                    href="https://ipapi.co"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    ipapi.co
                  </a>
                  ,{' '}
                  <a
                    href="https://get.geojs.io"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    get.geojs.io
                  </a>
                  ,{' '}
                  <a
                    href="https://ipwho.is"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    ipwho.is
                  </a>
                  ):
                </strong>{' '}
                Used solely during sign-in to resolve approximate IP address and
                city/region/country for login security alerts.
              </li>
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  GitHub Releases:
                </strong>{' '}
                Used solely to check for and download verified UChat APK
                updates.
              </li>
            </ul>
            <p className="mt-4">
              We may disclose information only if strictly required by
              applicable law, valid legal process, or to protect the safety,
              rights, or security of users and our service.
            </p>
          </section>

          {/* 6. Data Retention & Automatic Deletion */}
          <section
            id="data-retention"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              6. Data Retention &amp; Automatic Deletion
            </h2>
            <ul className="mt-4 list-disc space-y-2.5 pl-5">
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  Chat Backups:
                </strong>{' '}
                Encrypted backups in your Google Drive App Data folder remain
                there under your control until you overwrite them, revoke/delete
                app data in Google Drive, or delete your Google account.
              </li>
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  Inactive Accounts:
                </strong>{' '}
                To minimize stored data, non-admin UChat accounts that remain
                inactive for 7 consecutive days may be automatically deleted
                server-side (removing profile records, contacts, blocked lists,
                chat preferences, followed channels, and settings).
              </li>
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  Linked Device Sync Data:
                </strong>{' '}
                Temporarily staged sync chunks expire automatically after 10
                minutes or immediately after delivery.
              </li>
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  Local App Data:
                </strong>{' '}
                Stored on your device until you clear app storage, sign out,
                delete specific chats/media, or uninstall UChat.
              </li>
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  In-App Updates:
                </strong>{' '}
                Temporary downloaded update APKs are stored in app cache and
                automatically cleaned up after updating.
              </li>
            </ul>
          </section>

          {/* 7. Your Privacy Rights & Controls */}
          <section
            id="privacy-rights"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              7. Your Privacy Rights &amp; Controls
            </h2>
            <p className="mt-3">
              Depending on your location (including rights under applicable laws
              such as India&apos;s Digital Personal Data Protection Act, 2023
              (DPDP Act), GDPR, or similar privacy frameworks), you have the
              right to:
            </p>
            <ul className="mt-4 list-disc space-y-2.5 pl-5">
              <li>Access and update your profile information inside UChat Settings.</li>
              <li>
                Control visibility of your Last Seen, Online status, About,
                Profile Photo, Birthday, Read Receipts, and Discoverability.
              </li>
              <li>
                Withdraw consent for optional permissions (Camera, Microphone,
                Location, Notifications) via Android Settings, and disconnect
                Google Drive anytime in Chat Backups.
              </li>
              <li>
                Lock the app locally with a 4-digit PIN and/or biometric
                authentication.
              </li>
              <li>
                Request account or data deletion by emailing{' '}
                <a
                  href="mailto:services.uchat@gmail.com"
                  className={linkClass}
                >
                  services.uchat@gmail.com
                </a>{' '}
                with your{' '}
                <span className="font-mono text-xs text-[#0B1A13]">
                  @username
                </span>{' '}
                (or by allowing the 7-day inactivity auto-deletion policy to
                remove your account).
              </li>
            </ul>
          </section>

          {/* 8. Security */}
          <section
            id="security"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              8. Security
            </h2>
            <p className="mt-3">
              We use industry-standard technical safeguards including:
            </p>
            <ul className="mt-4 list-disc space-y-2.5 pl-5">
              <li>
                HTTPS/TLS encryption for all network traffic (including strict
                HTTPS-only enforcement for in-app legal pages and update
                downloads).
              </li>
              <li>
                End-to-End Encryption (ECDH P-256 / HKDF-SHA256 / AES-256-GCM)
                for 1:1 chats, media, and call signaling, plus DTLS-SRTP for
                live call media.
              </li>
              <li>bcrypt password hashing and SHA-256 hashed session tokens.</li>
              <li>
                AES-256-GCM encrypted backup archives inside Google Drive&apos;s
                isolated{' '}
                <span className="font-mono text-xs text-[#0B1A13]">
                  appDataFolder
                </span>
                .
              </li>
              <li>Salted SHA-256 local PIN hashing for App Lock.</li>
            </ul>
            <p className="mt-4">
              No method of transmission or electronic storage is 100% immune to
              risk, so we encourage users to use strong passwords, enable App
              Lock, and verify safety numbers with trusted contacts.
            </p>
          </section>

          {/* 9. Children's Privacy */}
          <section
            id="childrens-privacy"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              9. Children&apos;s Privacy
            </h2>
            <p className="mt-3">
              UChat is not directed to children under the age of 13 (or the
              minimum age required in your jurisdiction to consent to online
              messaging services). We do not knowingly collect personal
              information from children. If you believe a child has provided
              personal data to UChat, please contact us at{' '}
              <a href="mailto:services.uchat@gmail.com" className={linkClass}>
                services.uchat@gmail.com
              </a>{' '}
              so we can delete it promptly.
            </p>
          </section>

          {/* 10. International Data Transfers */}
          <section
            id="international-transfers"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              10. International Data Transfers
            </h2>
            <p className="mt-3">
              UChat&apos;s operational service providers (such as Supabase,
              Cloudflare, Google, KLIPY, and GitHub) may process data on servers
              located outside your country of residence. By using UChat, you
              acknowledge that data may be processed in those jurisdictions
              strictly to provide the app&apos;s functionality under appropriate
              security safeguards.
            </p>
          </section>

          {/* 11. Changes to This Privacy Policy */}
          <section
            id="changes"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              11. Changes to This Privacy Policy
            </h2>
            <p className="mt-3">
              We may update this Privacy Policy from time to time to reflect app
              updates, security improvements, or legal requirements. When we
              make changes, we will update the &quot;Last Updated&quot; date at
              the top of this page and publish the latest version at{' '}
              <a
                href="https://uchatsocial.pages.dev/privacy"
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate('/privacy');
                }}
                className={linkClass}
              >
                https://uchatsocial.pages.dev/privacy
              </a>
              .
            </p>
          </section>

          {/* 12. Contact & Grievance Officer */}
          <section
            id="contact"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              12. Contact &amp; Grievance Officer
            </h2>
            <p className="mt-3">
              If you have any questions, concerns, feedback, or data
              deletion/privacy requests regarding UChat or this Privacy Policy,
              please contact us:
            </p>
            <dl className="mt-4 space-y-2.5 rounded-xl border border-[#0B2416]/12 bg-white p-5 text-sm">
              <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                <dt className="font-semibold text-[#0B1A13] sm:w-44">
                  App / Service:
                </dt>
                <dd className="text-[#364D40]">UChat</dd>
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                <dt className="font-semibold text-[#0B1A13] sm:w-44">Email:</dt>
                <dd>
                  <a
                    href="mailto:services.uchat@gmail.com"
                    className={linkClass}
                  >
                    services.uchat@gmail.com
                  </a>
                </dd>
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                <dt className="font-semibold text-[#0B1A13] sm:w-44">
                  Website:
                </dt>
                <dd>
                  <a
                    href="https://uchatsocial.pages.dev"
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate('/');
                    }}
                    className={linkClass}
                  >
                    https://uchatsocial.pages.dev
                  </a>
                </dd>
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                <dt className="font-semibold text-[#0B1A13] sm:w-44">
                  Privacy Policy URL:
                </dt>
                <dd>
                  <a
                    href="https://uchatsocial.pages.dev/privacy"
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate('/privacy');
                    }}
                    className={linkClass}
                  >
                    https://uchatsocial.pages.dev/privacy
                  </a>
                </dd>
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                <dt className="font-semibold text-[#0B1A13] sm:w-44">
                  Terms &amp; Conditions URL:
                </dt>
                <dd>
                  <a
                    href="https://uchatsocial.pages.dev/terms"
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate('/terms');
                    }}
                    className={linkClass}
                  >
                    https://uchatsocial.pages.dev/terms
                  </a>
                </dd>
              </div>
            </dl>
          </section>

          {/* Bottom Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#0B2416]/10 pt-8">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#50685A] transition-colors duration-150 hover:text-[#0B1A13]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to UChat Home</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/terms')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E7A3D] transition-colors duration-150 hover:text-[#0B5C34]"
            >
              <span>Read Terms &amp; Conditions</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
