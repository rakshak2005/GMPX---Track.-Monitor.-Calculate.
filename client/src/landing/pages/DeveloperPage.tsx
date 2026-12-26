import { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Bot,
  Briefcase,
  CheckCircle2,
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
import { Chip } from '../components/Brand';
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

const STATS = [
  { value: '20', label: 'Shipped projects' },
  { value: '12', label: 'Core technologies' },
  { value: '4', label: 'Certifications' },
  { value: '2', label: 'Industry roles' },
];

const PILLARS = [
  {
    icon: Layers3,
    title: 'Full-stack delivery',
    body: 'From database schemas and APIs to accessible, responsive interfaces — shipped end to end.',
  },
  {
    icon: Sparkles,
    title: 'AI-native products',
    body: 'LLM workflows, automation and data-driven features that solve real problems.',
  },
  {
    icon: ShieldCheck,
    title: 'Production mindset',
    body: 'Clean architecture, performance budgets and interfaces that stay easy to use.',
  },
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

const CATEGORY_SLUG: Record<Exclude<Category, 'All'>, string> = {
  'AI Platform': 'ai',
  'SaaS Tool': 'saas',
  'Web App': 'web',
  'Mobile App': 'mobile',
  Blockchain: 'chain',
};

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
    title: 'IPOX',
    category: 'SaaS Tool',
    description:
      'Indian IPO market intelligence platform featuring real-time estimated listing growth percentage tracking, trend analysis, allotment monitoring and portfolio gain calculations.',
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

const FACTS = [
  { icon: MapPin, label: 'Location', value: 'Bangalore, India' },
  { icon: GraduationCap, label: 'Education', value: 'AMC Engineering College · CSE' },
  { icon: Briefcase, label: 'Experience', value: 'AMILO AI · Project Developer' },
  { icon: Sparkles, label: 'Availability', value: 'Full-time · Internship · Freelance · Remote' },
];

function monogram(title: string) {
  const words = title
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function DeveloperPage() {
  const [category, setCategory] = useState<Category>('All');
  const filteredProjects =
    category === 'All' ? PROJECTS : PROJECTS.filter((project) => project.category === category);

  return (
    <div className="dev-page">
      {/* ------------------------------ Hero ------------------------------ */}
      <section className="dev-hero" aria-label="Rakshak Patel, full-stack developer">
        <div className="dev-hero-grid fin-grid" aria-hidden="true" />
        <div className="dev-hero-glow dev-hero-glow--lime" aria-hidden="true" />
        <div className="dev-hero-glow dev-hero-glow--blue" aria-hidden="true" />

        <div className="gmp-container dev-hero-inner">
          <div className="dev-hero-copy">
            <Reveal>
              <Chip>Developer · Rakshak Patel</Chip>
            </Reveal>
            <Reveal delay={0.06}>
              <h1 className="dev-title">
                Full-stack developer.
                <br />
                Building IPOX <span className="dev-title-hl">end to end.</span>
              </h1>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="dev-lead">
                I&apos;m Rakshak Patel, a full-stack web and app developer from Bangalore specializing
                in AI, scalable systems and modern web applications. I design and build IPOX from the
                IPO data layer to this landing page.
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <div className="dev-hero-actions">
                <Button to="/admin" variant="ink" arrow>
                  Admin login
                </Button>
                <Button href={RESUME_URL} variant="ghost" icon={<FileText size={14} aria-hidden="true" />}>
                  Résumé
                </Button>
                <Button href={GITHUB_URL} variant="ghost" icon={<Github size={14} aria-hidden="true" />}>
                  GitHub
                </Button>
              </div>
            </Reveal>
            <Reveal delay={0.24}>
              <div className="dev-stats" aria-label="Developer highlights">
                {STATS.map((stat) => (
                  <div className="dev-stat" key={stat.label}>
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.14} className="dev-hero-aside">
            <aside className="dev-hero-card">
              <div className="dev-hero-photo">
                <img
                  src="/developer-rakshak.jpg"
                  alt="Rakshak Patel, full-stack developer and creator of IPOX"
                  loading="eager"
                />
                <span className="dev-hero-shade" aria-hidden="true" />
                <div className="dev-hero-badges">
                  <span className="dev-status">
                    <i aria-hidden="true" />
                    Open to opportunities
                  </span>
                  <span className="dev-hero-tag">IPOX · CREATOR</span>
                </div>
                <div className="dev-hero-id">
                  <span>Developer · IPOX</span>
                  <strong>Rakshak Patel</strong>
                  <small>Full-stack Web &amp; App Developer</small>
                </div>
              </div>
              <div className="dev-hero-body">
                <div className="dev-hero-facts">
                  <div className="dev-hero-fact">
                    <span>
                      <MapPin size={11} aria-hidden="true" />
                      Based in
                    </span>
                    <strong>Bangalore, India</strong>
                  </div>
                  <div className="dev-hero-fact">
                    <span>
                      <Briefcase size={11} aria-hidden="true" />
                      Currently
                    </span>
                    <strong>AMILO AI · Project Developer</strong>
                  </div>
                </div>
                <div className="dev-hero-foot">
                  <Button to="/admin" variant="lime" size="sm" arrow>
                    Open admin login
                  </Button>
                  <span className="dev-hero-lock">
                    <LockKeyhole size={11} aria-hidden="true" />
                    Password protected
                  </span>
                </div>
              </div>
            </aside>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------- Projects ----------------------------- */}
      <section className="dev-section" id="projects" aria-label="Projects by Rakshak Patel">
        <div className="gmp-container">
          <div className="dev-section-head">
            <div>
              <Reveal>
                <span className="dev-kicker">Selected work · {PROJECTS.length} projects</span>
              </Reveal>
              <Reveal delay={0.05}>
                <h2 className="dev-heading">Things I&apos;ve designed, built and shipped.</h2>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="dev-sub">
                  From my portfolio: AI platforms, SaaS tools, mobile apps and web experiences — each
                  one live and open to explore.
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.12} className="dev-section-head-side">
              <Button href={PORTFOLIO_URL} variant="ghost" size="sm" arrow>
                Visit portfolio
              </Button>
            </Reveal>
          </div>

          <Reveal delay={0.08}>
            <div className="dev-filter-bar">
              <div className="dev-filters" role="tablist" aria-label="Filter projects by category">
                {CATEGORIES.map((item) => {
                  const count =
                    item === 'All'
                      ? PROJECTS.length
                      : PROJECTS.filter((project) => project.category === item).length;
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
                      <span className="dev-filter-count">{count}</span>
                    </button>
                  );
                })}
              </div>
              <span className="dev-filter-showing">
                Showing <strong>{filteredProjects.length}</strong> of {PROJECTS.length}
              </span>
            </div>
          </Reveal>

          <div className="dev-grid" id="dev-projects-grid" role="tabpanel" aria-live="polite">
            {filteredProjects.map((project, index) => {
              const order = PROJECTS.findIndex((item) => item.title === project.title) + 1;
              return (
                <Reveal key={project.title} delay={(index % 3) * 0.045} className="dev-card-cell">
                  <article
                    className="dev-card"
                    data-cat={CATEGORY_SLUG[project.category]}
                  >
                    <div className="dev-card-cover">
                      <div className="dev-card-top">
                        <span className="dev-card-cat">{project.category}</span>
                        <span className="dev-card-idx">
                          {String(order).padStart(2, '0')} / {PROJECTS.length}
                        </span>
                      </div>
                      <span className="dev-card-mono" aria-hidden="true">
                        {monogram(project.title)}
                      </span>
                    </div>
                    <div className="dev-card-body">
                      <h3 className="dev-card-title">{project.title}</h3>
                      <p className="dev-card-desc">{project.description}</p>
                      <div className="dev-card-tech">
                        {project.technologies.slice(0, 4).map((tech) => (
                          <span key={tech}>{tech}</span>
                        ))}
                        {project.technologies.length > 4 && (
                          <span>+{project.technologies.length - 4}</span>
                        )}
                      </div>
                      <div className="dev-card-foot">
                        <a
                          href={project.demoLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="dev-card-demo"
                        >
                          Visit live app
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </a>
                        <a
                          href={project.githubLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="dev-card-repo"
                          aria-label={`${project.title} source code on GitHub`}
                        >
                          <Github size={15} aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={0.06}>
            <div className="dev-portfolio-strip">
              <span className="dev-portfolio-note">
                Explore the full portfolio, résumé and more experiments online.
              </span>
              <div className="dev-portfolio-actions">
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

      {/* ------------------------------ About ------------------------------ */}
      <section className="dev-section dev-section--alt" id="about" aria-label="About Rakshak Patel">
        <div className="gmp-container">
          <div className="dev-about-grid">
            <div className="dev-about-main">
              <Reveal>
                <span className="dev-kicker">About Rakshak</span>
              </Reveal>
              <Reveal delay={0.05}>
                <h2 className="dev-heading">
                  Logic meets <span className="dev-title-hl">aesthetics.</span>
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="dev-about-lead">
                  I&apos;m a full-stack web and app developer who likes engineering high-performance
                  digital architectures where clean systems and thoughtful interfaces meet. IPOX is my
                  current focus — an IPO intelligence workspace built end to end.
                </p>
              </Reveal>

              <div className="dev-pillars">
                {PILLARS.map((pillar, index) => (
                  <Reveal key={pillar.title} delay={0.08 + index * 0.05}>
                    <div className="dev-pillar">
                      <span className="dev-pillar-icon">
                        <pillar.icon size={16} strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <strong>{pillar.title}</strong>
                      <p>{pillar.body}</p>
                    </div>
                  </Reveal>
                ))}
              </div>

              <Reveal delay={0.14}>
                <div className="dev-stack-block">
                  <span className="dev-mini-label">Current toolkit</span>
                  <div className="dev-stack">
                    {STACK.map((item) => (
                      <span key={item} className="dev-stack-chip">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.18}>
                <div className="dev-socials">
                  <Button
                    href={GITHUB_URL}
                    variant="ghost"
                    size="sm"
                    icon={<Github size={13} aria-hidden="true" />}
                  >
                    GitHub
                  </Button>
                  <Button
                    href={LINKEDIN_URL}
                    variant="ghost"
                    size="sm"
                    icon={<Linkedin size={13} aria-hidden="true" />}
                  >
                    LinkedIn
                  </Button>
                  <Button
                    href={RESUME_URL}
                    variant="ghost"
                    size="sm"
                    icon={<FileText size={13} aria-hidden="true" />}
                  >
                    Résumé
                  </Button>
                  <Button
                    href="mailto:rakshakpatel2005@gmail.com"
                    variant="ghost"
                    size="sm"
                    icon={<Mail size={13} aria-hidden="true" />}
                  >
                    Email
                  </Button>
                </div>
              </Reveal>
            </div>

            <div className="dev-about-side">
              <Reveal delay={0.08}>
                <div className="dev-facts-card">
                  <div className="dev-facts-head">
                    <span className="dev-panel-label dev-panel-label--dark">
                      <i className="dev-pulse" aria-hidden="true" />
                      At a glance
                    </span>
                    <ShieldCheck size={17} style={{ color: '#c7f464' }} aria-hidden="true" />
                  </div>
                  <div className="dev-facts-grid">
                    {FACTS.map((fact) => (
                      <div className="dev-fact" key={fact.label}>
                        <span className="dev-fact-icon">
                          <fact.icon size={14} strokeWidth={1.8} aria-hidden="true" />
                        </span>
                        <div>
                          <span className="dev-fact-label">{fact.label}</span>
                          <strong>{fact.value}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="dev-facts-foot">
                    <span className="dev-avail">
                      <i aria-hidden="true" />
                      Open to opportunities
                    </span>
                    <span>Bangalore · IST</span>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.14}>
                <div className="dev-admin-card">
                  <div className="dev-panel-head">
                    <span className="dev-panel-icon">
                      <LockKeyhole size={15} strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <span className="dev-panel-label">IPOX admin console</span>
                  </div>
                  <h3>Looking for the admin login?</h3>
                  <p>
                    The IPOX admin console lives behind a password-protected login. It tracks
                    sign-ins, user activity and the mail tools used to run the platform.
                  </p>
                  <ul className="dev-admin-list">
                    <li>
                      <CheckCircle2 size={13} aria-hidden="true" />
                      Protected admin API with JWT session
                    </li>
                    <li>
                      <Sparkles size={13} aria-hidden="true" />
                      Login history, users, stats and mail tools
                    </li>
                    <li>
                      <Bot size={13} aria-hidden="true" />
                      Separate from the investor dashboard
                    </li>
                  </ul>
                  <div className="dev-admin-foot">
                    <Button to="/admin" variant="ink" arrow>
                      Admin login
                    </Button>
                    <span className="dev-admin-lock">
                      <Layers3 size={12} aria-hidden="true" />
                      Restricted access
                    </span>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------- Experience & education ----------------------- */}
      <section className="dev-section" aria-label="Experience and education">
        <div className="gmp-container">
          <div className="dev-section-head">
            <div>
              <Reveal>
                <span className="dev-kicker">Experience &amp; education</span>
              </Reveal>
              <Reveal delay={0.05}>
                <h2 className="dev-heading">Learning by shipping.</h2>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="dev-sub">
                  Industry projects, technical training and a computer science degree — all pointed at
                  building real, usable software.
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.12} className="dev-section-head-side">
              <span className="dev-head-badge">
                <GraduationCap size={14} aria-hidden="true" />
                B.E. CSE · Class of 2027
              </span>
            </Reveal>
          </div>

          <div className="dev-resume-grid">
            <Reveal className="dev-exp-reveal">
              <div className="dev-exp-card">
                <div className="dev-panel-head">
                  <span className="dev-panel-icon">
                    <Briefcase size={15} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <div>
                    <span className="dev-panel-label">Experience</span>
                    <h3>Where I&apos;ve built</h3>
                  </div>
                </div>

                <div className="dev-exp-list">
                  {EXPERIENCE.map((item, index) => (
                    <article className="dev-exp-item" key={item.company}>
                      <span className="dev-exp-num">{String(index + 1).padStart(2, '0')}</span>
                      <div className="dev-exp-body">
                        <div className="dev-exp-top">
                          <div>
                            <h4>{item.company}</h4>
                            <span className="dev-exp-role">{item.role}</span>
                          </div>
                          <span className="dev-exp-badge">{item.badge}</span>
                        </div>
                        <p>{item.description}</p>
                        <div className="dev-chips dev-chips--dark">
                          {item.highlights.map((highlight) => (
                            <span key={highlight}>{highlight}</span>
                          ))}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </Reveal>

            <div className="dev-resume-side">
              <Reveal delay={0.06}>
                <div className="dev-panel dev-edu-card">
                  <div className="dev-panel-head">
                    <span className="dev-panel-icon">
                      <GraduationCap size={15} strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <span className="dev-panel-label">Education</span>
                    <span className="dev-score">{EDUCATION.score}</span>
                  </div>
                  <h3>{EDUCATION.degree}</h3>
                  <div className="dev-edu-meta">
                    {EDUCATION.institution} · {EDUCATION.period}
                  </div>
                  <p>{EDUCATION.description}</p>
                  <div className="dev-chips">
                    {EDUCATION.courses.map((course) => (
                      <span key={course}>{course}</span>
                    ))}
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <div className="dev-panel dev-cert-card">
                  <div className="dev-panel-head">
                    <span className="dev-panel-icon">
                      <Award size={15} strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <span className="dev-panel-label">Certifications</span>
                    <span className="dev-panel-count">{CERTIFICATIONS.length}</span>
                  </div>
                  <div className="dev-cert-grid">
                    {CERTIFICATIONS.map((cert) => (
                      <div className="dev-cert" key={cert.title}>
                        <div>
                          <strong>{cert.title}</strong>
                          <span>{cert.issuer}</span>
                        </div>
                        <em>{cert.year}</em>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </div>

          <Reveal delay={0.08}>
            <div className="dev-contact-strip">
              <span className="dev-contact-note">
                <Code2 size={15} aria-hidden="true" />
                Open to full-time roles, internships and freelance builds.
              </span>
              <div className="dev-contact-actions">
                <Button
                  href={PORTFOLIO_URL}
                  variant="ghost"
                  size="sm"
                  icon={<Globe size={13} aria-hidden="true" />}
                >
                  Full portfolio
                </Button>
                <Button
                  href="mailto:rakshakpatel2005@gmail.com"
                  variant="ink"
                  size="sm"
                  icon={<ExternalLink size={13} aria-hidden="true" />}
                >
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
        description="Open the IPOX dashboard to follow live IPOs, estimated growth moves, subscription demand and your own applications in one place."
        primaryLabel="Explore IPO Market"
        primaryTo="/dashboard"
        secondaryLabel="See the features"
        secondaryTo="/#features"
      />
    </div>
  );
}
