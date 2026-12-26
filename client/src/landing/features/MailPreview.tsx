import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MAIL_PREVIEWS } from './data';

/**
 * Mail alerts notification deck. The three notification types are
 * user-selectable tabs so the preview never cycles on its own.
 */
export function MailPreview() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const current = MAIL_PREVIEWS[active];

  const select = (index: number, focus = false) => {
    setActive(index);
    if (focus) tabRefs.current[index]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = MAIL_PREVIEWS.length - 1;
    let next: number | null = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = active === last ? 0 : active + 1;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = active === 0 ? last : active - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;

    if (next !== null) {
      event.preventDefault();
      select(next, true);
    }
  };

  return (
    <aside className="fs-mail features-reveal" aria-label="Mail alerts — illustrative preview">
      <div className="fs-mail-head">
        <div className="fs-mail-bar">
          <span className="fs-tag fs-tag-mail">Mail alerts</span>
          <span className="fs-demo-tag is-dark">Illustrative preview</span>
        </div>
        <h3>Results in your inbox</h3>
        <p>Allotment declared, growth threshold crossed, or welcome notes.</p>
      </div>

      <div className="fs-mail-panel">
        <div
          className="fs-mail-tabs"
          role="tablist"
          aria-label="Notification types"
          onKeyDown={onKeyDown}
        >
          {MAIL_PREVIEWS.map((item, index) => (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={active === index}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={active === index ? 0 : -1}
              className={`fs-mail-tab ${active === index ? 'is-active' : ''}`}
              onClick={() => select(index)}
            >
              {item.tab}
            </button>
          ))}
        </div>

        <div className="fs-mail-deck">
          <span className="fs-mail-ghost one" aria-hidden="true" />
          <span className="fs-mail-ghost two" aria-hidden="true" />

          <AnimatePresence initial={false}>
            <motion.div
              key={current.id}
              id={`${baseId}-panel-${current.id}`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-${current.id}`}
              className="fs-mail-card"
              initial={reduce ? false : { opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: reduce ? 0 : 0.24, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <span className="fs-mail-card-icon" aria-hidden="true">
                <current.icon size={14} strokeWidth={1.9} />
              </span>
              <span className="fs-mail-card-text">
                <span className="fs-mail-card-meta">
                  {current.meta}
                  <i aria-hidden="true">now</i>
                </span>
                <strong>{current.subject}</strong>
                <small>{current.body}</small>
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </aside>
  );
}
