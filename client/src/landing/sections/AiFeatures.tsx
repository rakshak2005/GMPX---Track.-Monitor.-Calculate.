import { BellRing, ShieldCheck, Sparkles, Users, type LucideIcon } from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { Button } from '../components/Button';

const FEATURES: { icon: LucideIcon; title: string; body: string; tag: string }[] = [
  {
    icon: ShieldCheck,
    title: 'Allotment checking',
    body: 'The Allotment Desk checks registrar portals for the PAN saved in your account. It shows whether you were allotted, not allotted or still pending, and you can run a manual check at any time.',
    tag: 'Allotment Desk',
  },
  {
    icon: Users,
    title: 'Retail allotment odds',
    body: 'Retail Chances estimates the probability of securing one lot from the retail subscription figure. When an issue is oversubscribed, it reflects the lottery draw instead of pretending more lots improve your odds.',
    tag: 'Retail Chances',
  },
  {
    icon: BellRing,
    title: 'GMP movement alerts',
    body: 'GMP Pulse follows the grey-market premium over time and highlights meaningful upward or downward moves, so you do not have to keep refreshing a page.',
    tag: 'GMP Pulse',
  },
  {
    icon: Sparkles,
    title: 'Plain-language insights',
    body: 'AI-assisted summaries explain what changed — subscription pace, GMP trend and upcoming dates — in simple language. They are context, not a buy or sell recommendation.',
    tag: 'AI insights',
  },
];

export function AiFeatures() {
  return (
    <section id="ai-features" className="page-section page-section-alt scroll-mt-24" aria-label="AI features">
      <div className="gmp-container">
        <SectionHeading
          kicker="AI features"
          title="What the AI features actually do."
          sub="AI-assisted tools help you check status and understand your chances. They support your decision; they do not make it for you."
        />

        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.05} className="light-card p-5">
              <div className="flex items-start justify-between gap-3">
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg"
                  style={{ background: 'rgba(47,111,235,.1)', color: '#2F6FEB' }}
                >
                  <feature.icon size={16} aria-hidden="true" />
                </span>
                <span
                  className="rounded-full px-2 py-1 font-mono text-[8px] uppercase tracking-[.12em]"
                  style={{ background: 'rgba(11,21,18,.05)', color: '#6E7A73' }}
                >
                  {feature.tag}
                </span>
              </div>
              <h3 className="mt-4 text-[16px] font-medium tracking-[-.02em]">{feature.title}</h3>
              <p className="mt-2 text-[12.5px] leading-relaxed" style={{ color: '#4A5750' }}>
                {feature.body}
              </p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1} className="mt-4">
          <div className="dark-card flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="eyebrow" style={{ color: 'rgba(244,248,245,.45)', fontSize: 8 }}>
                Sign in required for AI features
              </div>
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: '#E8F0EA' }}>
                AI features use your saved PAN and alert settings, so they need an account. You can still browse live
                IPOs and explore the dashboard as a guest.
              </p>
            </div>
            <Button to="/dashboard" variant="lime" arrow>
              Sign in to unlock
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
