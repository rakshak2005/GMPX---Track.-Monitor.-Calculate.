import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { AutomationEngine } from './AutomationEngine';
import { AiAssistDock } from './AiAssistDock';
import { MailPreview } from './MailPreview';
import { WorkspaceExplorer } from './WorkspaceExplorer';
import './features-stage.css';

/* ------------------------------------------------------------------ */
/* Stage 2 — What's new in GMPX                                       */
/* ------------------------------------------------------------------ */

const HEADLINE_LINE_ONE = ['Your', 'IPO', 'desk,'];

export function FeaturesStage() {
  return (
    <section id="features" className="stage stage-features grain fs-stage" aria-label="What is new in GMPX">
      <div className="stage-bg fs-stage-bg" aria-hidden="true" />
      <div className="fs-stage-grid fin-grid" aria-hidden="true" />
      <div className="fs-stage-glow fs-stage-glow-a" aria-hidden="true" />
      <div className="fs-stage-glow fs-stage-glow-b" aria-hidden="true" />
      <div className="fs-stage-orbit" aria-hidden="true" />

      <div className="fs-wrap">
        <div className="fs-intro">
          <div className="fs-intro-main features-reveal">
            <div className="fs-kicker">
              <span className="fs-kicker-dot" aria-hidden="true" />
              What&apos;s new in GMPX
            </div>

            <h2 className="fs-headline" aria-label="Your IPO desk, on autopilot.">
              <span className="fs-headline-line" aria-hidden="true">
                {HEADLINE_LINE_ONE.map((word, index) => (
                  <Fragment key={word}>
                    <span className="fs-word">{word}</span>
                    {index < HEADLINE_LINE_ONE.length - 1 ? ' ' : null}
                  </Fragment>
                ))}
              </span>
              <span className="fs-headline-line" aria-hidden="true">
                <span className="fs-word">on</span>{' '}
                <span className="fs-headline-accent">
                  <span className="fs-headline-mark" />
                  <span className="fs-word fs-word-italic">autopilot.</span>
                  <svg
                    className="fs-headline-swoosh"
                    viewBox="0 0 260 16"
                    preserveAspectRatio="none"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 11.5C58 4.5 128 2.5 257 7.5"
                      stroke="#8FD83C"
                      strokeWidth="3"
                      strokeLinecap="round"
                      pathLength={1}
                    />
                  </svg>
                </span>
              </span>
            </h2>
          </div>

          <div className="fs-intro-side features-reveal">
            <p className="fs-sub">
              AI checks, automatic registrar fetching, mail alerts and every tool you need to follow
              an IPO — one simple place.
            </p>

            <div className="fs-intro-row">
              <aside className="fs-plain" aria-label="In plain words">
                <span className="fs-plain-label">
                  <Sparkles size={11} strokeWidth={1.9} aria-hidden="true" />
                  In plain words
                </span>
                <p>
                  Apply once. GMPX watches the registrar, emails you the result, and keeps every
                  number in your IPO Book.
                </p>
              </aside>

              <div className="fs-actions">
                <Link to="/dashboard" className="fs-cta">
                  <span>Open the dashboard</span>
                  <span className="fs-cta-arrow" aria-hidden="true">
                    <ArrowRight size={15} strokeWidth={2} />
                  </span>
                </Link>
                <Link to="/developer" className="fs-dev-link">
                  <span className="fs-dev-avatar" aria-hidden="true">
                    RP
                  </span>
                  <span className="fs-dev-text">
                    Built by Rakshak <i>· more projects</i>
                  </span>
                  <ArrowUpRight size={12} strokeWidth={1.9} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="fs-system">
          <AutomationEngine />
          <div className="fs-docks">
            <AiAssistDock />
            <MailPreview />
          </div>
        </div>

        <WorkspaceExplorer />
      </div>
    </section>
  );
}
