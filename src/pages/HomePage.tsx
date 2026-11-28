import { ArrowDown, ArrowRight, ArrowUpRight, Globe, Smartphone } from 'lucide-react';
import { HeroMockup } from '../components/HeroMockup';
import { PairingPreview } from '../components/PairingPreview';
import { UCHAT_WEB_URL } from '../components/Navbar';

interface HomePageProps {
  onNavigate: (path: string, hash?: string) => void;
}

const PRIVACY_PILLARS = [
  {
    title: 'Optional read receipts',
    detail:
      'Decide whether contacts see double-tick read confirmations. Toggle read receipts on or off anytime directly from your privacy settings.',
  },
  {
    title: '@username discoverability control',
    detail:
      'Connect without sharing a phone number. Disable public @username search whenever you prefer to keep your profile reachable only by existing contacts.',
  },
  {
    title: 'Local-first device storage',
    detail:
      'Messages are cached directly on your Android device and inside your desktop browser IndexedDB storage for instant opening and zero cloud waiting.',
  },
  {
    title: 'Ephemeral phone-to-web history sync',
    detail:
      'When linking a new desktop browser, temporary history batches transferred from Android are acknowledged and deleted from servers immediately after local storage.',
  },
  {
    title: 'No forced third-party cloud backups',
    detail:
      'Your conversation archive stays under your control—never pushed into mandatory third-party cloud drives or mined for ad targeting.',
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const handleScrollToPairing = () => {
    const element = document.getElementById('uchat-web');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#0B2416]/10 bg-[radial-gradient(ellipse_at_top_right,rgba(37,211,102,0.12),transparent_55%)]">
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Copy Column */}
            <div className="lg:col-span-5">
              <p className="font-mono text-xs tabular-nums text-[#0E7A3D]">
                Android &amp; Desktop Web <span aria-hidden="true">·</span>{' '}
                Local-First Messaging
              </p>

              <h1
                className="mt-5 font-extrabold tracking-tight text-[#0B1A13]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                  lineHeight: 1.08,
                }}
              >
                Private messaging. Instant across Android and Desktop.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#364D40] sm:text-[17px]">
                Connect by{' '}
                <span className="font-mono text-sm font-medium text-[#0B1A13]">
                  @username
                </span>{' '}
                without exposing your phone number. Enjoy local-first speed,
                peer-to-peer HD WebRTC audio and video calls, and effortless
                QR-linked access on desktop.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href={UCHAT_WEB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#25D366] px-6 py-3 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
                >
                  <span>Open UChat Web</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleScrollToPairing}
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#0B2416]/15 bg-white px-5 py-3 text-sm font-semibold text-[#0B1A13] transition-colors duration-150 hover:border-[#0E7A3D]/50 hover:text-[#0E7A3D]"
                >
                  <span>How Pairing Works</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#50685A]">
                <span>No phone number required</span>
                <span aria-hidden="true">·</span>
                <span>HD WebRTC Calls</span>
                <span aria-hidden="true">·</span>
                <span>Revocable Web Sessions</span>
              </div>
            </div>

            {/* Right Interactive Mockup Column */}
            <div className="lg:col-span-7">
              <HeroMockup />
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Section */}
      <section
        id="features"
        className="scroll-mt-20 border-b border-[#0B2416]/10 py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium text-[#0E7A3D]">
              Core Capabilities
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#0B1A13] sm:text-4xl">
              Built for speed, clarity, and everyday control.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#50685A]">
              Every part of UChat—from @username handles to local-first desktop
              sync—is engineered to feel instantaneous without compromising your
              privacy.
            </p>
          </div>

          {/* Asymmetric Bento Grid */}
          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-6">
            {/* 01. Connect by @username */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#0B2416]/10 bg-white p-7 md:col-span-4">
              <div>
                <span className="font-mono text-xs font-medium tabular-nums text-[#0E7A3D]">
                  01
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-[#0B1A13]">
                  Connect by @username
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#50685A]">
                  Find friends, start direct chats, and create groups using your
                  chosen{' '}
                  <span className="font-mono text-xs font-medium text-[#0B1A13]">
                    @username
                  </span>{' '}
                  without exposing your phone number. Toggle profile
                  discoverability on or off anytime.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#0B2416]/8 bg-[#F8FAF9] px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F7EC] font-mono text-xs font-semibold text-[#0E7A3D]">
                    @
                  </div>
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#0B1A13]">
                      @alex.k
                    </p>
                    <p className="text-xs text-[#50685A]">
                      Phone number hidden · Discoverability configurable
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-medium text-[#0E7A3D]">
                  Private Handle
                </span>
              </div>
            </article>

            {/* 02. Real-Time Messaging & Rich Media */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#0B2416]/10 bg-white p-7 md:col-span-2">
              <div>
                <span className="font-mono text-xs font-medium tabular-nums text-[#0E7A3D]">
                  02
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-[#0B1A13]">
                  Real-Time Messaging &amp; Rich Media
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#50685A]">
                  Instant messages, threaded replies, emoji reactions, message
                  editing and deletion, starred messages, photo, video, and
                  document sharing, plus live waveform voice notes.
                </p>
              </div>
            </article>

            {/* 03. Cross-Platform Audio & Video Calls */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#0B2416]/10 bg-white p-7 md:col-span-3">
              <div>
                <span className="font-mono text-xs font-medium tabular-nums text-[#0E7A3D]">
                  03
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-[#0B1A13]">
                  Cross-Platform Audio &amp; Video Calls
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#50685A]">
                  Low-latency peer-to-peer WebRTC voice and video calls
                  connecting UChat Android and UChat Web seamlessly—answer on
                  your phone or switch cleanly to your desktop browser.
                </p>
              </div>
            </article>

            {/* 04. Broadcast Channels */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#0B2416]/10 bg-white p-7 md:col-span-3">
              <div>
                <span className="font-mono text-xs font-medium tabular-nums text-[#0E7A3D]">
                  04
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-[#0B1A13]">
                  Broadcast Channels
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#50685A]">
                  Follow public channels for curated updates, or create your own
                  broadcast channel to share announcements, links, and rich
                  media with followers in a clean one-to-many feed.
                </p>
              </div>
            </article>

            {/* 05. Linked Devices & Local-First Speed */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#0B2416]/10 bg-white p-7 md:col-span-4">
              <div>
                <span className="font-mono text-xs font-medium tabular-nums text-[#0E7A3D]">
                  05
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-[#0B1A13]">
                  Linked Devices &amp; Local-First Speed
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#50685A]">
                  Scan a QR code or enter an 8-character pairing code from UChat
                  Android to link UChat Web. Your chat history syncs directly
                  into your browser&apos;s local storage for instant loading and
                  stays under your control.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#0B2416]/8 bg-[#F8FAF9] px-4 py-3.5">
                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className="text-[#50685A]">Pairing Code</span>
                  <span className="tabular-nums font-semibold tracking-wider text-[#0B1A13]">
                    K8M4-9P2X
                  </span>
                </div>
                <span className="font-mono text-xs text-[#50685A]">
                  Android → IndexedDB Cache
                </span>
              </div>
            </article>

            {/* 06. Full Session Control */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#0B2416]/10 bg-white p-7 md:col-span-2">
              <div>
                <span className="font-mono text-xs font-medium tabular-nums text-[#0E7A3D]">
                  06
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-[#0B1A13]">
                  Full Session Control
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#50685A]">
                  Encrypted persistent web sessions remain tied to your mobile
                  device and can be inspected or revoked immediately anytime
                  from Android{' '}
                  <span className="font-medium text-[#0B1A13]">
                    Settings → Linked Devices
                  </span>
                  .
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* How UChat Web Works — 3-Step Pairing Section */}
      <section
        id="uchat-web"
        className="scroll-mt-20 border-b border-[#0B2416]/10 bg-[#F1F6F3] py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Left 3-Step Guide */}
            <div className="lg:col-span-6">
              <p className="font-mono text-xs font-medium text-[#0E7A3D]">
                How UChat Web Works
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#0B1A13] sm:text-4xl">
                Pair Android with Desktop Web in seconds.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#364D40]">
                No desktop passwords to remember. Pair your desktop browser
                directly from UChat Android using a QR scan or an 8-character
                code.
              </p>

              <ol className="mt-10 divide-y divide-[#0B2416]/10 border-y border-[#0B2416]/10">
                <li className="flex gap-5 py-6">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#0E7A3D]">
                    01.
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#0B1A13]">
                      Open UChat Web on your desktop browser
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#50685A]">
                      Visit{' '}
                      <a
                        href={UCHAT_WEB_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs font-medium text-[#0E7A3D] underline decoration-[#0E7A3D]/40 underline-offset-4 transition-colors duration-150 hover:text-[#0B5C34]"
                      >
                        web-uchat.pages.dev
                      </a>{' '}
                      in Chrome, Edge, Firefox, or Safari on Windows, macOS, or
                      Linux.
                    </p>
                  </div>
                </li>

                <li className="flex gap-5 py-6">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#0E7A3D]">
                    02.
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#0B1A13]">
                      Open Linked Devices on UChat Android
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#50685A]">
                      On your Android phone, open UChat and navigate to{' '}
                      <span className="font-medium text-[#0B1A13]">
                        Settings → Linked Devices → Link a Device
                      </span>
                      .
                    </p>
                  </div>
                </li>

                <li className="flex gap-5 py-6">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#0E7A3D]">
                    03.
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#0B1A13]">
                      Scan the QR code or enter the pairing code
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#50685A]">
                      Point your camera at the screen or type the 8-character
                      code to sync your chats and start sending messages or
                      placing HD calls instantly.
                    </p>
                  </div>
                </li>
              </ol>

              <div className="mt-8">
                <a
                  href={UCHAT_WEB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
                >
                  <span>Launch UChat Web</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Right Interactive Pairing Preview */}
            <div className="lg:col-span-6 lg:pt-12">
              <PairingPreview />
            </div>
          </div>
        </div>
      </section>

      {/* Privacy & Architecture Highlight Section */}
      <section
        id="privacy-architecture"
        className="scroll-mt-20 border-b border-[#0B2416]/10 py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs font-medium text-[#0E7A3D]">
                Privacy &amp; Architecture
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#0B1A13] sm:text-4xl">
                Designed so your conversations stay yours.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#50685A]">
                UChat minimizes server retention by design. Your chat history
                lives locally on your devices, temporary sync chunks are wiped
                after delivery, and every privacy preference is straightforward
                to adjust.
              </p>

              <div className="mt-8 flex flex-col items-start gap-3">
                <a
                  href="/privacy"
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate('/privacy');
                  }}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E7A3D] transition-colors duration-150 hover:text-[#0B5C34]"
                >
                  <span>Read Full Privacy Policy</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="/terms"
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate('/terms');
                  }}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#0B1A13] transition-colors duration-150 hover:text-[#0E7A3D]"
                >
                  <span>Read Terms &amp; Conditions</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <dl className="divide-y divide-[#0B2416]/10 border-y border-[#0B2416]/10">
                {PRIVACY_PILLARS.map((pillar, idx) => (
                  <div
                    key={pillar.title}
                    className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                  >
                    <dt className="flex items-baseline gap-3 sm:col-span-5">
                      <span className="font-mono text-xs tabular-nums text-[#50685A]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-semibold text-[#0B1A13]">
                        {pillar.title}
                      </span>
                    </dt>
                    <dd className="text-sm leading-relaxed text-[#50685A] sm:col-span-7">
                      {pillar.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Availability Section */}
      <section id="platforms" className="scroll-mt-20 py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium text-[#0E7A3D]">
              Platform Availability
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#0B1A13] sm:text-4xl">
              Built for Android and Desktop Web.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#50685A]">
              Use UChat on Android as your primary device and link any modern
              desktop browser seamlessly through UChat Web.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
            {/* Card 1: UChat for Android (No Download Button) */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#0B2416]/10 bg-white p-8">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#17B274]/25 bg-[#E8F7EE] text-[#0E7A3D]">
                    <Smartphone className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-medium text-[#0E7A3D]">
                    Primary Mobile App
                  </span>
                </div>

                <h3 className="mt-6 text-2xl font-bold tracking-tight text-[#0B1A13]">
                  UChat for Android
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#50685A]">
                  The native UChat mobile app anchors your account. Register
                  your{' '}
                  <span className="font-mono text-xs font-medium text-[#0B1A13]">
                    @username
                  </span>
                  , manage privacy preferences, place HD WebRTC calls, follow
                  broadcast channels, and authorize linked desktop sessions.
                </p>

                <dl className="mt-6 space-y-2 border-t border-[#0B2416]/10 pt-5 font-mono text-xs">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#50685A]">Requirements</dt>
                    <dd className="tabular-nums text-[#0B1A13]">
                      Android 8.0 (Oreo) or newer
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#50685A]">Desktop Linking</dt>
                    <dd className="text-[#0B1A13]">
                      QR Scan &amp; 8-Character Code
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 border-t border-[#0B2416]/8 pt-5 text-xs leading-relaxed text-[#50685A]">
                Open UChat on your Android device and go to{' '}
                <span className="font-medium text-[#0B1A13]">
                  Settings → Linked Devices
                </span>{' '}
                to connect your desktop browser.
              </div>
            </div>

            {/* Card 2: UChat Web for Desktop */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#17B274]/30 bg-white p-8">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#0B2416]/12 bg-[#F4F8F6] text-[#0B1A13]">
                    <Globe className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs text-[#50685A]">
                    Browser &amp; Installable PWA
                  </span>
                </div>

                <h3 className="mt-6 text-2xl font-bold tracking-tight text-[#0B1A13]">
                  UChat Web for Desktop
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#50685A]">
                  Full-speed desktop messaging directly in your browser or
                  installed as a lightweight desktop PWA. Syncs locally into
                  IndexedDB and pairs cleanly via QR or an 8-character code from
                  UChat Android.
                </p>

                <dl className="mt-6 space-y-2 border-t border-[#0B2416]/10 pt-5 font-mono text-xs">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#50685A]">Requirement</dt>
                    <dd className="text-[#0B1A13]">
                      Desktop browser (Chrome, Edge, Firefox, Safari)
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#50685A]">Official URL</dt>
                    <dd className="font-medium text-[#0E7A3D]">
                      web-uchat.pages.dev
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8">
                <a
                  href={UCHAT_WEB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#25D366] px-6 py-3 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
                >
                  <span>Open UChat Web</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
