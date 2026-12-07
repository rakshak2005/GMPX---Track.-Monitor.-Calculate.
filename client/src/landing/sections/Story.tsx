import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMediaQuery, usePrefersReducedMotion } from '../hooks/useEnvironment';
import { DashboardStage, HeroStage, IntelStage, VisionStage } from './StoryStages';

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

    // Progress values where the story rests on a fully assembled section.
    // Scroll snapping stops between these points so each stage is readable.
    const stops = isMobile ? [0, 0.28, 0.7, 1] : [0, 0.3, 0.54, 0.8, 1];

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
          invalidateOnRefresh: true,
          snap: {
            snapTo: stops,
            duration: { min: 0.25, max: 1.3 },
            delay: 0.06,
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
          // Hero holds from 0 → 0.05, then hands off.
          .to('.hero-globe', { scale: 1.14, yPercent: 5, duration: 0.1 }, 0.05)
          .to('.hero-copy', { yPercent: -8, duration: 0.08 }, 0.06)
          .to('.hero-foot', { autoAlpha: 0, duration: 0.04 }, 0.08)
          .to('.stage-hero', { autoAlpha: 0, duration: 0.04 }, 0.13)

          // Basics arrive and hold through 0.42.
          .to('.stage-vision', { autoAlpha: 1, duration: 0.04 }, 0.14)
          .fromTo(
            '.ipo-basics-card',
            { autoAlpha: 0, scale: 0.92, y: 20 },
            { autoAlpha: 1, scale: 1, y: 0, stagger: 0.006, duration: 0.05 },
            0.15,
          )
          .fromTo(
            '.vision-word',
            { opacity: 0.08, filter: 'blur(8px)', y: 18 },
            { opacity: 1, filter: 'blur(0px)', y: 0, stagger: 0.006, duration: 0.05 },
            0.15,
          )
          .fromTo('.ipo-formula', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.05 }, 0.21)
          .to('.ipo-basics-card', { autoAlpha: 0, y: -20, stagger: 0.004, duration: 0.05 }, 0.42)
          .to('.stage-vision', { autoAlpha: 0, duration: 0.04 }, 0.47)

          // Intelligence arrives and holds to the end.
          .to('.stage-intel', { autoAlpha: 1, duration: 0.04 }, 0.48)
          .fromTo(
            '.intel-word',
            { opacity: 0.08, filter: 'blur(5px)' },
            { opacity: 1, filter: 'blur(0px)', stagger: 0.005, duration: 0.05 },
            0.48,
          )
          .fromTo('.intel-card', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.07 }, 0.48)
          .to('.intel-line', { strokeDashoffset: 0, duration: 0.1 }, 0.5)
          .to('.intel-area', { opacity: 1, duration: 0.07 }, 0.52)
          .fromTo(
            '.hotspot',
            { autoAlpha: 0, y: 12, scale: 0.94 },
            { autoAlpha: 1, y: 0, scale: 1, stagger: 0.014, duration: 0.05 },
            0.52,
          );
      } else {
        timeline
          // Hero holds from 0 → 0.05, then hands off.
          .to('.hero-globe', { scale: 1.22, yPercent: 5, duration: 0.1 }, 0.05)
          .to('.hero-copy', { yPercent: -10, duration: 0.08 }, 0.06)
          .to('.hero-foot', { autoAlpha: 0, duration: 0.04 }, 0.08)
          .to('.stage-hero', { autoAlpha: 0, duration: 0.04 }, 0.13)

          // Basics arrive and hold through 0.36.
          .to('.stage-vision', { autoAlpha: 1, duration: 0.04 }, 0.14)
          .fromTo(
            '.ipo-basics-card',
            { autoAlpha: 0, scale: 0.94, y: 22 },
            { autoAlpha: 1, scale: 1, y: 0, stagger: 0.008, duration: 0.05 },
            0.15,
          )
          .fromTo(
            '.vision-word',
            { opacity: 0.08, filter: 'blur(9px)', y: 22 },
            { opacity: 1, filter: 'blur(0px)', y: 0, stagger: 0.006, duration: 0.05 },
            0.15,
          )
          .fromTo('.ipo-formula', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.05 }, 0.2)
          .to('.ipo-basics-card', { autoAlpha: 0, y: -24, stagger: 0.004, duration: 0.05 }, 0.36)
          .to('.stage-vision', { autoAlpha: 0, duration: 0.04 }, 0.4)

          // Intelligence arrives and holds through 0.6.
          .to('.stage-intel', { autoAlpha: 1, duration: 0.04 }, 0.41)
          .fromTo(
            '.intel-word',
            { opacity: 0.08, filter: 'blur(5px)' },
            { opacity: 1, filter: 'blur(0px)', stagger: 0.005, duration: 0.05 },
            0.41,
          )
          .fromTo('.intel-card', { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.07 }, 0.41)
          .to('.intel-line', { strokeDashoffset: 0, duration: 0.1 }, 0.43)
          .to('.intel-area', { opacity: 1, duration: 0.07 }, 0.44)
          .fromTo(
            '.hotspot',
            { autoAlpha: 0, y: 14, scale: 0.92 },
            { autoAlpha: 1, y: 0, scale: 1, stagger: 0.016, duration: 0.05 },
            0.44,
          )
          .to('.stage-intel', { autoAlpha: 0, duration: 0.04 }, 0.6)

          // Dashboard arrives and holds to the end.
          .to('.stage-dashboard', { autoAlpha: 1, duration: 0.04 }, 0.61)
          .fromTo(
            '.dash-card',
            { y: 44, autoAlpha: 0, scale: 0.985 },
            { y: 0, autoAlpha: 1, scale: 1, duration: 0.08 },
            0.62,
          )
          .fromTo('.feature-row', { autoAlpha: 0, x: 18 }, { autoAlpha: 1, x: 0, stagger: 0.01, duration: 0.05 }, 0.64);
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
        <VisionStage />
        <IntelStage />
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
