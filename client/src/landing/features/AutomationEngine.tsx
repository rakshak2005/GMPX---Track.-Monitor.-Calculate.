import type { CSSProperties } from 'react';
import { FLOW_STEPS, REGISTRAR_NODES, WIRE_PATHS } from './data';

/**
 * Signature visual of the redesigned features stage.
 * A IPOX intelligence core sits at the centre of the registrar network and
 * the five-step automation flow runs along the base of the canvas.
 * Every state shown here is an illustrative flow preview.
 */
export function AutomationEngine() {
  return (
    <article className="fs-engine features-reveal" aria-label="IPO automation engine — illustrative flow">
      <div className="fs-engine-bg" aria-hidden="true" />
      <div className="fs-engine-grid" aria-hidden="true" />

      <header className="fs-engine-head">
        <div className="fs-engine-bar">
          <span className="fs-engine-kicker">
            <i aria-hidden="true" />
            Automation engine
            <em>One desk · all registrars</em>
          </span>
          <span className="fs-demo-tag is-dark">Illustrative flow</span>
        </div>

        <div className="fs-engine-heading">
          <h3>All registrars. Auto-fetched.</h3>
          <p>
            IPOX polls the registrar for your PAN, updates your IPO Book and emails you when allotment
            is declared or estimated growth crosses the threshold you care about.
          </p>
        </div>
      </header>

      <div className="fs-orbital" aria-hidden="true">
        <svg
          className="fs-wires"
          viewBox="0 0 800 260"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <ellipse cx="400" cy="130" rx="292" ry="80" stroke="rgba(255,255,255,.07)" strokeDasharray="2 7" />
          <ellipse cx="400" cy="130" rx="196" ry="54" stroke="rgba(199,244,100,.12)" strokeDasharray="1 6" />

          {WIRE_PATHS.map((d) => (
            <path
              key={`base-${d}`}
              d={d}
              stroke="rgba(255,255,255,.1)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}

          {WIRE_PATHS.map((d, index) => (
            <path
              key={`flow-${d}`}
              d={d}
              className="fs-wire-flow"
              stroke="#C7F464"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray="0.1 10"
              vectorEffect="non-scaling-stroke"
              style={{
                animationDelay: `${-index * 0.45}s`,
                animationDuration: `${1.9 + index * 0.17}s`,
              }}
            />
          ))}
        </svg>

        <div className="fs-core">
          <span className="fs-core-inner">
            <span className="fs-core-halo" />
            <span className="fs-core-ring" />
            <span className="fs-core-ring two" />
            <span className="fs-core-orb">
              <svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
                <path
                  d="M5 22V15.4M11 22V10.4M17 22V12.6M23 22V6.4"
                  stroke="#0B1512"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="fs-core-tag">IPOX Core</span>
          </span>
        </div>

        {REGISTRAR_NODES.map((node, index) => (
          <span
            key={node.name}
            className="fs-node"
            style={
              {
                '--x': `${node.x}%`,
                '--y': `${node.y}%`,
                '--d': `${index * 0.45}s`,
              } as CSSProperties
            }
          >
            <span className="fs-node-chip">
              <i />
              {node.name}
            </span>
          </span>
        ))}

        <span className="fs-orbital-caption">
          <i />
          PAN-based allotment monitoring
        </span>
      </div>

      <ol className="fs-flow" aria-label="IPO automation flow">
        {FLOW_STEPS.map((step, index) => (
          <li
            key={step.title}
            className="fs-flow-step"
            style={{ '--i': index } as CSSProperties}
          >
            <span className="fs-flow-dot" aria-hidden="true" />
            <span className="fs-flow-text">
              <b>{String(index + 1).padStart(2, '0')}</b>
              <strong>{step.title}</strong>
              <small>{step.sub}</small>
            </span>
          </li>
        ))}
      </ol>
    </article>
  );
}
