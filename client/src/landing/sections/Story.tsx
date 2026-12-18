import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMediaQuery, usePrefersReducedMotion } from '../hooks/useEnvironment';
import { DashboardStage, FeaturesStage, HeroStage, VisionStage } from './StoryStages';

gsap.registerPlugin(ScrollTrigger);

export function Story() {
  const rootRef = useRef<HTMLElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const isMobile = useMediaQuery('(max-width: 820px)');
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      /*
       * Timeline positions are normalised progress values (0 → 1) used by
       * ScrollTrigger. The final `.set({}, {}, 1)` pins the timeline duration
       * to exactly 1 so a scroll progress of 0.25 always means timeline time
       * 0.25. Without it GSAP uses the last tween time as duration, which made
       * stages fade in/out at the wrong scroll positions and left content
       * half-visible at the old snap points.
       *
       * Deliberately no ScrollTrigger `snap`: mouse-wheel / trackpad scrolling
       * must stay free instead of jumping back to a stage point. Each stage
       * still has a long hold inside the timeline.
       */
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom bottom',
          // Slightly longer scrub lag + a taller story height keeps fast
          // wheel/trackpad gestures from skipping past a stage.
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (railFillRef.current) {
              railFillRef.current.style.transform = `scaleY(${self.progress})`;
            }
            if (railRef.current) {
              railRef.current.classList.toggle('on-light', self.progress < 0.55);
            }
          },
        },
      });

      if (isMobile) {
        timeline
          /* Stage 1 — Hero holds 0 → 0.10, exits by 0.17. */
          .to('.hero-globe', { scale: 1.14, yPercent: 5, duration: 0.06 }, 0.10)
          .to('.hero-copy', { yPercent: -8, duration: 0.05 }, 0.11)
          .to('.hero-foot', { autoAlpha: 0, duration: 0.03 }, 0.12)
          .to('.stage-hero', { autoAlpha: 0, duration: 0.03 }, 0.14)

          /* Stage 2 — What's new / Features holds 0.26 → 0.42, exits by 0.45. */
          .to('.stage-features', { autoAlpha: 1, duration: 0.03 }, 0.17)
          .fromTo(
            '.features-reveal',
            { autoAlpha: 0, y: 18 },
            { autoAlpha: 1, y: 0, stagger: 0.015, duration: 0.04 },
            0.18,
          )
          .fromTo(
            '.stage-features .fs-word',
            { opacity: 0, yPercent: 55, filter: 'blur(8px)' },
            { opacity: 1, yPercent: 0, filter: 'blur(0px)', stagger: 0.012, duration: 0.035 },
            0.19,
          )
          .fromTo(
            '.stage-features .fs-headline-mark',
            { scaleX: 0 },
            { scaleX: 1, duration: 0.04 },
            0.22,
          )
          .fromTo(
            '.stage-features .fs-headline-swoosh path',
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 0.04 },
            0.235,
          )
          .fromTo(
            '.stage-features .fs-wire-flow',
            { autoAlpha: 0 },
            { autoAlpha: 1, stagger: 0.004, duration: 0.03 },
            0.21,
          )
          .fromTo(
            '.stage-features .fs-node-chip',
            { autoAlpha: 0, scale: 0.82 },
            { autoAlpha: 1, scale: 1, stagger: 0.006, duration: 0.03 },
            0.21,
          )
          .fromTo(
            '.stage-features .fs-core-inner',
            { autoAlpha: 0, scale: 0.6 },
            { autoAlpha: 1, scale: 1, duration: 0.04 },
            0.21,
          )
          .to('.stage-features', { autoAlpha: 0, duration: 0.03 }, 0.42)

          /* Stage 3 — New to IPOs holds 0.57 → 1. */
          .to('.stage-vision', { autoAlpha: 1, duration: 0.03 }, 0.45)
          .fromTo(
            '.ipo-basics-card',
            { autoAlpha: 0, scale: 0.92, y: 20 },
            { autoAlpha: 1, scale: 1, y: 0, stagger: 0.006, duration: 0.04 },
            0.46,
          )
          .fromTo(
            '.vision-word',
            { opacity: 0.08, filter: 'blur(8px)', y: 18 },
            { opacity: 1, filter: 'blur(0px)', y: 0, stagger: 0.006, duration: 0.04 },
            0.46,
          )
          .fromTo('.ipo-formula', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.04 }, 0.52)
          .fromTo('.ipo-explore', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.04 }, 0.53)
          .set({}, {}, 1);
      } else {
        timeline
          /* Stage 1 — Hero holds 0 → 0.08, exits by 0.15. */
          .to('.hero-globe', { scale: 1.22, yPercent: 5, duration: 0.06 }, 0.08)
          .to('.hero-copy', { yPercent: -10, duration: 0.05 }, 0.09)
          .to('.hero-foot', { autoAlpha: 0, duration: 0.03 }, 0.10)
          .to('.stage-hero', { autoAlpha: 0, duration: 0.03 }, 0.12)

          /* Stage 2 — What's new / Features holds 0.24 → 0.35, exits by 0.38. */
          .to('.stage-features', { autoAlpha: 1, duration: 0.03 }, 0.15)
          .fromTo(
            '.features-reveal',
            { autoAlpha: 0, y: 18 },
            { autoAlpha: 1, y: 0, stagger: 0.012, duration: 0.04 },
            0.16,
          )
          .fromTo(
            '.stage-features .fs-word',
            { opacity: 0, yPercent: 55, filter: 'blur(8px)' },
            { opacity: 1, yPercent: 0, filter: 'blur(0px)', stagger: 0.01, duration: 0.035 },
            0.17,
          )
          .fromTo(
            '.stage-features .fs-headline-mark',
            { scaleX: 0 },
            { scaleX: 1, duration: 0.04 },
            0.20,
          )
          .fromTo(
            '.stage-features .fs-headline-swoosh path',
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 0.04 },
            0.21,
          )
          .fromTo(
            '.stage-features .fs-wire-flow',
            { autoAlpha: 0 },
            { autoAlpha: 1, stagger: 0.004, duration: 0.03 },
            0.19,
          )
          .fromTo(
            '.stage-features .fs-node-chip',
            { autoAlpha: 0, scale: 0.82 },
            { autoAlpha: 1, scale: 1, stagger: 0.005, duration: 0.03 },
            0.19,
          )
          .fromTo(
            '.stage-features .fs-core-inner',
            { autoAlpha: 0, scale: 0.6 },
            { autoAlpha: 1, scale: 1, duration: 0.04 },
            0.19,
          )
          .to('.stage-features', { autoAlpha: 0, duration: 0.03 }, 0.35)

          /* Stage 3 — New to IPOs holds 0.49 → 0.62, exits by 0.65. */
          .to('.stage-vision', { autoAlpha: 1, duration: 0.03 }, 0.38)
          .fromTo(
            '.ipo-basics-card',
            { autoAlpha: 0, scale: 0.94, y: 22 },
            { autoAlpha: 1, scale: 1, y: 0, stagger: 0.006, duration: 0.04 },
            0.39,
          )
          .fromTo(
            '.vision-word',
            { opacity: 0.08, filter: 'blur(9px)', y: 22 },
            { opacity: 1, filter: 'blur(0px)', y: 0, stagger: 0.006, duration: 0.04 },
            0.39,
          )
          .fromTo('.ipo-formula', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.04 }, 0.44)
          .fromTo('.ipo-explore', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.04 }, 0.45)
          .to('.stage-vision', { autoAlpha: 0, duration: 0.03 }, 0.62)

          /* Stage 4 — Dashboard holds 0.78 → 1. */
          .to('.stage-dashboard', { autoAlpha: 1, duration: 0.03 }, 0.65)
          .fromTo(
            '.dash-card',
            { y: 44, autoAlpha: 0, scale: 0.985 },
            { y: 0, autoAlpha: 1, scale: 1, duration: 0.07 },
            0.66,
          )
          .fromTo(
            '.feature-row',
            { autoAlpha: 0, x: 18 },
            { autoAlpha: 1, x: 0, stagger: 0.008, duration: 0.04 },
            0.68,
          )
          .set({}, {}, 1);
      }
    }, root);

    return () => ctx.revert();
  }, [isMobile, reduce]);

  return (
    <section
      id="story"
      ref={rootRef}
      className={`story ${reduce ? 'is-static' : ''}`}
      aria-label="GMPX IPO experience"
    >
      <div className="story-stage">
        <HeroStage />
        <FeaturesStage />
        <VisionStage />
        {!isMobile && <DashboardStage />}

        {!isMobile && (
          <div className="story-rail on-light" ref={railRef} aria-hidden="true">
            <span className="story-rail-label">IPO journey</span>
            <div className="story-rail-track">
              <div className="story-rail-fill" ref={railFillRef} />
              {[0, 33, 66, 100].map((top) => (
                <span key={top} className="story-rail-dot" style={{ top: `${top}%` }} />
              ))}
            </div>
            <span className="story-rail-label">01 — 04</span>
          </div>
        )}
      </div>
    </section>
  );
}
