import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { FEATURE_MODULES } from './data';
import { WORKSPACE_PREVIEWS } from './WorkspacePreviews';
import { useMediaQuery } from '../hooks/useEnvironment';

const EASE = [0.2, 0.7, 0.2, 1] as const;

/**
 * "Explore the GMPX workspace" — a tabbed product explorer. The navigation
 * rail sits on the left on desktop and becomes a swipe-friendly horizontal
 * strip on smaller screens. Every panel is a distinct miniature interface.
 */
export function WorkspaceExplorer() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const compact = useMediaQuery('(max-width: 820px)');
  const railRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const feature = FEATURE_MODULES[active];
  const Preview = WORKSPACE_PREVIEWS[feature.id];

  const select = (index: number, focus = false) => {
    setActive(index);
    if (focus) tabRefs.current[index]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = FEATURE_MODULES.length - 1;
    const key = event.key;
    let next: number | null = null;

    if (key === 'ArrowDown' || key === 'ArrowRight') next = active === last ? 0 : active + 1;
    else if (key === 'ArrowUp' || key === 'ArrowLeft') next = active === 0 ? last : active - 1;
    else if (key === 'Home') next = 0;
    else if (key === 'End') next = last;

    if (next !== null) {
      event.preventDefault();
      select(next, true);
    }
  };

  /* Keep the active tab visible when the rail scrolls horizontally (mobile). */
  useEffect(() => {
    const rail = railRef.current;
    const tab = tabRefs.current[active];
    if (!rail || !tab) return;
    if (rail.scrollWidth <= rail.clientWidth + 4) return;

    const target = tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2;
    rail.scrollTo({ left: Math.max(0, target), behavior: reduce ? 'auto' : 'smooth' });
  }, [active, compact, reduce]);

  return (
    <section className="fs-workspace features-reveal" aria-labelledby="fs-workspace-title">
      <div className="fs-ws-rail">
        <div className="fs-ws-rail-head">
          <h3 id="fs-workspace-title">Explore the GMPX workspace</h3>
          <p>
            <span>All features · 08 modules</span>
            <span>One connected IPO workspace</span>
          </p>
        </div>

        <div
          className="fs-ws-tabs"
          role="tablist"
          aria-label="GMPX workspace modules"
          aria-orientation={compact ? 'horizontal' : 'vertical'}
          ref={railRef}
          onKeyDown={onKeyDown}
        >
          {FEATURE_MODULES.map((item, index) => {
            const isActive = active === index;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`fs-tab-${item.id}`}
                aria-selected={isActive}
                aria-controls={`fs-panel-${item.id}`}
                tabIndex={isActive ? 0 : -1}
                className={`fs-ws-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => select(index)}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse' && !isActive) setActive(index);
                }}
              >
                <span className="fs-ws-tab-num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <item.icon size={14} strokeWidth={1.75} className="fs-ws-tab-icon" aria-hidden="true" />
                <span className="fs-ws-tab-title">{item.title}</span>
                <span className="fs-ws-tab-mark" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="fs-ws-stage">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={feature.id}
            id={`fs-panel-${feature.id}`}
            role="tabpanel"
            aria-labelledby={`fs-tab-${feature.id}`}
            tabIndex={0}
            className="fs-ws-panel"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -8 }}
            transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
          >
            <div className="fs-ws-panel-head">
              <div className="fs-ws-panel-copy">
                <span className="fs-ws-panel-kicker">
                  Module {String(active + 1).padStart(2, '0')} · {feature.group}
                </span>
                <h4>{feature.title}</h4>
                <p>{feature.note}</p>
              </div>

              <div className="fs-ws-panel-actions">
                <span className="fs-demo-tag is-light">Illustrative preview</span>
                <Link to={feature.to} className="fs-ws-link">
                  {feature.cta}
                  <ArrowUpRight size={14} strokeWidth={1.9} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="fs-ws-preview" aria-hidden="true">
              <Preview />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
