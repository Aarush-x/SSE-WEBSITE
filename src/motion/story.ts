import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitHeading } from './headings';

const motionSections = '[data-motion-hero], [data-motion-section]';
const motionAllowed = '(prefers-reduced-motion: no-preference)';
let initialized = false;

export function startStory(introActive = false): void {
  if (initialized) return;
  initialized = true;
  gsap.registerPlugin(ScrollTrigger);

  let dispose = mountStory(introActive || Boolean(location.hash));
  window.addEventListener('pagehide', () => dispose());
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      dispose();
      dispose = mountStory(true);
    }
  });
}

function mountStory(skipHero: boolean): () => void {
  const motion = gsap.matchMedia();

  try {
    motion.add(motionAllowed, () => {
      const pending = new Set<() => void>();
      const controller = new AbortController();
      document.querySelectorAll<HTMLElement>(motionSections).forEach((section) => {
        if (section.hasAttribute('data-motion-hero')) {
          if (!skipHero && window.scrollY === 0) revealSection(section, pending);
          return;
        }

        ScrollTrigger.create({
          trigger: section,
          start: 'top 89%',
          once: true,
          onEnter: () => revealSection(section, pending),
        });
      });

      animateYear();
      animateExpertisePath();
      void document.fonts.ready.then(() => {
        if (!controller.signal.aborted) ScrollTrigger.refresh();
      });

      return () => {
        controller.abort();
        pending.forEach((finish) => finish());
      };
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

  return () => motion.revert();
}

function revealSection(section: HTMLElement, pending: Set<() => void>): void {
  const { top, bottom } = section.getBoundingClientRect();
  if (bottom <= 0 || top >= window.innerHeight) return;

  const headings = ownElements(section, '[data-motion-heading]');
  const items = ownElements(section, '[data-motion-item]');
  if (!headings.length && !items.length) return;

  const controller = new AbortController();
  const splits: ReturnType<typeof splitHeading>[] = [];
  let timer = 0;
  let animation: gsap.core.Timeline | undefined;

  const finish = (): void => {
    pending.delete(finish);
    controller.abort();
    window.clearTimeout(timer);
    animation?.revert();
    splits.forEach((split) => split.revert());
  };

  pending.add(finish);
  timer = window.setTimeout(finish, 1050);

  try {
    const { signal } = controller;
    window.addEventListener('resize', finish, { signal });
    document.fonts.addEventListener('loadingdone', finish, { signal });
    section.addEventListener('focusin', finish, { signal });

    animation = gsap.timeline({ paused: true, onComplete: finish });
    headings.forEach((heading) => {
      const split = splitHeading(heading);
      splits.push(split);
      if (split.lines.length) {
        animation?.fromTo(split.lines, { yPercent: 118 }, {
          yPercent: 0,
          duration: 0.60,
          stagger: { amount: 0.15 },
          ease: 'power4.out',
        }, 0);
      }
    });
    if (items.length) {
      animation.from(items, {
        y: 13,
        opacity: 0.69,
        duration: 0.48,
        stagger: { amount: 0.16 },
        ease: 'power3.out',
      }, headings.length ? 0.23 : 0);
    }
    animation.play(0);
  } catch {
    finish();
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

  gsap.fromTo(path, {
    strokeDasharray: '1 1',
    strokeDashoffset: '1',
  }, {
    strokeDashoffset: '0',
    ease: 'none',
    scrollTrigger: {
      trigger: path.ownerSVGElement,
      start: 'top 90%',
      end: 'bottom 48%',
      scrub: 0.32,
    },
  });
}
