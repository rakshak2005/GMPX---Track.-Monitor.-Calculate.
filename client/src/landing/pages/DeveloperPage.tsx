import { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Bot,
  Briefcase,
  Code2,
  ExternalLink,
  FileText,
  Github,
  Globe,
  GraduationCap,
  Layers3,
  Linkedin,
  LockKeyhole,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { Button } from '../components/Button';
import { FinalCTA } from '../sections/FinalCTA';

const GITHUB_URL = 'https://github.com/rakshak2005';
const LINKEDIN_URL = 'https://www.linkedin.com/in/rakshak-patel-v-12b2b624a';
const PORTFOLIO_URL = 'https://rp-portfolio-olbv.vercel.app/';
const RESUME_URL =
  'https://drive.google.com/file/d/1PhD9iE6-IMEnAYbqOkVwafMYmzgKLKmT/view?usp=sharing';

const STACK = [
  'React',
  'Next.js',
  'TypeScript',
  'Node.js',
  'Express',
  'MongoDB',
  'PostgreSQL',
  'Flutter / Dart',
  'Tailwind CSS',
  'Framer Motion',
  'Firebase',
  'OpenAI / Gemini API',
];

const CATEGORIES = ['All', 'AI Platform', 'SaaS Tool', 'Web App', 'Mobile App', 'Blockchain'] as const;
type Category = (typeof CATEGORIES)[number];

interface Project {
  title: string;
  category: Exclude<Category, 'All'>;
  description: string;
  technologies: string[];
  demoLink: string;
  githubLink: string;
}

const PROJECTS: Project[] = [
  {
    title: 'AUTHENTIQ',
    category: 'Blockchain',
    description:
      'A full-stack digital notary and intellectual-property protection workspace. It records cryptographic fingerprints of creative work, generates real zero-knowledge ownership proofs, and keeps an append-only audit trail without exposing original files.',
    technologies: ['Blockchain', 'Zero-Knowledge Proofs', 'Full-Stack', 'Cryptography'],
    demoLink: 'https://authentiq-web.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/authentiq',
  },
  {
    title: 'GeoBuzz',
    category: 'Mobile App',
    description:
      'Automate by location. An intelligent location-based automation system that triggers customized actions, alarms, sound profiles and tasks when entering or leaving geofenced areas.',
    technologies: ['Flutter', 'Dart', 'Firebase', 'Geolocation', 'PWA'],
    demoLink: 'https://geobuzz-app.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/Geobuzz-App',
  },
  {
    title: 'BEAM',
    category: 'AI Platform',
    description:
      'Behavioral Emotion Analysis Model — an explainable AI framework that detects hedonic emotional states through transformer-based behavioral analysis, NLP, deep learning and explainable AI.',
    technologies: ['Python', 'FastAPI', 'NLP', 'Deep Learning', 'Explainable AI'],
    demoLink: 'https://beam-major.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/beam-Major',
  },
  {
    title: 'Carrer iq',
    category: 'AI Platform',
    description:
      'AI-powered career analysis platform that evaluates resumes, GitHub profiles and projects to generate a comprehensive employability score.',
    technologies: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Firebase',
      'OpenAI API',
      'GitHub API',
    ],
    demoLink: 'https://carreriq-nine.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/CARRERIQ',
  },
  {
    title: 'GMPX',
    category: 'SaaS Tool',
    description:
      'Indian IPO market intelligence platform featuring real-time Grey Market Premium (GMP) tracking, pulse analysis, allotment monitoring and portfolio gain calculations.',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'REST API', 'Financial Analytics'],
    demoLink: 'https://gmpx-track-monitor-calculate.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/GMPX---Track.-Monitor.-Calculate.',
  },
  {
    title: 'Campus Connect',
    category: 'AI Platform',
    description: 'An intelligent college ecosystem powered by large language models.',
    technologies: ['React', 'MERN Stack', 'OpenAI API'],
    demoLink: 'https://amc-campus-connect-real-c6qg.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/Amc-campus-connect-real-',
  },
  {
    title: 'OpsSphere',
    category: 'SaaS Tool',
    description:
      'A high-performance enterprise operations panel combining ERP workflows, real-time CRM tracking, inventory monitoring and business analytics in one responsive hub.',
    technologies: ['React', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB'],
    demoLink: 'https://ops-sphere.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/OpsSphere',
  },
  {
    title: 'THINKSHIFT',
    category: 'Mobile App',
    description: 'A location-intelligent reminder system built for modern efficiency.',
    technologies: ['Flutter', 'Dart', 'Node.js', 'MongoDB'],
    demoLink: 'https://think-shift-kappa.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/ThinkShift',
  },
  {
    title: 'SHIKSHA SETHU',
    category: 'Mobile App',
    description: 'A location-intelligent reminder system built for modern efficiency.',
    technologies: ['Flutter', 'Dart', 'Node.js', 'MongoDB'],
    demoLink: 'https://siksha-sethu.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/Sisksha-sethu',
  },
  {
    title: 'Shortify',
    category: 'SaaS Tool',
    description: 'Advanced URL shortening with real-time analytics and QR code generation.',
    technologies: ['Next.js', 'Express', 'MongoDB', 'Tailwind'],
    demoLink: 'https://shortify-url-shortner-ctap.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/Shortify-urlShortner-',
  },
  {
    title: 'Transit ERP',
    category: 'SaaS Tool',
    description:
      'A centralized multi-warehouse supply chain and stock management ERP featuring real-time branch routing, stock transfer pipelines and inventory reservations.',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB'],
    demoLink: 'https://transit-erp.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/Transit_Erp',
  },
  {
    title: 'SiskshaSethu',
    category: 'Web App',
    description:
      'A unified search aggregator that continuously fetches, categorizes and updates scholarships and internships globally to simplify student applications.',
    technologies: ['Flutter', 'Dart', 'Node.js', 'MongoDB', 'Web Scraping'],
    demoLink: 'https://siskshasethu.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/SiskshaSethu',
  },
  {
    title: 'Out-of-Office',
    category: 'Web App',
    description:
      'A full-stack enterprise leave management portal with dynamic request pipelines, holiday calendars, balance tracking and role-based approval dashboards.',
    technologies: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
    demoLink: 'https://out-of-office-xi.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/OUT-OF-OFFICE',
  },
  {
    title: 'BMW Scroll Experience',
    category: 'Web App',
    description:
      'An immersive landing page using advanced scroll-driven animations, high-fidelity asset rendering and cinematic typography to showcase BMW performance models.',
    technologies: ['React', 'Framer Motion', 'Tailwind CSS', 'Three.js'],
    demoLink: 'https://bmw-scroll-experience.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/BMW---Scroll---Experience',
  },
  {
    title: 'The Wine Store',
    category: 'Web App',
    description:
      'A premium e-commerce landing page for a boutique wine collection, featuring modern filters, vintage galleries and seamless cart flows.',
    technologies: ['React', 'Vite', 'Tailwind CSS', 'Framer Motion'],
    demoLink: 'https://thewinestore.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/THEWINESTORE',
  },
  {
    title: 'Commander',
    category: 'AI Platform',
    description:
      'A futuristic dashboard-style personal operating system with real-time collaboration, cloud storage, password management and AI integration.',
    technologies: ['React 19', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Firebase', 'Gemini API'],
    demoLink: 'https://commander-lime.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/Commander',
  },
  {
    title: 'The Quizler',
    category: 'Mobile App',
    description:
      'An interactive, gamified IQ testing app built with Flutter — time-attack quizzes, cognitive assessment tracking and global leaderboards.',
    technologies: ['Flutter', 'Dart', 'Firebase', 'State Management'],
    demoLink: 'https://quizler-the-iq-checker.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/Quizler-The-IQ-Checker-',
  },
  {
    title: 'Tesla Web Clone',
    category: 'Web App',
    description:
      'A responsive recreation of the Tesla landing page featuring custom full-page scroll transitions, snap layouts and sleek navigation.',
    technologies: ['React', 'Tailwind CSS', 'Framer Motion'],
    demoLink: 'https://teslaclone-pied.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/TeslaWEB-Clone',
  },
  {
    title: 'Netflix Clone',
    category: 'Web App',
    description:
      'A high-fidelity Netflix dashboard with dynamic category galleries, preview carousels and responsive video players fetching live media feeds.',
    technologies: ['React', 'Tailwind CSS', 'TMDB API', 'Firebase'],
    demoLink: 'https://netflixclone-six-iota.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/Netflixweb-Clone',
  },
  {
    title: 'Amazon Clone',
    category: 'Web App',
    description:
      'A responsive Amazon e-commerce clone with interactive shopping carts, user profile panels, product categories and checkout flows.',
    technologies: ['React', 'Tailwind CSS', 'Firebase Auth', 'Context API'],
    demoLink: 'https://amazonclone-five-chi.vercel.app/',
    githubLink: 'https://github.com/rakshak2005/Amazon-Clone',
  },
];

const EXPERIENCE = [
  {
    company: 'AMILO AI Pvt Ltd',
    role: 'Project Developer',
    badge: 'Industry Projects',
    description:
      'Built and deployed industry-level projects, developing production-ready full-stack applications and integrating AI technologies with a focus on efficient, scalable digital architectures.',
    highlights: ['Industry-grade architecture', 'Full-stack integration', 'AI technologies'],
  },
  {
    company: 'Pentagon Space',
    role: 'Trainee Software Engineer',
    badge: 'Selected Candidate',
    description:
      'Cleared multiple competitive screening, aptitude and technical assessment rounds to secure selection for advanced software engineering placement training.',
    highlights: ['Technical aptitude', 'Multi-round clearance', 'Advanced dev track'],
  },
];

const EDUCATION = {
  degree: 'Bachelor of Engineering in Computer Science',
  institution: 'AMC Engineering College',
  period: '2023 – 2027',
  score: '8.3 GPA (current)',
  description:
    'Focused on full-stack development and scalable systems, building modern web applications with the MERN stack and exploring cloud-native architectures.',
  courses: ['Data Structures', 'Web Technologies', 'Database Systems', 'Cloud Computing'],
};

const CERTIFICATIONS = [
  { title: 'Front End Development', issuer: 'Codsoft', year: '2025' },
  { title: 'Development', issuer: 'Oasis Infobyte', year: '2025' },
  { title: 'Flutter Development', issuer: 'Oasis Infobyte', year: '2025' },
  { title: 'Azure Fundamentals', issuer: 'Microsoft', year: '2022' },
];

export function DeveloperPage() {
  const [category, setCategory] = useState<Category>('All');
  const filteredProjects =
    category === 'All' ? PROJECTS : PROJECTS.filter((project) => project.category === category);

  return (
    <>
      <PageHero
        eyebrow="Developer · Rakshak Patel"
        title={
          <>
            Full-stack developer.
            <br />
            Building GMPX end to end.
          </>
        }
        description="I'm Rakshak Patel, a full-stack web and app developer from Bangalore specializing in AI, scalable systems and modern web applications. I design and build GMPX from the IPO data layer to this landing page."
        actions={
          <>
            <Button to="/admin" variant="ink" arrow>
              Admin login
            </Button>
            <Button href={RESUME_URL} variant="ghost">
              Résumé
            </Button>
            <Button href={GITHUB_URL} variant="ghost">
              GitHub
            </Button>
          </>
        }
        aside={
          <div className="dev-profile-card dark-card">
            <div className="dev-profile-photo">
              <img
                src="/developer-rakshak.jpg"
                alt="Rakshak Patel, full-stack developer and creator of GMPX"
                loading="eager"
              />
              <span className="dev-profile-fade" aria-hidden="true" />
              <span className="dev-profile-status">
                <i aria-hidden="true" />
                Open to opportunities
              </span>
              <div className="dev-profile-name">
                <span>Developer · GMPX</span>
                <strong>Rakshak Patel</strong>
                <small>Full-stack Web &amp; App Developer</small>
              </div>
            </div>
            <div className="dev-profile-foot">
              <div className="dev-profile-facts">
                <div>
                  <span>
                    <MapPin size={10} aria-hidden="true" /> Based in
                  </span>
                  <strong>Bangalore, India</strong>
                </div>
                <div>
                  <span>
                    <Briefcase size={10} aria-hidden="true" /> Currently
                  </span>
                  <strong>AMILO AI · Project Developer</strong>
                </div>
              </div>
              <div className="dev-profile-actions">
                <Button to="/admin" variant="lime" size="sm" arrow>
                  Open admin login
                </Button>
                <span className="dev-profile-lock">
                  <LockKeyhole size={10} aria-hidden="true" />
                  Password protected
                </span>
              </div>
            </div>
          </div>
        }
      />

      <section className="page-section" id="projects" aria-label="Projects by Rakshak Patel">
        <div className="gmp-container">
          <SectionHeading
            kicker="Selected work · 20 projects"
            title="Things I've designed, built and shipped."
            sub="From my portfolio: AI platforms, SaaS tools, mobile apps and web experiences — each one live and open to explore."
          />

          <div className="dev-filter-row" role="tablist" aria-label="Filter projects by category">
            {CATEGORIES.map((item) => {
              const count = item === 'All' ? PROJECTS.length : PROJECTS.filter((p) => p.category === item).length;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={category === item}
                  className={`dev-filter-pill ${category === item ? 'is-active' : ''}`}
                  onClick={() => setCategory(item)}
                >
                  {item}
                  <span>{count}</span>
                </button>
              );
            })}
          </div>

          <div className="dev-project-grid">
            {filteredProjects.map((project, index) => (
              <Reveal key={project.title} delay={(index % 3) * 0.04} className="h-full">
                <article className="light-card dev-project-card">
                  <div className="dev-project-top">
                    <span className="dev-project-category">{project.category}</span>
                    <span className="dev-project-num">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="dev-project-title">{project.title}</h3>
                  <p className="dev-project-desc">{project.description}</p>
                  <div className="dev-project-tech">
                    {project.technologies.slice(0, 4).map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                    {project.technologies.length > 4 && <span>+{project.technologies.length - 4}</span>}
                  </div>
                  <div className="dev-project-links">
                    <a
                      href={project.demoLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dev-project-demo"
                    >
                      Visit live app
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                    <a
                      href={project.githubLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dev-project-repo"
                      aria-label={`${project.title} source code on GitHub`}
                    >
                      <Github size={13} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.06}>
            <div
              className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t pt-5"
              style={{ borderColor: 'rgba(11,21,18,.1)' }}
            >
              <span className="text-[11.5px]" style={{ color: '#6E7A73' }}>
                Explore the full portfolio, résumé and more experiments online.
              </span>
              <div className="flex flex-wrap gap-2">
                <Button href={PORTFOLIO_URL} variant="ghost" size="sm" arrow>
                  Visit portfolio
                </Button>
                <Button href={GITHUB_URL} variant="ghost" size="sm">
                  All repositories
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="page-section page-section-alt" id="about" aria-label="About Rakshak Patel">
        <div className="gmp-container">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)]">
            <div>
              <SectionHeading
                kicker="About Rakshak"
                title="Logic meets aesthetics."
                sub="I'm a full-stack web and app developer who likes engineering high-performance digital architectures where clean systems and thoughtful interfaces meet. GMPX is my current focus — an IPO intelligence workspace built end to end."
              />
              <div className="mt-6 flex flex-wrap gap-2">
                {STACK.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border px-3 py-1.5 font-mono text-[8px] uppercase tracking-[.12em]"
                    style={{
                      borderColor: 'rgba(76,122,30,.22)',
                      background: 'rgba(199,244,100,.16)',
                      color: '#3F6B13',
                    }}
                  >
                    {item}
                  </span>
                ))}
              </div>

              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {[
                  { icon: MapPin, label: 'Location', value: 'Bangalore, India' },
                  { icon: GraduationCap, label: 'Education', value: 'AMC Engineering College · CSE' },
                  { icon: Briefcase, label: 'Experience', value: 'AMILO AI · Project Developer' },
                  {
                    icon: Sparkles,
                    label: 'Availability',
                    value: 'Full-time · Internship · Freelance · Remote',
                  },
                ].map((fact) => (
                  <div
                    key={fact.label}
                    className="flex items-center gap-3 rounded-[8px] border px-3.5 py-3"
                    style={{ borderColor: 'rgba(11,21,18,.08)', background: 'rgba(255,255,255,.58)' }}
                  >
                    <span
                      className="grid h-8 w-8 flex-none place-items-center rounded-[7px]"
                      style={{ background: 'rgba(199,244,100,.26)', color: '#3F6B13' }}
                    >
                      <fact.icon size={14} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span
                        className="block font-mono text-[7px] uppercase tracking-[.14em]"
                        style={{ color: '#82909D' }}
                      >
                        {fact.label}
                      </span>
                      <strong className="mt-0.5 block text-[11px] font-medium leading-snug text-[#0B1512]">
                        {fact.value}
                      </strong>
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <Button href={GITHUB_URL} variant="ghost" size="sm" icon={<Github size={13} aria-hidden="true" />}>
                  GitHub
                </Button>
                <Button href={LINKEDIN_URL} variant="ghost" size="sm" icon={<Linkedin size={13} aria-hidden="true" />}>
                  LinkedIn
                </Button>
                <Button href={RESUME_URL} variant="ghost" size="sm" icon={<FileText size={13} aria-hidden="true" />}>
                  Résumé
                </Button>
                <Button href="mailto:rakshakpatel2005@gmail.com" variant="ghost" size="sm" icon={<Mail size={13} aria-hidden="true" />}>
                  Email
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
                <div
                  className="mt-5 grid gap-2 rounded-[8px] border p-3 text-[10.5px]"
                  style={{
                    borderColor: 'rgba(11,21,18,.08)',
                    background: 'rgba(255,255,255,.55)',
                    color: '#4A5750',
                  }}
                >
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
                  <span
                    className="inline-flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[.12em]"
                    style={{ color: '#6E7A73' }}
                  >
                    <Layers3 size={11} aria-hidden="true" />
                    Restricted access
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="page-section" aria-label="Experience and education">
        <div className="gmp-container">
          <SectionHeading
            kicker="Experience & education"
            title="Learning by shipping."
            sub="Industry projects, technical training and a computer science degree — all pointed at building real, usable software."
          />

          <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <Reveal className="light-card p-6">
              <div className="flex items-center gap-2">
                <Briefcase size={14} style={{ color: '#4C7A1E' }} aria-hidden="true" />
                <span className="eyebrow" style={{ fontSize: 7.5 }}>
                  Experience
                </span>
              </div>
              <div className="mt-5 space-y-5">
                {EXPERIENCE.map((item, index) => (
                  <div
                    key={item.company}
                    className={index > 0 ? 'border-t pt-5' : ''}
                    style={index > 0 ? { borderColor: 'rgba(11,21,18,.09)' } : undefined}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[17px] font-medium tracking-[-.025em]">{item.company}</h3>
                      <span
                        className="rounded-full border px-2.5 py-1 font-mono text-[7px] uppercase tracking-[.12em]"
                        style={{
                          borderColor: 'rgba(76,122,30,.22)',
                          background: 'rgba(199,244,100,.16)',
                          color: '#3F6B13',
                        }}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] font-medium" style={{ color: '#4C7A1E' }}>
                      {item.role}
                    </div>
                    <p className="mt-2 text-[11.5px] leading-relaxed" style={{ color: '#6E7A73' }}>
                      {item.description}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.highlights.map((highlight) => (
                        <span
                          key={highlight}
                          className="rounded-full border px-2.5 py-1 font-mono text-[7px] uppercase tracking-[.08em]"
                          style={{ borderColor: 'rgba(11,21,18,.09)', color: '#4A5750' }}
                        >
                          {highlight}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <div className="flex flex-col gap-4">
              <Reveal delay={0.05} className="light-card p-6">
                <div className="flex items-center gap-2">
                  <GraduationCap size={15} style={{ color: '#4C7A1E' }} aria-hidden="true" />
                  <span className="eyebrow" style={{ fontSize: 7.5 }}>
                    Education
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[18px] font-medium leading-tight tracking-[-.025em]">
                      {EDUCATION.degree}
                    </h3>
                    <div className="mt-1 text-[11px]" style={{ color: '#4C7A1E' }}>
                      {EDUCATION.institution} · {EDUCATION.period}
                    </div>
                  </div>
                  <span
                    className="rounded-full border px-2.5 py-1 font-mono text-[7px] uppercase tracking-[.12em]"
                    style={{
                      borderColor: 'rgba(76,122,30,.22)',
                      background: 'rgba(199,244,100,.16)',
                      color: '#3F6B13',
                    }}
                  >
                    {EDUCATION.score}
                  </span>
                </div>
                <p className="mt-2.5 text-[11.5px] leading-relaxed" style={{ color: '#6E7A73' }}>
                  {EDUCATION.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {EDUCATION.courses.map((course) => (
                    <span
                      key={course}
                      className="rounded-full border px-2.5 py-1 font-mono text-[7px] uppercase tracking-[.08em]"
                      style={{ borderColor: 'rgba(11,21,18,.09)', color: '#4A5750' }}
                    >
                      {course}
                    </span>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.1} className="light-card p-6">
                <div className="flex items-center gap-2">
                  <Award size={15} style={{ color: '#4C7A1E' }} aria-hidden="true" />
                  <span className="eyebrow" style={{ fontSize: 7.5 }}>
                    Certifications
                  </span>
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {CERTIFICATIONS.map((cert) => (
                    <div
                      key={cert.title}
                      className="flex items-center justify-between gap-2 rounded-[7px] border px-3 py-2.5"
                      style={{ borderColor: 'rgba(11,21,18,.08)', background: 'rgba(255,255,255,.5)' }}
                    >
                      <div>
                        <div className="text-[11px] font-medium text-[#0B1512]">{cert.title}</div>
                        <div className="mt-0.5 text-[9px]" style={{ color: '#6E7A73' }}>
                          {cert.issuer}
                        </div>
                      </div>
                      <span className="font-mono text-[8px]" style={{ color: '#4C7A1E' }}>
                        {cert.year}
                      </span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>

          <Reveal delay={0.08}>
            <div
              className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-5"
              style={{ borderColor: 'rgba(11,21,18,.1)' }}
            >
              <span className="inline-flex items-center gap-2 text-[11.5px]" style={{ color: '#6E7A73' }}>
                <Code2 size={13} style={{ color: '#4C7A1E' }} aria-hidden="true" />
                Open to full-time roles, internships and freelance builds.
              </span>
              <div className="flex flex-wrap gap-2">
                <Button href={PORTFOLIO_URL} variant="ghost" size="sm" icon={<Globe size={13} aria-hidden="true" />}>
                  Full portfolio
                </Button>
                <Button href={`mailto:rakshakpatel2005@gmail.com`} variant="ghost" size="sm" icon={<ExternalLink size={13} aria-hidden="true" />}>
                  Get in touch
                </Button>
              </div>
            </div>
          </Reveal>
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
