import { gsap } from 'gsap';
import { hasSettledHeadingFonts, splitHeading } from './headings';

const motionSections = '[data-motion-hero], [data-motion-section]';
const motionAllowed = '(prefers-reduced-motion: no-preference)';
let initialized = false;

export function startStory(introActive = false): void {
  if (initialized) return;
  initialized = true;

  const played = new Set<HTMLElement>();
  let dispose = mountStory(introActive || Boolean(location.hash), played);
  window.addEventListener('pagehide', () => dispose());
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      dispose();
      dispose = mountStory(true, played);
    }
  });
}

function mountStory(skipHero: boolean, played: Set<HTMLElement>): () => void {
  const motion = gsap.matchMedia();
  const controller = new AbortController();

  motion.add(motionAllowed, () => {
    const pending = new Set<() => void>();
    const reveal = (section: HTMLElement): void => {
      played.add(section);
      revealSection(section, pending);
    };
    const observer = typeof IntersectionObserver === 'undefined' ? undefined : new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio <= 0) continue;
        const section = entry.target as HTMLElement;
        observer?.unobserve(section);
        reveal(section);
      }
    }, { threshold: 0.01 });

    document.querySelectorAll<HTMLElement>(motionSections).forEach((section) => {
      if (played.has(section)) return;
      if (section.hasAttribute('data-motion-hero')) {
        if (!skipHero && window.scrollY === 0) reveal(section);
        return;
      }
      observer?.observe(section);
    });

    return () => {
      observer?.disconnect();
      pending.forEach((finish) => finish());
    };
  });

  if (document.querySelector('[data-home-hero]')) {
    void mountHomeScrollMotion(controller.signal);
  }

  return () => {
    controller.abort();
    motion.revert();
  };
}

async function mountHomeScrollMotion(signal: AbortSignal): Promise<void> {
  const motion = gsap.matchMedia();

  try {
    const { ScrollTrigger } = await import('gsap/ScrollTrigger');
    if (signal.aborted) return;
    signal.addEventListener('abort', () => motion.revert(), { once: true });
    gsap.registerPlugin(ScrollTrigger);

    motion.add(motionAllowed, () => {
      animateYear();
      animateExpertisePath();
      void document.fonts.ready.then(() => {
        if (!signal.aborted) ScrollTrigger.refresh();
      });
    });

    motion.add(`${motionAllowed} and (min-width: 64rem)`, () => {
      const hero = document.querySelector('[data-home-hero]');
      const drawing = hero?.querySelector('[data-hero-reveal] svg');
      if (!hero || !drawing) return;

      gsap.to(drawing, {
        y: -14,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.4 },
      });
    });
  } catch {
    motion.revert();
  }
}

function revealSection(section: HTMLElement, pending: Set<() => void>): void {
  const { top, bottom } = section.getBoundingClientRect();
  if (bottom <= 0 || top >= window.innerHeight || section.contains(document.activeElement)) return;

  const headings = ownElements(section, '[data-motion-heading]');
  const items = ownElements(section, '[data-motion-item]');
  if (!headings.length && !items.length) return;

  const controller = new AbortController();
  const splits: NonNullable<ReturnType<typeof splitHeading>>[] = [];
  let timer = 0;
  let animation: gsap.core.Timeline | undefined;

  const finish = (): void => {
    if (controller.signal.aborted) return;
    pending.delete(finish);
    controller.abort();
    window.clearTimeout(timer);
    try {
      animation?.revert();
    } finally {
      splits.forEach((split) => split.revert());
    }
  };

  const start = (): void => {
    if (controller.signal.aborted || animation) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(finish, 1050);

    try {
      document.fonts.addEventListener('loadingdone', finish, { signal: controller.signal });
      animation = gsap.timeline({ paused: true, onComplete: finish });
      for (const heading of headings) {
        const split = splitHeading(heading);
        if (!split) continue;
        splits.push(split);
        animation.from(split.lines, {
          yPercent: 12,
          duration: 0.56,
          stagger: { amount: 0.1 },
          ease: 'power3.out',
        }, 0);
      }
      if (items.length) {
        animation.from(items, {
          y: 8,
          opacity: 0.86,
          duration: 0.44,
          stagger: { amount: 0.13 },
          ease: 'power3.out',
        }, splits.length ? 0.12 : 0);
      }
      if (animation.duration()) animation.play(0);
      else finish();
    } catch {
      finish();
    }
  };

  pending.add(finish);
  const { signal } = controller;
  window.addEventListener('resize', finish, { signal });
  section.addEventListener('focusin', finish, { signal });

  if (headings.every(hasSettledHeadingFonts)) {
    start();
  } else {
    // Keep native text visible while a requested display face is loading.
    document.fonts.addEventListener('loadingdone', () => {
      if (headings.every(hasSettledHeadingFonts)) start();
    }, { once: true, signal });
    timer = window.setTimeout(start, 120);
  }
}

function ownElements(section: HTMLElement, selector: string): HTMLElement[] {
  return Array.from(section.querySelectorAll<HTMLElement>(selector))
    .filter((element) => element.closest(motionSections) === section);
}

function animateYear(): void {
  const year = document.querySelector('[data-origin-year]');
  const digits = year?.querySelectorAll('[data-origin-digit]');
  if (!year || !digits?.length) return;

  const section = year.closest('[data-origin-section]');
  const progress = section?.querySelector('[data-origin-progress]');
  const reveal = gsap.timeline({
    scrollTrigger: {
      trigger: year,
      start: 'top 94%',
      end: 'center 58%',
      scrub: 0.27,
    },
  }).fromTo(digits, { yPercent: 108 }, {
    yPercent: 0,
    duration: 1,
    stagger: { amount: 0.56 },
    ease: 'none',
  }, 0);

  if (progress) {
    reveal.fromTo(progress, { scaleX: 0, transformOrigin: 'left center' }, {
      scaleX: 1,
      duration: reveal.duration(),
      ease: 'none',
    }, 0);
  }
}

function animateExpertisePath(): void {
  const path = document.querySelector<SVGPathElement>('[data-story-path]');
  if (!path?.ownerSVGElement) return;

  const length = path.getTotalLength();
  gsap.timeline({
    scrollTrigger: {
      trigger: path.ownerSVGElement,
      start: 'top bottom',
      end: 'bottom 35%',
      scrub: 0.9,
    },
  }).fromTo(path, {
    strokeDasharray: `${length} ${length}`,
    strokeDashoffset: length,
  }, {
    strokeDashoffset: 0,
    ease: 'none',
  });
}
