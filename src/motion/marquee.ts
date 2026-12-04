import { gsap } from 'gsap';

const pixelsPerSecond = 38;

export function startMarquee(): void {
  let root: HTMLElement | null = null;
  let dispose: (() => void) | undefined;

  function unmount(): void {
    dispose?.();
    dispose = undefined;
    root = null;
  }

  function mount(): void {
    const next = document.querySelector<HTMLElement>('[data-brand-marquee]');
    if (next === root) return;

    unmount();
    root = next;
    if (root) dispose = connectMarquee(root);
  }

  document.addEventListener('astro:before-swap', unmount);
  document.addEventListener('astro:page-load', mount);
  window.addEventListener('pagehide', unmount);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) mount();
  });
  mount();
}

function connectMarquee(root: HTMLElement): (() => void) | undefined {
  const viewport = root.querySelector<HTMLElement>('[data-marquee-viewport]');
  const track = root.querySelector<HTMLElement>('[data-marquee-track]');
  const original = root.querySelector<HTMLElement>('[data-marquee-list]');
  const button = root.querySelector<HTMLButtonElement>('[data-marquee-toggle]');
  const label = button?.querySelector<HTMLElement>('[data-marquee-label]');
  if (!viewport || !track || !original || !button || !label) return;

  const controller = new AbortController();
  const { signal } = controller;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const copies: HTMLElement[] = [];
  let tween: gsap.core.Tween | undefined;
  let distance = 0;
  let frame = 0;
  let userPaused = false;
  let resumedWithToggleFocus = false;
  let hovered = false;
  let inView = !('IntersectionObserver' in window);

  const syncPlayback = (): void => {
    const active = document.activeElement;
    const focused = viewport.contains(active)
      || (active === button && button.matches(':focus-visible') && !resumedWithToggleFocus);
    tween?.paused(userPaused || hovered || focused || !inView || document.hidden);
  };

  const restoreStatic = (): void => {
    tween?.kill();
    tween = undefined;
    track.style.removeProperty('transform');
    copies.splice(0).forEach((copy) => copy.remove());
    root.removeAttribute('data-marquee-active');
    button.hidden = true;
  };

  const rebuild = (): void => {
    if (reducedMotion.matches || !viewport.clientWidth) {
      restoreStatic();
      return;
    }

    // The sequence owns its trailing gap, so the first tile of each copy lands at the same offset.
    const nextDistance = original.getBoundingClientRect().width;
    if (!nextDistance) return;

    const copyCount = Math.ceil(viewport.clientWidth / nextDistance);
    while (copies.length < copyCount) {
      const copy = original.cloneNode(true) as HTMLElement;
      copy.removeAttribute('data-marquee-list');
      copy.setAttribute('data-marquee-copy', '');
      copy.setAttribute('aria-hidden', 'true');
      copy.inert = true;
      copies.push(copy);
      track.append(copy);
    }
    while (copies.length > copyCount) copies.pop()?.remove();

    if (!tween || Math.abs(distance - nextDistance) > .1) {
      const progress = tween?.progress() ?? (viewport.scrollLeft % nextDistance) / nextDistance;
      tween?.kill();
      tween = gsap.fromTo(track, { x: 0 }, {
        x: -nextDistance,
        duration: nextDistance / pixelsPerSecond,
        ease: 'none',
        repeat: -1,
        paused: true,
      });
      tween.progress(progress);
      distance = nextDistance;
    }

    viewport.scrollLeft = 0;
    root.setAttribute('data-marquee-active', '');
    button.hidden = false;
    syncPlayback();
  };

  const schedule = (): void => {
    if (frame || signal.aborted) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      try {
        rebuild();
      } catch {
        restoreStatic();
      }
    });
  };

  const visibility = inView ? undefined : new IntersectionObserver(([entry]) => {
    inView = Boolean(entry?.isIntersecting);
    syncPlayback();
  });
  visibility?.observe(viewport);

  const size = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(schedule);
  size?.observe(viewport);
  size?.observe(original);

  button.addEventListener('click', () => {
    userPaused = !userPaused;
    resumedWithToggleFocus = !userPaused;
    root.toggleAttribute('data-marquee-paused', userPaused);
    label.textContent = userPaused ? 'Resume' : 'Pause';
    syncPlayback();
  }, { signal });

  viewport.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    hovered = true;
    syncPlayback();
  }, { signal });
  viewport.addEventListener('pointerleave', () => {
    hovered = false;
    syncPlayback();
  }, { signal });
  root.addEventListener('focusin', syncPlayback, { signal });
  root.addEventListener('focusout', (event) => {
    if (event.target === button) resumedWithToggleFocus = false;
    queueMicrotask(syncPlayback);
  }, { signal });
  original.addEventListener('load', schedule, { capture: true, signal });
  reducedMotion.addEventListener('change', schedule, { signal });
  document.addEventListener('visibilitychange', syncPlayback, { signal });
  window.addEventListener('resize', schedule, { signal });
  void document.fonts.ready.then(schedule);
  schedule();

  return () => {
    controller.abort();
    window.cancelAnimationFrame(frame);
    visibility?.disconnect();
    size?.disconnect();
    restoreStatic();
    root.removeAttribute('data-marquee-paused');
    label.textContent = 'Pause';
  };
}
