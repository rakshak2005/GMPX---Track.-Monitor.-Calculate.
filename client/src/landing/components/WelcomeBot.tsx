import { useEffect, useState } from 'react';
import { Bot, X } from 'lucide-react';
import { getAuthToken } from '../../services/api';

const SHOW_MS = 3000;

/**
 * Short three-second helper bubble for logged-out visitors. It points people
 * to the "Explore IPO Market" button instead of leaving them to guess where
 * the real dashboard lives.
 */
export function WelcomeBot() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (getAuthToken()) return;
    if (window.sessionStorage.getItem('gmpx_welcome_bot_seen') === '1') return;

    window.sessionStorage.setItem('gmpx_welcome_bot_seen', '1');
    const showTimer = window.setTimeout(() => setVisible(true), 450);
    const hideTimer = window.setTimeout(() => setVisible(false), 450 + SHOW_MS);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <aside className="gmpx-bot" role="status" aria-live="polite" aria-label="Welcome from GMPX bot">
      <div className="gmpx-bot-avatar" aria-hidden="true">
        <Bot size={18} strokeWidth={1.8} />
        <span className="gmpx-bot-live" />
      </div>
      <div className="gmpx-bot-copy">
        <strong>Hi, I&apos;m GMPX bot</strong>
        <p>
          New here? Click <em>Explore IPO Market</em> to open the real dashboard and see all GMPX
          features.
        </p>
        <div className="gmpx-bot-progress" aria-hidden="true">
          <span />
        </div>
      </div>
      <button
        type="button"
        className="gmpx-bot-close"
        aria-label="Dismiss welcome message"
        onClick={() => setVisible(false)}
      >
        <X size={13} />
      </button>
    </aside>
  );
}
