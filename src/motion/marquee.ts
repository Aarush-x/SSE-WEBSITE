const pixelsPerSecond = 38;

export function startMarquee(): void {
  const root = document.querySelector<HTMLElement>('[data-brand-marquee]');
  if (root) connectMarquee(root);
}

function connectMarquee(root: HTMLElement): void {
  const viewport = root.querySelector<HTMLElement>('[data-marquee-viewport]');
  const track = root.querySelector<HTMLElement>('[data-marquee-track]');
  const original = root.querySelector<HTMLElement>('[data-marquee-list]');
  const button = root.querySelector<HTMLButtonElement>('[data-marquee-toggle]');
  const label = button?.querySelector<HTMLElement>('[data-marquee-label]');
  if (!viewport || !track?.animate || !original || !button || !label) return;

  const controller = new AbortController();
  const { signal } = controller;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const copies: HTMLElement[] = [];
  let animation: Animation | undefined;
  let distance = 0;
  let frame = 0;
  let userPaused = false;
  let pageHidden = false;
  let resumedWithToggleFocus = false;
  let hovered = false;
  let inView = !('IntersectionObserver' in window);

  const syncPlayback = (): void => {
    const active = document.activeElement;
    const focused = viewport.contains(active)
      || (active === button && button.matches(':focus-visible') && !resumedWithToggleFocus);
    if (!animation) return;
    const paused = userPaused || hovered || focused || !inView || document.hidden || pageHidden;
    if (paused && animation.playState !== 'paused') animation.pause();
    if (!paused && animation.playState !== 'running') animation.play();
  };

  const restoreStatic = (): void => {
    animation?.cancel();
    animation = undefined;
    copies.splice(0).forEach((copy) => copy.remove());
    root.removeAttribute('data-marquee-active');
    button.hidden = true;
  };

  const rebuild = (): void => {
    const viewportWidth = viewport.clientWidth;
    if (reducedMotion.matches || !viewportWidth) {
      restoreStatic();
      return;
    }

    // The sequence owns its trailing gap, so the first tile of each copy lands at the same offset.
    const nextDistance = original.getBoundingClientRect().width;
    if (!nextDistance) return;

    const copyCount = Math.ceil(viewportWidth / nextDistance);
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

    if (!animation || Math.abs(distance - nextDistance) > .1) {
      const milliseconds = typeof animation?.currentTime === 'number' ? animation.currentTime : null;
      const duration = nextDistance * 1000 / pixelsPerSecond;
      const progress = milliseconds === null
        ? (viewport.scrollLeft % nextDistance) / nextDistance
        : (milliseconds * pixelsPerSecond / 1000 % distance) / distance;
      viewport.scrollLeft = 0;
      animation?.cancel();
      animation = track.animate(
        [{ transform: 'translateX(0)' }, { transform: `translateX(${-nextDistance}px)` }],
        { duration, iterations: Infinity },
      );
      animation.currentTime = progress * duration;
      distance = nextDistance;
    }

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
  reducedMotion.addEventListener('change', schedule, { signal });
  document.addEventListener('visibilitychange', syncPlayback, { signal });
  if (!size) window.addEventListener('resize', schedule, { signal });
  schedule();

  const dispose = (): void => {
    controller.abort();
    window.cancelAnimationFrame(frame);
    visibility?.disconnect();
    size?.disconnect();
    restoreStatic();
    root.removeAttribute('data-marquee-paused');
    label.textContent = 'Pause';
  };

  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) {
      dispose();
      return;
    }
    pageHidden = true;
    hovered = false;
    syncPlayback();
  }, { signal });
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    pageHidden = false;
    syncPlayback();
  }, { signal });
}
