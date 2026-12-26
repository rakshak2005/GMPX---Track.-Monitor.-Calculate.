import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Bot, X } from 'lucide-react';

const SHOW_DELAY_MS = 2600;
const SESSION_KEY = 'gmpx_ai_hint_seen';

/**
 * Small AI desk assistant bubble on the landing page. It nudges visitors
 * toward the Explore IPO Market button, which opens their dashboard.
 */
export function AiDeskHint() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY)) return;
    const timer = window.setTimeout(() => setOpen(true), SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const dismiss = () => {
    sessionStorage.setItem(SESSION_KEY, '1');
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          className="ai-desk-hint"
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.97 }}
          transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
          aria-label="AI desk tip"
        >
          <span className="ai-desk-robot" aria-hidden="true">
            <Bot size={17} strokeWidth={1.9} />
          </span>
          <div className="ai-desk-copy">
            <strong>Your AI desk is ready</strong>
            <p>
              Click <b>Explore IPO Market</b> and I&apos;ll open your dashboard with live estimated growth,
              allotments and your IPO book.
            </p>
            <Link to="/dashboard" className="ai-desk-link" onClick={dismiss}>
              Open my dashboard
              <ArrowUpRight size={11} aria-hidden="true" />
            </Link>
          </div>
          <button type="button" className="ai-desk-close" onClick={dismiss} aria-label="Dismiss AI tip">
            <X size={12} aria-hidden="true" />
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
