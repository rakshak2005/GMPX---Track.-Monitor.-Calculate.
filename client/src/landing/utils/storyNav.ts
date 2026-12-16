/**
 * Shared scroll positions for the cinematic landing story.
 *
 * Positions are timeline progress values (0 → 1) chosen inside each stage's
 * hold window where all of its content is fully visible. Keeping the numbers
 * in one place means the "Features" / "New to IPOs" links, the hero hint and
 * the ScrollTrigger story timeline always agree with each other.
 */
export interface StoryStops {
  hero: number;
  features: number;
  guide: number;
  dashboard: number;
}

export function storyStops(): StoryStops {
  const mobile =
    typeof window !== 'undefined' && window.matchMedia('(max-width: 820px)').matches;

  if (mobile) {
    // Mobile renders Hero → Features → New to IPOs in the story. The dashboard
    // is a standalone section that follows it.
    return { hero: 0, features: 0.34, guide: 0.78, dashboard: 1 };
  }

  return { hero: 0, features: 0.29, guide: 0.55, dashboard: 0.86 };
}

/**
 * Smooth-scroll the window to a stage inside the sticky story.
 * Returns false when there is no story on the current page (for example on
 * /products), so callers can fall back to normal anchor scrolling.
 */
export function scrollToStoryStage(progress: number): boolean {
  const story = document.getElementById('story');
  if (!story) return false;

  if (story.classList.contains('is-static')) {
    const target =
      progress <= 0.2 ? 'story' : progress <= 0.4 ? 'features' : progress <= 0.7 ? 'ipo-guide' : 'dashboard-preview';
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return true;
  }

  const top = story.getBoundingClientRect().top + window.scrollY;
  const distance = Math.max(0, story.offsetHeight - window.innerHeight);
  window.scrollTo({ top: top + distance * progress, behavior: 'smooth' });
  return true;
}
