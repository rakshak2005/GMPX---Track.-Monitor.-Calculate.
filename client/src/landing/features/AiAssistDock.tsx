import type { CSSProperties } from 'react';
import { Sparkles } from 'lucide-react';
import { AI_POINTS } from './data';

/**
 * AI Assist product-interface demonstration.
 * Light surface around a dark assistant console with a cycling status timeline
 * and a scanning indicator. Purely illustrative.
 */
export function AiAssistDock() {
  return (
    <aside className="fs-ai features-reveal" aria-label="AI assist — illustrative interface">
      <div className="fs-ai-bar">
        <span className="fs-tag fs-tag-ai">
          <Sparkles size={11} strokeWidth={1.8} aria-hidden="true" />
          AI assist
        </span>
        <span className="fs-status fs-status-ink">
          <i aria-hidden="true" />
          Checks when you sign in
        </span>
      </div>

      <div className="fs-ai-body">
        <div className="fs-ai-copy">
          <h3>AI that checks with you.</h3>
          <p>
            AI-assisted allotment checks and smart reminders that keep the right issue in front of
            you at the right time.
          </p>
        </div>

        <div className="fs-ai-console">
          <div className="fs-ai-console-head">
            <span className="fs-ai-console-id">
              <span className="fs-ai-pulse" aria-hidden="true">
                <Sparkles size={10} strokeWidth={2} />
              </span>
              IPOX AI
            </span>
            <em>Illustrative interface</em>
          </div>

          <ul className="fs-ai-steps">
            {AI_POINTS.map((point, index) => (
              <li
                key={point.label}
                className="fs-ai-step"
                style={{ '--i': index } as CSSProperties}
              >
                <span className="fs-ai-step-icon" aria-hidden="true">
                  <point.icon size={12} strokeWidth={1.8} />
                </span>
                <span className="fs-ai-step-text">
                  <strong>{point.label}</strong>
                  <small>{point.meta}</small>
                </span>
                <span className="fs-ai-step-signal" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </li>
            ))}
          </ul>

          <span className="fs-ai-scan" aria-hidden="true" />
        </div>
      </div>
    </aside>
  );
}
