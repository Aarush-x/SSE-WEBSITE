import { gsap } from 'gsap';
import { splitHeading } from './headings';

const sessionKey = 'sse:home-intro';
const maxStartupDelay = 550;
const hardTimeout = 5300;

function markFirstHomeVisit(): boolean {
  try {
    if (sessionStorage.getItem(sessionKey) !== null) return false;
    sessionStorage.setItem(sessionKey, 'seen');
    return true;
  } catch {
    return false;
  }
}

function isFreshLanding(): boolean {
  const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  const [firstContentfulPaint] = performance.getEntriesByName('first-contentful-paint', 'paint');
  const now = performance.now();

  return navigation?.type === 'navigate'
    && now - navigation.responseStart < maxStartupDelay
    && !firstContentfulPaint
    && document.visibilityState === 'visible'
    && !document.referrer.startsWith(`${location.origin}/`)
    && !location.search
    && !location.hash
    && window.scrollY === 0;
}

export function startIntro(): boolean {
  const overlay = document.querySelector<HTMLElement>('[data-brand-intro]');
  if (!overlay || location.pathname !== '/') return false;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !isFreshLanding()) return false;

  const homes = overlay.querySelector('[data-intro-line="homes"]');
  const families = overlay.querySelector('[data-intro-line="families"]');
  const name = overlay.querySelector('[data-intro-line="name"]');
  const rule = overlay.querySelector('[data-intro-rule]');
  const date = overlay.querySelector('[data-intro-date]');
  const skip = overlay.querySelector<HTMLButtonElement>('[data-intro-skip]');
  if (!homes || !families || !name || !rule || !date || !skip || !markFirstHomeVisit()) return false;

  const controller = new AbortController();
  const { signal } = controller;
  const context = gsap.context(() => {}, overlay);
  let timer = 0;
  let finished = false;
  let stopHeroReveal: (() => void) | undefined;

  const finish = (): void => {
    if (finished) return;
    finished = true;

    const restoreFocus = overlay.contains(document.activeElement);
    overlay.hidden = true;
    controller.abort();
    window.clearTimeout(timer);

    try {
      context.revert();
    } finally {
      stopHeroReveal?.();
      if (restoreFocus) {
        document.querySelector<HTMLElement>('#main-content')?.focus({ preventScroll: true });
      }
    }
  };

  try {
    skip.addEventListener('click', finish, { signal });
    overlay.addEventListener('animationend', (event) => {
      if (event.target === overlay) finish();
    }, { signal });
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') finish();
    }, { signal });
    document.addEventListener('focusin', (event) => {
      if (event.target instanceof Node && !overlay.contains(event.target)) finish();
    }, { signal });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') finish();
    }, { signal });
    window.addEventListener('scroll', finish, { passive: true, signal });
    window.addEventListener('pagehide', finish, { signal });
    motion.addEventListener('change', finish, { signal });
    timer = window.setTimeout(finish, hardTimeout);

    context.add(() => {
      gsap.set([homes, families, name], { yPercent: 110 });
      gsap.set(rule, { scaleX: 0 });
      gsap.set(date, { opacity: 0, y: 5 });

      const enter = { yPercent: 0, duration: 0.70, ease: 'power4.out' };
      const exit = { yPercent: -110, duration: 0.40, ease: 'power3.inOut' };
      const timeline = gsap.timeline({ paused: true, onComplete: finish })
        .to(homes, enter, 0)
        .to(homes, exit, 1.30)
        .to(families, enter, 1.70)
        .to(families, exit, 3.00)
        .to(name, { ...enter, duration: 0.80 }, 3.40)
        .to(rule, { scaleX: 1, duration: 0.48, ease: 'power3.out' }, 3.64)
        .to(date, { opacity: 1, y: 0, duration: 0.40, ease: 'power2.out' }, 3.74)
        .to(name, { ...exit, duration: 0.29 }, 4.20)
        .to([rule, date], { opacity: 0, y: -6, duration: 0.26, ease: 'power2.inOut' }, 4.21)
        .to(skip, { opacity: 0, duration: 0.24, ease: 'power2.inOut' }, 4.22)
        .to(overlay, { opacity: 0, duration: 0.51, ease: 'power2.inOut' }, 4.49);

      const hero = document.querySelector('[data-home-hero]');
      const heading = hero?.querySelector<HTMLElement>('[data-motion-heading], h1');
      if (heading) {
        timeline.call(() => {
          try {
            const split = splitHeading(heading);
            if (!split) return;
            let handoff: gsap.core.Tween | undefined;
            stopHeroReveal = () => {
              if (!stopHeroReveal) return;
              stopHeroReveal = undefined;
              try {
                handoff?.revert();
              } finally {
                split.revert();
              }
            };
            window.addEventListener('resize', stopHeroReveal, { once: true, signal });
            document.fonts.addEventListener('loadingdone', stopHeroReveal, { once: true, signal });
            handoff = gsap.fromTo(split.lines, { yPercent: 118 }, {
              yPercent: 0,
              duration: 0.51,
              stagger: { amount: 0.15 },
              ease: 'power4.out',
              delay: 0.06,
            });
          } catch {
            stopHeroReveal?.();
          }
        }, [], 4.20);
      }

      const supporting = hero?.querySelectorAll('[data-hero-reveal]:not(h1)');
      if (supporting?.length) {
        timeline.from(supporting, {
          y: 13,
          opacity: 0.78,
          duration: 0.48,
          stagger: { amount: 0.15 },
          ease: 'power3.out',
          immediateRender: false,
        }, 4.37);
      }

      overlay.hidden = false;
      timeline.play(0);
    });
  } catch {
    finish();
  }

  return !finished;
}
