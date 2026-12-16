import {
  ArrowUpRight,
  Bot,
  Code2,
  Layers3,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { Button } from '../components/Button';
import { FinalCTA } from '../sections/FinalCTA';

const GITHUB_URL = 'https://github.com/rakshak2005';

const STACK = [
  'TypeScript',
  'React',
  'Node.js',
  'GSAP',
  'PostgreSQL',
  'Flutter / Dart',
  'Java',
  'AI integrations',
];

const PROJECTS = [
  {
    name: 'Commander',
    tag: 'TypeScript · AI',
    copy: 'A personal AI OS — one command center for everyday tasks, tools and automations.',
    href: 'https://commander-lime.vercel.app',
  },
  {
    name: 'CareerIQ',
    tag: 'TypeScript · AI',
    copy: 'An AI-powered job readiness platform that helps candidates prepare and present themselves better.',
    href: 'https://carreriq-nine.vercel.app',
  },
  {
    name: 'GeoBuzz',
    tag: 'Flutter · Dart',
    copy: 'Location-based alarms, reminders, sound profiles and device automations that trigger where you are.',
    href: 'https://geobuzz-app.vercel.app',
  },
  {
    name: 'Smile Studio',
    tag: 'JavaScript · On-device AI',
    copy: 'An on-device AI selfie capture app that measures your smile in real time and shoots at the right moment.',
    href: 'https://ai-selfie-capture-system.vercel.app',
  },
  {
    name: 'ThinkShift',
    tag: 'TypeScript',
    copy: 'A focused product experiment in TypeScript — explore the live build.',
    href: 'https://think-shift-kappa.vercel.app',
  },
  {
    name: 'Transit ERP',
    tag: 'TypeScript',
    copy: 'An ERP workspace for transport operations, built around practical day-to-day workflows.',
    href: 'https://transit-erp.vercel.app',
  },
  {
    name: 'OpsSphere',
    tag: 'TypeScript',
    copy: 'An enterprise ERP and CRM portal that brings operations and customer records into one place.',
    href: 'https://ops-sphere.vercel.app',
  },
  {
    name: 'Out of Office',
    tag: 'TypeScript',
    copy: 'A leave-management frontend for teams — requests, balances and approvals in one flow.',
    href: 'https://out-of-office-xi.vercel.app',
  },
  {
    name: 'The Wine Store',
    tag: 'TypeScript',
    copy: 'A polished storefront for premium non-alcoholic homemade fruit wines from Coorg.',
    href: 'https://thewinestore.vercel.app',
  },
];

export function DeveloperPage() {
  return (
    <>
      <PageHero
        eyebrow="Developer · Rakshak Patel"
        title={
          <>
            Built by one developer,
            <br />
            endlessly curious.
          </>
        }
        description="I'm Rakshak — I design and build GMPX end to end, from the IPO data layer and AI-assisted checks to the dashboard and this landing page. Off the clock I ship small products to learn new stacks."
        actions={
          <>
            <Button to="/admin" variant="ink" arrow>
              Admin login
            </Button>
            <Button href={GITHUB_URL} variant="ghost">
              GitHub profile
            </Button>
          </>
        }
        aside={
          <div className="dark-card overflow-hidden p-5" style={{ minHeight: 280 }}>
            <div className="flex items-center justify-between gap-3">
              <span className="eyebrow" style={{ color: 'rgba(244,248,245,.45)', fontSize: 7.5 }}>
                Developer terminal
              </span>
              <Terminal size={14} style={{ color: '#C7F464' }} aria-hidden="true" />
            </div>
            <div className="mt-5 font-mono text-[10px] leading-[1.9]" style={{ color: 'rgba(244,248,245,.72)' }}>
              <div>
                <span style={{ color: '#C7F464' }}>$</span> whoami
              </div>
              <div className="mt-1 text-[15px] font-medium tracking-[-.02em]" style={{ color: '#F4F8F5', fontFamily: 'inherit' }}>
                Rakshak Patel
              </div>
              <div className="mt-3">
                <span style={{ color: '#C7F464' }}>$</span> role
              </div>
              <div className="mt-1" style={{ color: '#F4F8F5' }}>
                Full-stack developer · GMPX
              </div>
              <div className="mt-3">
                <span style={{ color: '#C7F464' }}>$</span> focus
              </div>
              <div className="mt-1" style={{ color: '#F4F8F5' }}>
                Fintech interfaces, AI checks, automation
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span style={{ color: '#C7F464' }}>$</span> admin console
                <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[8px] uppercase tracking-[.12em]" style={{ borderColor: 'rgba(199,244,100,.32)', color: '#D3FA8C' }}>
                  <LockKeyhole size={9} aria-hidden="true" />
                  password protected
                </span>
              </div>
            </div>
            <div className="mt-5 border-t pt-4" style={{ borderColor: 'rgba(255,255,255,.09)' }}>
              <Button to="/admin" variant="lime" arrow>
                Open admin login
              </Button>
            </div>
          </div>
        }
      />

      <section className="page-section" aria-label="Other projects by Rakshak">
        <div className="gmp-container">
          <SectionHeading
            kicker="More from the developer"
            title="Other things I've built."
            sub="Beyond GMPX, a handful of live products across AI, ERP, mobile and storefront experiences. Each card opens the deployed app."
          />

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PROJECTS.map((project, index) => (
              <Reveal key={project.name} delay={index * 0.035}>
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="light-card group flex h-full flex-col p-5 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="num-mono text-[10px]" style={{ color: '#4C7A1E' }}>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <ArrowUpRight
                      size={15}
                      style={{ color: '#7B8A7F' }}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#3F6B13]"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-6 flex items-center gap-2">
                    <Code2 size={13} style={{ color: '#4C7A1E' }} aria-hidden="true" />
                    <span className="eyebrow" style={{ fontSize: 7 }}>
                      {project.tag}
                    </span>
                  </div>
                  <h3 className="mt-2 text-[20px] font-medium leading-[1.05] tracking-[-.035em]">{project.name}</h3>
                  <p className="mt-2 text-[11.5px] leading-relaxed" style={{ color: '#6E7A73' }}>
                    {project.copy}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[10.5px] font-medium" style={{ color: '#3F6B13' }}>
                    Visit live app
                    <ArrowUpRight size={11} aria-hidden="true" />
                  </span>
                </a>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.08}>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-5" style={{ borderColor: 'rgba(11,21,18,.1)' }}>
              <span className="text-[11.5px]" style={{ color: '#6E7A73' }}>
                More experiments and open-source work live on GitHub.
              </span>
              <Button href={GITHUB_URL} variant="ghost" size="sm">
                See all repositories
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="page-section page-section-alt" aria-label="About the developer and admin access">
        <div className="gmp-container">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)]">
            <div>
              <SectionHeading
                kicker="About Rakshak"
                title="Designer's eye, engineer's toolkit."
                sub="I like problems where product thinking and systems thinking meet. GMPX is the clearest example so far: a quiet, fast workspace for a process that is usually spread across ten tabs."
              />
              <div className="mt-6 flex flex-wrap gap-2">
                {STACK.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border px-3 py-1.5 font-mono text-[8px] uppercase tracking-[.12em]"
                    style={{ borderColor: 'rgba(76,122,30,.22)', background: 'rgba(199,244,100,.16)', color: '#3F6B13' }}
                  >
                    {item}
                  </span>
                ))}
              </div>
              <p className="mt-5 max-w-[520px] text-[12px] leading-relaxed" style={{ color: '#6E7A73' }}>
                Based in India, building in public. The best way to reach me is through GitHub or the GMPX
                contact page.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button href={GITHUB_URL} variant="ghost" size="sm" arrow>
                  Follow on GitHub
                </Button>
                <Button to="/about#contact" variant="ghost" size="sm">
                  Contact GMPX
                </Button>
              </div>
            </div>

            <Reveal delay={0.06}>
              <div className="light-card p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="eyebrow" style={{ fontSize: 7.5 }}>
                    GMPX admin console
                  </span>
                  <ShieldCheck size={16} style={{ color: '#4C7A1E' }} aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-[26px] font-medium leading-[1.05] tracking-[-.04em]">
                  Looking for the admin login?
                </h3>
                <p className="mt-3 text-[12px] leading-relaxed" style={{ color: '#6E7A73' }}>
                  The GMPX admin console lives behind a password-protected login. It tracks sign-ins, user
                  activity and the mail tools used to run the platform.
                </p>
                <div className="mt-5 grid gap-2 rounded-[8px] border p-3 text-[10.5px]" style={{ borderColor: 'rgba(11,21,18,.08)', background: 'rgba(255,255,255,.55)', color: '#4A5750' }}>
                  <div className="flex items-center gap-2">
                    <LockKeyhole size={12} style={{ color: '#4C7A1E' }} aria-hidden="true" />
                    Protected admin API with JWT session
                  </div>
                  <div className="flex items-center gap-2">
                    <Sparkles size={12} style={{ color: '#4C7A1E' }} aria-hidden="true" />
                    Login history, users, stats and mail tools
                  </div>
                  <div className="flex items-center gap-2">
                    <Bot size={12} style={{ color: '#4C7A1E' }} aria-hidden="true" />
                    Separate from the investor dashboard
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Button to="/admin" variant="ink" arrow>
                    Admin login
                  </Button>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[.12em]" style={{ color: '#6E7A73' }}>
                    <Layers3 size={11} aria-hidden="true" />
                    Restricted access
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <FinalCTA
        eyebrow="Built in public"
        title="Try the product I spend my days on."
        description="Open the GMPX dashboard to follow live IPOs, GMP moves, subscription demand and your own applications in one place."
        primaryLabel="Explore IPO Market"
        primaryTo="/dashboard"
        secondaryLabel="See the features"
        secondaryTo="/#features"
      />
    </>
  );
}
