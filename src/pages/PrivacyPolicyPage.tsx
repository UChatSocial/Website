import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface PrivacyPolicyPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

const SECTIONS = [
  { id: 'introduction', number: '01', title: 'Introduction & Scope' },
  { id: 'information-collected', number: '02', title: 'Information We Collect' },
  {
    id: 'local-first-sync',
    number: '03',
    title: 'Local-First Storage & Temporary History Sync',
  },
  { id: 'permissions', number: '04', title: 'Permissions We Request' },
  { id: 'how-we-use', number: '05', title: 'How We Use Information' },
  {
    id: 'security-sessions',
    number: '06',
    title: 'Data Security & Session Management',
  },
  { id: 'controls-rights', number: '07', title: 'Your Privacy Controls & Rights' },
  { id: 'childrens-privacy', number: '08', title: "Children's Privacy" },
  {
    id: 'changes-contact',
    number: '09',
    title: 'Changes & Contact Information',
  },
] as const;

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
          Last Updated: November 27, 2026 <span aria-hidden="true">·</span>{' '}
          Applies to UChat Android, UChat Web, and uchat.app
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
          <section id="introduction" className="scroll-mt-24">
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              1. Introduction &amp; Scope
            </h2>
            <p className="mt-3">
              UChat (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) is built
              to provide fast, private, real-time messaging and peer-to-peer
              calling across Android and Desktop Web. This Privacy Policy
              explains what information we collect, how it is processed and
              stored, and the controls available to you when you use the UChat
              Android application, UChat Web (
              <span className="font-mono text-xs font-medium text-[#0B1A13]">
                web-uchat.pages.dev
              </span>
              ), and this official UChat website (collectively, the
              &quot;Services&quot;).
            </p>
            <p className="mt-3">
              By creating an account, linking a desktop session, or using any
              part of the Services, you acknowledge the data practices described
              in this Privacy Policy.
            </p>
          </section>

          <section
            id="information-collected"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              2. Information We Collect
            </h2>
            <p className="mt-3">
              We collect only the information needed to operate UChat reliably
              and securely:
            </p>
            <ul className="mt-4 space-y-3">
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  Account &amp; Profile Information:
                </strong>{' '}
                Your chosen{' '}
                <span className="font-mono text-xs font-medium text-[#0B1A13]">
                  @username
                </span>
                , display name, optional bio, optional profile avatar, and
                account authentication credentials. UChat is designed to let you
                connect using your{' '}
                <span className="font-mono text-xs font-medium text-[#0B1A13]">
                  @username
                </span>{' '}
                without exposing a phone number to other users.
              </li>
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  Messages, Channel Posts &amp; Media:
                </strong>{' '}
                Messages, replies, emoji reactions, starred items, broadcast
                channel announcements, voice notes, photos, videos, and
                documents you choose to transmit or upload so we can deliver
                them to your intended recipients or channel followers.
              </li>
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  WebRTC Call Signaling Metadata:
                </strong>{' '}
                When you initiate or answer an audio or video call, our servers
                relay technical WebRTC signaling data (such as session
                descriptions, ICE candidates, and call state timestamps) strictly
                to establish the low-latency peer-to-peer connection between
                UChat Android and UChat Web.
              </li>
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  Linked Device &amp; Session Metadata:
                </strong>{' '}
                When you pair UChat Web with UChat Android, we record minimal
                device metadata such as browser name, operating system family,
                session creation timestamp, and last active time so you can
                recognize and revoke linked sessions inside Android Settings.
              </li>
            </ul>
          </section>

          <section
            id="local-first-sync"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              3. Local-First Storage &amp; Temporary History Sync
            </h2>
            <p className="mt-3">
              UChat follows a local-first architecture. On Android, your chat
              history is stored locally on your device. On UChat Web, your
              synced conversations are cached directly inside your browser&apos;s
              local IndexedDB storage for instant loading without waiting on
              remote archives.
            </p>
            <p className="mt-3">
              When you link a new UChat Web browser via QR code or an
              8-character pairing code, UChat Android transfers your recent
              conversation history in temporary sync batches. As soon as your
              linked desktop browser writes a batch to local IndexedDB and sends
              an acknowledgment, those temporary sync chunks are automatically
              deleted from our relay servers. We do not force third-party cloud
              backups of your local conversation history.
            </p>
          </section>

          <section
            id="permissions"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              4. Permissions We Request
            </h2>
            <p className="mt-3">
              UChat requests device and browser permissions strictly when you
              trigger a feature that requires them:
            </p>
            <ul className="mt-4 space-y-3">
              <li>
                <strong className="font-semibold text-[#0B1A13]">Camera:</strong>{' '}
                Used solely for user-initiated video calls, capturing photos or
                videos you choose to send, and scanning QR codes to pair UChat
                Web.
              </li>
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  Microphone:
                </strong>{' '}
                Used strictly during user-initiated audio/video calls and while
                you actively record live waveform voice notes.
              </li>
              <li>
                <strong className="font-semibold text-[#0B1A13]">
                  Notifications:
                </strong>{' '}
                Requested only with your explicit opt-in so you can receive
                timely message and incoming call alerts. You may revoke any
                permission at any time through Android or browser system
                settings.
              </li>
            </ul>
          </section>

          <section
            id="how-we-use"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              5. How We Use Information
            </h2>
            <p className="mt-3">
              We use the information described above exclusively to:
            </p>
            <ul className="mt-4 space-y-2.5">
              <li>
                Deliver real-time messages, media attachments, broadcast channel
                updates, and WebRTC call signaling between your contacts and
                devices.
              </li>
              <li>
                Authenticate and synchronize your linked desktop web sessions
                with your primary Android device.
              </li>
              <li>
                Maintain service reliability, investigate technical issues,
                enforce our Acceptable Use Policy, and protect accounts against
                spam, fraud, or unauthorized access.
              </li>
            </ul>
            <p className="mt-4 font-semibold text-[#0B1A13]">
              We do not sell your personal data, rent contact graphs to data
              brokers, or serve targeted behavioral advertising inside UChat.
            </p>
          </section>

          <section
            id="security-sessions"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              6. Data Security &amp; Session Management
            </h2>
            <p className="mt-3">
              All communication between UChat clients and our servers is
              protected in transit using modern TLS encryption, and WebRTC media
              streams are encrypted using DTLS-SRTP. Persistent UChat Web
              sessions rely on encrypted custom session tokens tied to your
              primary Android account.
            </p>
            <p className="mt-3">
              You retain full control over every active session. From{' '}
              <span className="font-medium text-[#0B1A13]">
                UChat Android → Settings → Linked Devices
              </span>
              , you can review connected browsers and revoke any session
              immediately, invalidating its token and clearing local browser
              access on disconnect.
            </p>
          </section>

          <section
            id="controls-rights"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              7. Your Privacy Controls &amp; Rights
            </h2>
            <p className="mt-3">
              UChat puts direct privacy controls inside the app:
            </p>
            <ul className="mt-4 space-y-2.5">
              <li>
                Toggle{' '}
                <strong className="font-semibold text-[#0B1A13]">
                  Read Receipts
                </strong>{' '}
                on or off at any time.
              </li>
              <li>
                Toggle{' '}
                <strong className="font-semibold text-[#0B1A13]">
                  @username Discoverability
                </strong>{' '}
                to control whether other users can locate your account by
                handle.
              </li>
              <li>
                Edit or delete sent messages, leave broadcast channels, and
                unlink desktop sessions instantaneously.
              </li>
              <li>
                Clear local desktop IndexedDB data by logging out of UChat Web
                or clearing browser site storage.
              </li>
              <li>
                Request permanent account and associated server-side data
                deletion via in-app account controls or by contacting{' '}
                <a
                  href="mailto:services.uchat@gmail.com"
                  className="font-mono text-xs font-medium text-[#0E7A3D] hover:underline"
                >
                  services.uchat@gmail.com
                </a>
                . Depending on your jurisdiction, you may also exercise rights
                of access, correction, portability, or objection under
                applicable privacy laws.
              </li>
            </ul>
          </section>

          <section
            id="childrens-privacy"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              8. Children&apos;s Privacy
            </h2>
            <p className="mt-3">
              UChat is not directed to children under the age of 13 (or the
              applicable minimum age of digital consent in your country or
              region, such as 16 where required by local law). We do not
              knowingly collect personal information from anyone below the
              minimum age. If you believe an underage user has created an
              account, please contact{' '}
              <a
                href="mailto:services.uchat@gmail.com"
                className="font-mono text-xs font-medium text-[#0E7A3D] hover:underline"
              >
                services.uchat@gmail.com
              </a>{' '}
              so we can promptly investigate and delete the account.
            </p>
          </section>

          <section
            id="changes-contact"
            className="scroll-mt-24 border-t border-[#0B2416]/10 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-[#0B1A13]">
              9. Changes to This Privacy Policy &amp; Contact Information
            </h2>
            <p className="mt-3">
              We may update this Privacy Policy periodically to reflect new
              features, security improvements, or legal requirements. When we
              make material changes, we will update the &quot;Last Updated&quot;
              date at the top of this page and provide notice within UChat where
              appropriate.
            </p>
            <p className="mt-4">
              For questions, privacy requests, or security reports, contact the
              UChat Privacy Team at{' '}
              <a
                href="mailto:services.uchat@gmail.com"
                className="font-mono text-xs font-medium text-[#0E7A3D] hover:underline"
              >
                services.uchat@gmail.com
              </a>
              .
            </p>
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
