import { Lock, Mail, ShieldCheck, Trash2 } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { FinalCTA } from '../sections/FinalCTA';

const SUMMARY = [
  'We only ask for the details needed to run your IPO tracker.',
  'Your password is stored as a one-way hash, never as plain text.',
  'We never sell your personal data.',
  'You can use the dashboard as a guest without creating an account.',
  'You can request deletion of your account and saved IPO book at any time.',
];

const PRIVACY_SECTIONS = [
  {
    title: '1. Information we collect',
    body: [
      'Account details: your name, email address and a password. Passwords are hashed with bcrypt before storage and are never visible to us.',
      'Profile preferences: your default market filter, category filter and, only if you choose to add it, your PAN. The PAN is used for allotment checks and is never shared publicly.',
      'IPO book data: the IPOs you mark as applied, lots applied, issue price, allotment status and any notes you add.',
      'Local browser data: a sign-in token and small interface preferences are stored in your browser localStorage so you stay signed in.',
    ],
  },
  {
    title: '2. How we use your information',
    body: [
      'To create and secure your account, keep you signed in and remember your dashboard preferences.',
      'To sync your IPO book, calculate estimated gains and show your application history.',
      'To check allotment status with registrar portals when you ask us to, and to send optional email alerts.',
      'To keep the product reliable, fix errors and understand which features are useful. We do not build advertising profiles.',
    ],
  },
  {
    title: '3. When information is shared',
    body: [
      'Allotment checks: when you request a check, your PAN and the relevant IPO details are sent to the registrar portal for that issue (for example KFintech, Link Intime or Bigshare).',
      'Email alerts: if you enable them, your email address is passed to our email delivery provider so the alert can be sent.',
      'Legal requirements: we may disclose information if required by law or to protect the safety and rights of users.',
      'We do not sell, rent or trade your personal data.',
    ],
  },
  {
    title: '4. Storage and security',
    body: [
      'Account and IPO book records are stored in our application database. Access is limited to the systems that need it.',
      'Passwords are hashed, and sign-in sessions use signed tokens that expire.',
      'No payment information is collected because IPOX does not process payments.',
      'No online service can promise perfect security, but we take reasonable technical and organisational steps to protect your data.',
    ],
  },
  {
    title: '5. Your choices and rights',
    body: [
      'You can update your name, preferences and PAN from Settings at any time.',
      'You can clear your local session by signing out, or remove browser data from your device.',
      'You can ask us to delete your account and saved IPO book by contacting us. We will action verified requests within a reasonable period.',
      'You can use the dashboard as a guest. Guest data stays in your browser unless you create an account.',
    ],
  },
  {
    title: '6. Cookies and local storage',
    body: [
      'We use browser local storage for your sign-in token and interface settings. We do not use advertising cookies.',
      'Clearing your browser storage signs you out and resets local preferences.',
    ],
  },
  {
    title: '7. Changes and contact',
    body: [
      'We may update this policy as the product changes. The latest version will always be available on this page.',
      'For privacy questions or deletion requests, contact us through the About page.',
    ],
  },
];

const TERMS_SECTIONS = [
  {
    title: 'Using IPOX',
    body: 'IPOX is an information and tracking tool for Indian IPOs. You are responsible for the accuracy of the information you enter and for keeping your login details secure. Do not use the service for unlawful activity or to interfere with other users.',
  },
  {
    title: 'No investment advice',
    body: 'Nothing on IPOX is investment advice, a recommendation or an offer to buy or sell securities. Estimated growth percentage, estimated listing prices, subscription figures and allotment probabilities are indicators only. Always read the official offer documents and consult a qualified adviser before investing.',
  },
  {
    title: 'Data accuracy',
    body: 'IPO details are collected from public sources and may be delayed, incomplete or incorrect. Estimated growth percentage is an unofficial grey-market indicator. Verify every detail with the exchange, registrar or official offer document before acting on it.',
  },
  {
    title: 'Availability',
    body: 'We aim to keep the service available but do not guarantee uninterrupted access. Features may change, and third-party registrar or email services may occasionally be unavailable.',
  },
  {
    title: 'Accounts and termination',
    body: 'You may stop using IPOX at any time. We may suspend accounts that abuse the service or breach these terms.',
  },
];

