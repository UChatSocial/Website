import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface TermsPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

const SECTIONS = [
  { id: 'acceptance', number: '01', title: 'Acceptance of Terms' },
  {
    id: 'eligibility-accounts',
    number: '02',
    title: 'Eligibility & Account Registration',
  },
  { id: 'acceptable-use', number: '03', title: 'Acceptable Use Policy' },
  { id: 'user-content', number: '04', title: 'User Content & Channels' },
  {
    id: 'linked-devices',
    number: '05',
    title: 'Linked Devices & UChat Web Usage',
  },
  { id: 'availability', number: '06', title: 'Service Availability & Updates' },
  { id: 'intellectual-property', number: '07', title: 'Intellectual Property' },
  { id: 'termination', number: '08', title: 'Termination & Suspension' },
  {
    id: 'liability',
    number: '09',
    title: 'Disclaimers & Limitation of Liability',
  },
  {
    id: 'governing-law-contact',
    number: '10',
    title: 'Governing Law, Changes & Contact',
  },
] as const;

export function TermsPage({ onNavigate }: TermsPageProps) {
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
      {/* Editorial Header */}
      <div className="border-b border-[#E9F2EC]/8 pb-10">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#8AA796] transition-colors duration-150 hover:text-[#25D366]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Terms &amp; Conditions
        </h1>

        <p className="mt-4 font-mono text-xs tabular-nums text-[#8AA796]">
          Last Updated: November 27, 2026 <span aria-hidden="true">·</span>{' '}
          Applies to UChat Android, UChat Web, and uchat.app
        </p>
      </div>

      {/* Editorial 2-Column Layout with Sticky Table of Contents */}
      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <nav
            aria-label="Terms and Conditions Table of Contents"
            className="lg:sticky lg:top-24"
          >
            <p className="font-mono text-xs text-[#25D366]">On this page</p>
            <ul className="mt-4 space-y-1 border-l border-[#E9F2EC]/10 pl-4">
              {SECTIONS.map((section) => {
                const isActive = activeId === section.id;
                return (
                  <li key={section.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(section.id)}
                      className={`flex w-full items-baseline gap-2.5 py-1.5 text-left text-sm transition-colors duration-150 ${
                        isActive
                          ? 'font-semibold text-white'
                          : 'text-[#8AA796] hover:text-[#E9F2EC]'
                      }`}
                    >
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isActive ? 'text-[#25D366]' : 'text-[#8AA796]/70'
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

        <article className="max-w-3xl space-y-12 text-[15px] leading-relaxed text-[#E9F2EC]/90 lg:col-span-8">
          <section id="acceptance" className="scroll-mt-24">
            <h2 className="text-xl font-bold tracking-tight text-white">
              1. Acceptance of Terms
            </h2>
            <p className="mt-3 text-[#8AA796]">
              These Terms &amp; Conditions (&quot;Terms&quot;) govern your
              access to and use of the UChat Android application, UChat Web (
              <span className="font-mono text-xs text-[#E9F2EC]">
                web-uchat.pages.dev
              </span>
              ), and this website (collectively, the &quot;Services&quot;). By
              downloading, installing, linking a device, or using UChat, you
              agree to be bound by these Terms and our{' '}
              <a
                href="/privacy"
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate('/privacy');
                }}
                className="text-[#25D366] hover:underline"
              >
                Privacy Policy
              </a>
              . If you do not agree to these Terms, please do not use the
              Services.
            </p>
          </section>

          <section
            id="eligibility-accounts"
            className="scroll-mt-24 border-t border-[#E9F2EC]/8 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-white">
              2. Eligibility &amp; Account Registration
            </h2>
            <p className="mt-3 text-[#8AA796]">
              You must be at least 13 years old (or the minimum legal age of
              digital consent in your jurisdiction) to register and use UChat.
            </p>
            <ul className="mt-4 space-y-2.5 text-[#8AA796]">
              <li>
                <strong className="font-semibold text-white">
                  @username Ownership:
                </strong>{' '}
                Your{' '}
                <span className="font-mono text-xs text-[#E9F2EC]">
                  @username
                </span>{' '}
                is assigned on a first-come basis for active personal or
                organizational use. You may not squat, trade, or register
                handles solely to impersonate another person, brand, or entity.
              </li>
              <li>
                <strong className="font-semibold text-white">
                  Account &amp; Device Security:
                </strong>{' '}
                You are responsible for safeguarding your account credentials,
                your primary Android device, and any pairing codes or QR scans
                used to authorize linked sessions.
              </li>
            </ul>
          </section>

          <section
            id="acceptable-use"
            className="scroll-mt-24 border-t border-[#E9F2EC]/8 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-white">
              3. Acceptable Use Policy
            </h2>
            <p className="mt-3 text-[#8AA796]">
              You agree to use UChat lawfully and respectfully. You must not use
              the Services to:
            </p>
            <ul className="mt-4 space-y-2.5 text-[#8AA796]">
              <li>
                Send unsolicited bulk messages, spam, phishing links, or
                deceptive commercial solicitations.
              </li>
              <li>
                Harass, threaten, stalk, defame, or incite violence or hatred
                against any individual or group.
              </li>
              <li>
                Distribute illegal content, non-consensual intimate imagery,
                child sexual exploitation material, or content infringing third-
                party intellectual property rights.
              </li>
              <li>
                Impersonate UChat staff, another user, or an organization in a
                misleading manner.
              </li>
              <li>
                Upload malware, spyware, or exploit payloads, perform automated
                scraping or handle harvesting, or attempt to probe, overload, or
                disrupt UChat servers, databases, or WebRTC signaling
                infrastructure.
              </li>
            </ul>
          </section>

          <section
            id="user-content"
            className="scroll-mt-24 border-t border-[#E9F2EC]/8 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-white">
              4. User Content &amp; Channels
            </h2>
            <p className="mt-3 text-[#8AA796]">
              You retain full ownership of the messages, voice notes, photos,
              videos, documents, and broadcast channel posts (&quot;User
              Content&quot;) you create or share through UChat.
            </p>
            <p className="mt-3 text-[#8AA796]">
              To operate the Services, you grant UChat a limited, non-exclusive,
              royalty-free, worldwide license solely to process, transmit,
              format, and display your User Content to the recipients, groups,
              or channel followers you direct. If you operate a public Broadcast
              Channel, you are solely responsible for ensuring your channel
              posts comply with applicable laws and our Acceptable Use Policy.
            </p>
          </section>

          <section
            id="linked-devices"
            className="scroll-mt-24 border-t border-[#E9F2EC]/8 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-white">
              5. Linked Devices &amp; UChat Web Usage
            </h2>
            <p className="mt-3 text-[#8AA796]">
              UChat Web is designed for modern desktop browsers and pairs with
              your primary UChat Android installation via QR code or an
              8-character pairing code. Because UChat Web caches synced
              conversations locally in your browser&apos;s IndexedDB for instant
              speed, you should avoid leaving persistent linked sessions active
              on shared or public computers.
            </p>
            <p className="mt-3 text-[#8AA796]">
              You are responsible for reviewing your active sessions and
              promptly revoking unrecognized or unused browsers via{' '}
              <span className="text-[#E9F2EC]">
                Android Settings → Linked Devices
              </span>
              .
            </p>
          </section>

          <section
            id="availability"
            className="scroll-mt-24 border-t border-[#E9F2EC]/8 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-white">
              6. Service Availability &amp; Updates
            </h2>
            <p className="mt-3 text-[#8AA796]">
              UChat is provided on an &quot;as is&quot; and &quot;as
              available&quot; basis. While we strive for fast, reliable message
              delivery and HD WebRTC call connectivity, uninterrupted
              availability cannot be guaranteed across all networks and devices.
              We reserve the right to release updates, perform maintenance,
              modify features, or discontinue parts of the Services at any time.
            </p>
          </section>

          <section
            id="intellectual-property"
            className="scroll-mt-24 border-t border-[#E9F2EC]/8 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-white">
              7. Intellectual Property
            </h2>
            <p className="mt-3 text-[#8AA796]">
              The UChat name, official UChat logo, visual design, interface
              elements, and underlying software code are owned by UChat and
              protected by applicable copyright, trademark, and intellectual
              property laws. Subject to these Terms, we grant you a personal,
              non-transferable, revocable license to use our official Android
              and Web applications for their intended purpose.
            </p>
          </section>

          <section
            id="termination"
            className="scroll-mt-24 border-t border-[#E9F2EC]/8 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-white">
              8. Termination &amp; Suspension
            </h2>
            <p className="mt-3 text-[#8AA796]">
              You may stop using UChat, unlink your devices, or delete your
              account at any time. We reserve the right to suspend or terminate
              accounts, restrict broadcast channels, or revoke access without
              prior notice if we reasonably determine that an account violates
              these Terms, engages in abuse, or poses a security risk to other
              users or our infrastructure.
            </p>
          </section>

          <section
            id="liability"
            className="scroll-mt-24 border-t border-[#E9F2EC]/8 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-white">
              9. Disclaimers &amp; Limitation of Liability
            </h2>
            <p className="mt-3 text-[#8AA796]">
              To the fullest extent permitted by applicable law, UChat disclaims
              all warranties, express or implied, including implied warranties
              of merchantability, fitness for a particular purpose, and
              non-infringement. UChat is not intended for emergency calling or
              life-safety communications.
            </p>
            <p className="mt-3 text-[#8AA796]">
              To the maximum extent permitted by law, UChat and its contributors
              shall not be liable for any indirect, incidental, special,
              consequential, or punitive damages, or any loss of data, profits,
              or goodwill arising out of or related to your use of—or inability
              to use—the Services.
            </p>
          </section>

          <section
            id="governing-law-contact"
            className="scroll-mt-24 border-t border-[#E9F2EC]/8 pt-10"
          >
            <h2 className="text-xl font-bold tracking-tight text-white">
              10. Governing Law, Changes to Terms &amp; Contact Information
            </h2>
            <p className="mt-3 text-[#8AA796]">
              These Terms are governed by applicable laws without regard to
              conflict-of-law principles, subject to mandatory consumer
              protections in your jurisdiction. We may revise these Terms from
              time to time; continued use of UChat after revised Terms take
              effect constitutes acceptance of the updated Terms.
            </p>
            <p className="mt-4 text-[#8AA796]">
              If you have questions about these Terms or wish to report abuse,
              contact us at{' '}
              <a
                href="mailto:support@uchat.app"
                className="font-mono text-xs text-[#25D366] hover:underline"
              >
                support@uchat.app
              </a>
              .
            </p>
          </section>

          {/* Bottom Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E9F2EC]/8 pt-8">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#8AA796] transition-colors duration-150 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to UChat Home</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/privacy')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#25D366] transition-colors duration-150 hover:text-[#20BD5A]"
            >
              <span>Read Privacy Policy</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
