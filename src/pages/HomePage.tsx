import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Download,
  Globe,
  Smartphone,
} from 'lucide-react';
import { HeroMockup } from '../components/HeroMockup';
import { PairingPreview } from '../components/PairingPreview';
import { UCHAT_WEB_URL } from '../components/Navbar';
import { AndroidDownloadModal } from '../components/AndroidDownloadModal';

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
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);

  const handleScrollToDownload = () => {
    const element = document.getElementById('download');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E9F2EC]/8 bg-[radial-gradient(ellipse_at_top_right,rgba(37,211,102,0.08),transparent_55%)]">
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Copy Column */}
            <div className="lg:col-span-5">
              <p className="font-mono text-xs tabular-nums text-[#8AA796]">
                Android &amp; Desktop Web <span aria-hidden="true">·</span>{' '}
                Local-First Messaging
              </p>

              <h1
                className="mt-5 font-extrabold tracking-tight text-white"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                  lineHeight: 1.08,
                }}
              >
                Private messaging. Instant across Android and Desktop.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#8AA796] sm:text-[17px]">
                Connect by{' '}
                <span className="font-mono text-sm text-[#E9F2EC]">
                  @username
                </span>{' '}
                without exposing your phone number. Enjoy local-first speed,
                peer-to-peer HD WebRTC audio and video calls, and effortless
                QR-linked access on desktop.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={handleScrollToDownload}
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#25D366] px-6 py-3 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
                >
                  <span>Download for Android</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href={UCHAT_WEB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#E9F2EC]/15 bg-[#0D1612] px-5 py-3 text-sm font-semibold text-[#E9F2EC] transition-colors duration-150 hover:border-[#25D366]/45 hover:text-white"
                >
                  <span>Open UChat Web</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#8AA796]">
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
        className="scroll-mt-20 border-b border-[#E9F2EC]/8 py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[#25D366]">Core Capabilities</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Built for speed, clarity, and everyday control.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#8AA796]">
              Every part of UChat—from @username handles to local-first desktop
              sync—is engineered to feel instantaneous without compromising your
              privacy.
            </p>
          </div>

          {/* Asymmetric Bento Grid */}
          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-6">
            {/* 01. Connect by @username */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#E9F2EC]/10 bg-[#0D1612] p-7 md:col-span-4">
              <div>
                <span className="font-mono text-xs tabular-nums text-[#25D366]">
                  01
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-white">
                  Connect by @username
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8AA796]">
                  Find friends, start direct chats, and create groups using your
                  chosen{' '}
                  <span className="font-mono text-xs text-[#E9F2EC]">
                    @username
                  </span>{' '}
                  without exposing your phone number. Toggle profile
                  discoverability on or off anytime.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E9F2EC]/8 bg-[#08100C] px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B2416] font-mono text-xs font-semibold text-[#25D366]">
                    @
                  </div>
                  <div>
                    <p className="font-mono text-sm font-medium text-white">
                      @alex.k
                    </p>
                    <p className="text-xs text-[#8AA796]">
                      Phone number hidden · Discoverability configurable
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs text-[#25D366]">
                  Private Handle
                </span>
              </div>
            </article>

            {/* 02. Real-Time Messaging & Rich Media */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#E9F2EC]/10 bg-[#0D1612] p-7 md:col-span-2">
              <div>
                <span className="font-mono text-xs tabular-nums text-[#25D366]">
                  02
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-white">
                  Real-Time Messaging &amp; Rich Media
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#8AA796]">
                  Instant messages, threaded replies, emoji reactions, message
                  editing and deletion, starred messages, photo, video, and
                  document sharing, plus live waveform voice notes.
                </p>
              </div>
            </article>

            {/* 03. Cross-Platform Audio & Video Calls */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#E9F2EC]/10 bg-[#0D1612] p-7 md:col-span-3">
              <div>
                <span className="font-mono text-xs tabular-nums text-[#25D366]">
                  03
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-white">
                  Cross-Platform Audio &amp; Video Calls
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#8AA796]">
                  Low-latency peer-to-peer WebRTC voice and video calls
                  connecting UChat Android and UChat Web seamlessly—answer on
                  your phone or switch cleanly to your desktop browser.
                </p>
              </div>
            </article>

            {/* 04. Broadcast Channels */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#E9F2EC]/10 bg-[#0D1612] p-7 md:col-span-3">
              <div>
                <span className="font-mono text-xs tabular-nums text-[#25D366]">
                  04
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-white">
                  Broadcast Channels
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#8AA796]">
                  Follow public channels for curated updates, or create your own
                  broadcast channel to share announcements, links, and rich
                  media with followers in a clean one-to-many feed.
                </p>
              </div>
            </article>

            {/* 05. Linked Devices & Local-First Speed */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#E9F2EC]/10 bg-[#0D1612] p-7 md:col-span-4">
              <div>
                <span className="font-mono text-xs tabular-nums text-[#25D366]">
                  05
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-white">
                  Linked Devices &amp; Local-First Speed
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8AA796]">
                  Scan a QR code or enter an 8-character pairing code from UChat
                  Android to link UChat Web. Your chat history syncs directly
                  into your browser&apos;s local storage for instant loading and
                  stays under your control.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E9F2EC]/8 bg-[#08100C] px-4 py-3.5">
                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className="text-[#8AA796]">Pairing Code</span>
                  <span className="tabular-nums font-semibold tracking-wider text-white">
                    K8M4-9P2X
                  </span>
                </div>
                <span className="font-mono text-xs text-[#8AA796]">
                  Android → IndexedDB Cache
                </span>
              </div>
            </article>

            {/* 06. Full Session Control */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#E9F2EC]/10 bg-[#0D1612] p-7 md:col-span-2">
              <div>
                <span className="font-mono text-xs tabular-nums text-[#25D366]">
                  06
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-white">
                  Full Session Control
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#8AA796]">
                  Encrypted persistent web sessions remain tied to your mobile
                  device and can be inspected or revoked immediately anytime
                  from Android{' '}
                  <span className="text-[#E9F2EC]">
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
        className="scroll-mt-20 border-b border-[#E9F2EC]/8 bg-[#0A130F]/50 py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Left 3-Step Guide */}
            <div className="lg:col-span-6">
              <p className="font-mono text-xs text-[#25D366]">
                How UChat Web Works
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Pair Android with Desktop Web in seconds.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#8AA796]">
                No desktop passwords to remember. Pair your desktop browser
                directly from UChat Android using a QR scan or an 8-character
                code.
              </p>

              <ol className="mt-10 divide-y divide-[#E9F2EC]/8 border-y border-[#E9F2EC]/8">
                <li className="flex gap-5 py-6">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#25D366]">
                    01.
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      Open UChat Web on your desktop browser
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#8AA796]">
                      Visit{' '}
                      <a
                        href={UCHAT_WEB_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs text-[#25D366] underline decoration-[#25D366]/40 underline-offset-4 transition-colors duration-150 hover:text-[#20BD5A]"
                      >
                        web-uchat.pages.dev
                      </a>{' '}
                      in Chrome, Edge, Firefox, or Safari on Windows, macOS, or
                      Linux.
                    </p>
                  </div>
                </li>

                <li className="flex gap-5 py-6">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#25D366]">
                    02.
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      Open Linked Devices on UChat Android
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#8AA796]">
                      On your Android phone, open UChat and navigate to{' '}
                      <span className="text-[#E9F2EC]">
                        Settings → Linked Devices → Link a Device
                      </span>
                      .
                    </p>
                  </div>
                </li>

                <li className="flex gap-5 py-6">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#25D366]">
                    03.
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      Scan the QR code or enter the pairing code
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#8AA796]">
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
        className="scroll-mt-20 border-b border-[#E9F2EC]/8 py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs text-[#25D366]">
                Privacy &amp; Architecture
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Designed so your conversations stay yours.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#8AA796]">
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
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#25D366] transition-colors duration-150 hover:text-[#20BD5A]"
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
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#E9F2EC] transition-colors duration-150 hover:text-[#25D366]"
                >
                  <span>Read Terms &amp; Conditions</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <dl className="divide-y divide-[#E9F2EC]/8 border-y border-[#E9F2EC]/8">
                {PRIVACY_PILLARS.map((pillar, idx) => (
                  <div
                    key={pillar.title}
                    className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                  >
                    <dt className="flex items-baseline gap-3 sm:col-span-5">
                      <span className="font-mono text-xs tabular-nums text-[#8AA796]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-semibold text-white">
                        {pillar.title}
                      </span>
                    </dt>
                    <dd className="text-sm leading-relaxed text-[#8AA796] sm:col-span-7">
                      {pillar.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Download & Platform Availability Section */}
      <section id="download" className="scroll-mt-20 py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[#25D366]">
              Download &amp; Platforms
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Get UChat on Android and Desktop.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#8AA796]">
              Start on UChat for Android as your primary device, then link any
              modern desktop browser through UChat Web.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
            {/* Card 1: UChat for Android */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#25D366]/25 bg-[#0D1612] p-8">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#25D366]/25 bg-[#0B2416] text-[#25D366]">
                    <Smartphone className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs text-[#25D366]">
                    Primary Mobile App
                  </span>
                </div>

                <h3 className="mt-6 text-2xl font-bold tracking-tight text-white">
                  UChat for Android
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#8AA796]">
                  The complete native UChat experience. Register your{' '}
                  <span className="font-mono text-xs text-[#E9F2EC]">
                    @username
                  </span>
                  , manage privacy controls, place HD WebRTC calls, follow
                  broadcast channels, and authorize linked desktop sessions.
                </p>

                <dl className="mt-6 space-y-2 border-t border-[#E9F2EC]/8 pt-5 font-mono text-xs">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#8AA796]">Requirements</dt>
                    <dd className="tabular-nums text-[#E9F2EC]">
                      Android 8.0 (Oreo) or newer
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#8AA796]">Distribution</dt>
                    <dd className="text-[#E9F2EC]">Direct Signed APK</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => setDownloadModalOpen(true)}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#25D366] px-6 py-3 text-sm font-semibold text-[#06140C] transition-colors duration-150 hover:bg-[#20BD5A]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download for Android</span>
                </button>
              </div>
            </div>

            {/* Card 2: UChat Web for Desktop */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#E9F2EC]/10 bg-[#0D1612] p-8">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E9F2EC]/12 bg-[#08100C] text-[#E9F2EC]">
                    <Globe className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs text-[#8AA796]">
                    Browser &amp; Installable PWA
                  </span>
                </div>

                <h3 className="mt-6 text-2xl font-bold tracking-tight text-white">
                  UChat Web for Desktop
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#8AA796]">
                  Full-speed desktop messaging directly in your browser or
                  installed as a lightweight desktop PWA. Syncs locally into
                  IndexedDB and pairs cleanly via QR or an 8-character code from
                  UChat Android.
                </p>

                <dl className="mt-6 space-y-2 border-t border-[#E9F2EC]/8 pt-5 font-mono text-xs">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#8AA796]">Requirement</dt>
                    <dd className="text-[#E9F2EC]">
                      Desktop browser (Chrome, Edge, Firefox, Safari)
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#8AA796]">Official URL</dt>
                    <dd className="text-[#25D366]">web-uchat.pages.dev</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8">
                <a
                  href={UCHAT_WEB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#E9F2EC]/15 bg-[#08100C] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:border-[#25D366]/50 hover:text-[#25D366]"
                >
                  <span>Open UChat Web</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AndroidDownloadModal
        isOpen={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
      />
    </>
  );
}
