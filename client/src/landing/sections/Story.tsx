import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMediaQuery, usePrefersReducedMotion } from '../hooks/useEnvironment';
import { storyStops } from '../utils/storyNav';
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

    const stops = storyStops();
    const snapPoints = isMobile
      ? [stops.hero, stops.features, stops.guide]
      : [stops.hero, stops.features, stops.guide, stops.dashboard];

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
          invalidateOnRefresh: true,
          // Hold on each section before snapping. A longer delay stops the page
          // from rushing past a stage as soon as the wheel stops.
          snap: {
            snapTo: snapPoints,
            duration: { min: 0.4, max: 1.25 },
            delay: 0.22,
            ease: 'power2.inOut',
          },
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
          // Stage 1 — Hero holds from 0 → 0.16.
          .to('.hero-globe', { scale: 1.14, yPercent: 5, duration: 0.08 }, 0.08)
          .to('.hero-copy', { yPercent: -8, duration: 0.07 }, 0.09)
          .to('.hero-foot', { autoAlpha: 0, duration: 0.04 }, 0.10)
          .to('.stage-hero', { autoAlpha: 0, duration: 0.04 }, 0.12)

          // Stage 2 — What's new / Features holds from 0.17 → 0.42.
          .to('.stage-features', { autoAlpha: 1, duration: 0.04 }, 0.16)
          .fromTo(
            '.features-reveal',
            { autoAlpha: 0, y: 18 },
            { autoAlpha: 1, y: 0, stagger: 0.008, duration: 0.05 },
            0.17,
          )
          .to('.features-reveal', { autoAlpha: 0, y: -16, stagger: 0.004, duration: 0.04 }, 0.41)
          .to('.stage-features', { autoAlpha: 0, duration: 0.04 }, 0.46)

          // Stage 3 — New to IPOs holds from 0.47 → the end.
          .to('.stage-vision', { autoAlpha: 1, duration: 0.04 }, 0.46)
          .fromTo(
            '.ipo-basics-card',
            { autoAlpha: 0, scale: 0.92, y: 20 },
            { autoAlpha: 1, scale: 1, y: 0, stagger: 0.006, duration: 0.05 },
            0.47,
          )
          .fromTo(
            '.vision-word',
            { opacity: 0.08, filter: 'blur(8px)', y: 18 },
            { opacity: 1, filter: 'blur(0px)', y: 0, stagger: 0.006, duration: 0.05 },
            0.47,
          )
          .fromTo('.ipo-formula', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.05 }, 0.52)
          .fromTo('.ipo-explore', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.05 }, 0.53);
      } else {
        timeline
          // Stage 1 — Hero holds from 0 → 0.16.
          .to('.hero-globe', { scale: 1.22, yPercent: 5, duration: 0.08 }, 0.08)
          .to('.hero-copy', { yPercent: -10, duration: 0.07 }, 0.09)
          .to('.hero-foot', { autoAlpha: 0, duration: 0.04 }, 0.10)
          .to('.stage-hero', { autoAlpha: 0, duration: 0.04 }, 0.12)

          // Stage 2 — What's new / Features holds from 0.17 → 0.36.
          .to('.stage-features', { autoAlpha: 1, duration: 0.04 }, 0.16)
          .fromTo(
            '.features-reveal',
            { autoAlpha: 0, y: 22 },
            { autoAlpha: 1, y: 0, stagger: 0.006, duration: 0.05 },
            0.17,
          )
          .to('.features-reveal', { autoAlpha: 0, y: -20, stagger: 0.004, duration: 0.04 }, 0.35)
          .to('.stage-features', { autoAlpha: 0, duration: 0.04 }, 0.40)

          // Stage 3 — New to IPOs holds from 0.41 → 0.58.
          .to('.stage-vision', { autoAlpha: 1, duration: 0.04 }, 0.40)
          .fromTo(
            '.ipo-basics-card',
            { autoAlpha: 0, scale: 0.94, y: 22 },
            { autoAlpha: 1, scale: 1, y: 0, stagger: 0.008, duration: 0.05 },
            0.41,
          )
          .fromTo(
            '.vision-word',
            { opacity: 0.08, filter: 'blur(9px)', y: 22 },
            { opacity: 1, filter: 'blur(0px)', y: 0, stagger: 0.006, duration: 0.05 },
            0.41,
          )
          .fromTo('.ipo-formula', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.05 }, 0.45)
          .fromTo('.ipo-explore', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.05 }, 0.46)
          .to('.ipo-basics-card', { autoAlpha: 0, y: -24, stagger: 0.004, duration: 0.05 }, 0.58)
          .to('.ipo-formula, .ipo-explore', { autoAlpha: 0, duration: 0.04 }, 0.58)
          .to('.stage-vision', { autoAlpha: 0, duration: 0.04 }, 0.62)

          // Stage 4 — Dashboard ("Everything you need...") holds to the end.
          .to('.stage-dashboard', { autoAlpha: 1, duration: 0.04 }, 0.62)
          .fromTo(
            '.dash-card',
            { y: 44, autoAlpha: 0, scale: 0.985 },
            { y: 0, autoAlpha: 1, scale: 1, duration: 0.08 },
            0.63,
          )
          .fromTo('.feature-row', { autoAlpha: 0, x: 18 }, { autoAlpha: 1, x: 0, stagger: 0.01, duration: 0.05 }, 0.65);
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