const RISK_POINTS = [
  {
    title: 'IPOs can lose money',
    body: 'A listing price can be below the issue price. Estimated gains based on estimated growth are not realised gains.',
  },
  {
    title: 'Estimated growth is unofficial',
    body: 'Grey-market premium is an informal indicator collected from market participants. It can be inaccurate, manipulated or unavailable, and it can change quickly.',
  },
  {
    title: 'Allotment is not guaranteed',
    body: 'When an IPO is oversubscribed, allotment is decided by a lottery draw. Applying for more lots does not improve your chance in the retail category.',
  },
  {
    title: 'Listing price may differ',
    body: 'Actual listing performance depends on markets, demand and factors outside anyone’s control. Past or estimated performance is not a promise of future results.',
  },
];

function SectionBlock({
  id,
  title,
  sections,
}: {
  id: string;
  title: string;
  sections: { title: string; body: string | string[] }[];
}) {
  return (
    <section id={id} className="page-section scroll-mt-24" aria-label={title}>
      <div className="gmp-container">
        <SectionHeading kicker="Legal" title={title} />
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {sections.map((section, index) => (
            <Reveal key={section.title} delay={index * 0.04} className="light-card p-5">
              <h3 className="text-[15px] font-medium tracking-[-.02em]">{section.title}</h3>
              {Array.isArray(section.body) ? (
                <ul className="mt-3 space-y-2">
                  {section.body.map((line) => (
                    <li
                      key={line}
                      className="flex gap-2 text-[12px] leading-relaxed"
                      style={{ color: '#4A5750' }}
                    >
                      <span aria-hidden="true" style={{ color: '#4C7A1E' }}>
                        •
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-[12px] leading-relaxed" style={{ color: '#4A5750' }}>
                  {section.body}
                </p>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal · Privacy & terms"
        title={
          <>
            Your data,
            <br />
            clearly explained.
          </>
        }
        description="IPOX is built to track IPOs, not to collect unnecessary personal information. This page explains what we store, why we store it, and the terms that apply when you use the dashboard."
        aside={
          <div className="light-card p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck size={15} style={{ color: '#4C7A1E' }} aria-hidden="true" />
              <span className="eyebrow" style={{ fontSize: 7.5 }}>
                The short version
              </span>
            </div>
            <ul className="mt-4 space-y-2.5">
              {SUMMARY.map((item) => (
                <li
                  key={item}
                  className="flex gap-2 text-[12px] leading-relaxed"
                  style={{ color: '#4A5750' }}
                >
                  <span aria-hidden="true" style={{ color: '#4C7A1E' }}>
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-center gap-2 border-t pt-4 text-[11px]" style={{ borderColor: 'rgba(11,21,18,.08)', color: '#6E7A73' }}>
              <Lock size={12} aria-hidden="true" />
              No payments. No advertising profiles.
            </div>
          </div>
        }
      />

      <SectionBlock id="privacy" title="Privacy Policy" sections={PRIVACY_SECTIONS} />

      <div className="page-section-alt">
        <SectionBlock id="terms" title="Terms of Service" sections={TERMS_SECTIONS} />
      </div>

      <section id="risk" className="page-section scroll-mt-24" aria-label="Risk disclosure">
        <div className="gmp-container">
          <SectionHeading
            kicker="Risk disclosure"
            title="Understand the risk before you bid."
            sub="IPO investing carries risk. The points below are general information, not advice."
          />
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {RISK_POINTS.map((point, index) => (
              <Reveal key={point.title} delay={index * 0.05} className="light-card p-5">
                <h3 className="text-[15px] font-medium tracking-[-.02em]">{point.title}</h3>
                <p className="mt-2 text-[12px] leading-relaxed" style={{ color: '#4A5750' }}>
                  {point.body}
                </p>
              </Reveal>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: 'rgba(11,21,18,.1)' }}>
            <div className="flex items-start gap-2.5">
              <Mail size={15} style={{ color: '#4C7A1E', marginTop: 2 }} aria-hidden="true" />
              <div>
                <div className="text-[13px] font-medium">Questions about your data?</div>
                <p className="text-[11.5px]" style={{ color: '#6E7A73' }}>
                  Reach us through the About page and we will respond as soon as possible.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px]" style={{ color: '#6E7A73' }}>
              <Trash2 size={13} aria-hidden="true" />
              Account deletion available on request
            </div>
          </div>
        </div>
      </section>

      <FinalCTA
        eyebrow="Clear terms, simple product"
        title="Track your IPOs with confidence."
        description="Open the dashboard to follow live IPOs, your applications and allotment updates. No payment required."
        primaryLabel="Open Dashboard"
        primaryTo="/dashboard"
        secondaryLabel="Explore the Modules"
        secondaryTo="/#features"
      />
    </>
  );
}
