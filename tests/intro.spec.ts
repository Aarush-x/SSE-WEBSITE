import { expect, test, type Page } from '@playwright/test';

const overlaySelector = '[data-brand-intro]';

type OpeningEvidence = { frames: string[]; start: number; end: number; clearAtHandoff: boolean | null };

async function visitOpening(page: Page): Promise<void> {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator(overlaySelector)).toBeVisible();
}

test('the intro holds each line, releases the hero and replays on refresh', async ({ page }) => {
  await page.addInitScript(() => {
    const opening: OpeningEvidence = { frames: [], start: 0, end: 0, clearAtHandoff: null };
    Object.assign(window, { opening });

    function sample(now: number) {
      const intro = document.querySelector<HTMLElement>('[data-brand-intro]');
      if (intro && !intro.hidden) {
        if (!opening.start) opening.start = now;
        for (const line of intro.querySelectorAll('[data-intro-line]')) {
          const mask = line.parentElement!.getBoundingClientRect();
          const visible = line.getBoundingClientRect();
          const maskCenter = (mask.top + mask.bottom) / 2;
          const lineCenter = (visible.top + visible.bottom) / 2;
          const copy = line.textContent!.trim();
          if (Math.abs(lineCenter - maskCenter) < 3 && !opening.frames.includes(copy)) {
            opening.frames.push(copy);
          }
        }
        if (opening.clearAtHandoff === null && Number(getComputedStyle(intro).opacity) < 0.95) {
          const signature = intro.querySelector('[data-intro-line="name"]')!;
          const signatureIsMasked = signature.getBoundingClientRect().bottom <= signature.parentElement!.getBoundingClientRect().top;
          const detailsAreClear = Array.from(intro.querySelectorAll('[data-intro-date], [data-intro-rule], [data-intro-skip]'))
            .every((element) => Number(getComputedStyle(element).opacity) < 0.02);
          opening.clearAtHandoff = signatureIsMasked && detailsAreClear;
        }
      } else if (opening.start) {
        opening.end = now;
        return;
      }
      requestAnimationFrame(sample);
    }

    requestAnimationFrame(sample);
  });

  await visitOpening(page);
  await expect(page.getByRole('button', { name: 'Skip intro' })).toBeVisible();
  await expect(page.locator(overlaySelector)).toBeHidden({ timeout: 5600 });
  await page.waitForFunction(() => {
    const evidence = window as Window & { opening?: OpeningEvidence };
    return !!evidence.opening?.end;
  });
  const result = await page.evaluate(() => {
    const evidence = window as Window & { opening?: OpeningEvidence };
    return evidence.opening;
  });

  expect(result?.frames).toEqual(['Powering homes.', 'Trusted by families.', 'Sri Sai Electricals.']);
  expect(result?.clearAtHandoff).toBe(true);
  expect(result!.end - result!.start).toBeGreaterThan(4600);
  expect(result!.end - result!.start).toBeLessThan(5500);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.reload();
  await expect(page.locator(overlaySelector)).toBeVisible();
  await expect(page.locator('[data-intro-line="homes"]')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
});

test('keyboard skip immediately transfers focus to the page', async ({ page }) => {
  await visitOpening(page);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Skip intro' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator(overlaySelector)).toBeHidden();
  await expect(page.getByRole('main')).toBeFocused();
  await page.getByRole('main').getByRole('link', { name: 'Discuss your project' }).first().click();
  await expect(page).toHaveURL(/\/contact\/$/);
});

test('Escape dismisses the opening and history does not replay it', async ({ page }) => {
  await visitOpening(page);
  await page.keyboard.press('Escape');
  await expect(page.locator(overlaySelector)).toBeHidden();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'For business' }).click();
  await expect(page).toHaveURL(/\/business\/$/);
  await page.goBack();
  await expect(page.locator(overlaySelector)).toBeHidden();
  await page.goForward();
  await expect(page).toHaveURL(/\/business\/$/);
  await page.getByRole('banner').getByRole('link', { name: 'Sri Sai Electricals' }).click();
  await expect(page.locator(overlaySelector)).toBeHidden();
});

test('fresh inner route and internal return to home never activate the intro', async ({ page }) => {
  await page.goto('/about/');
  await expect(page.locator(overlaySelector)).toHaveCount(0);
  await page.getByRole('banner').getByRole('link', { name: 'Sri Sai Electricals' }).click();
  await expect(page.locator(overlaySelector)).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

for (const path of ['/#origins-title', '/?ref=direct']) {
  test(`fresh deep link ${path} leaves the hero accessible`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator(overlaySelector)).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
}

test('reduced motion removes the intro and preserves the complete story path', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator(overlaySelector)).toBeHidden();
  const path = page.locator('[data-story-path]');
  await expect(path).toBeVisible();
  await expect(path).toHaveCSS('stroke-dasharray', 'none');
});

test('an interior heading reveals by rendered line and restores its markup on resize', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const record = { lines: 0 };
    Object.assign(window, { headingReveal: record });
    new MutationObserver(() => {
      const count = document.querySelectorAll('h1 .motion-heading-line-mask').length;
      record.lines = Math.max(record.lines, count);
    }).observe(document, { childList: true, subtree: true });
  });

  await page.goto('/expertise/');
  const heading = page.getByRole('heading', { name: 'Electrical supply for the way spaces are used.' });
  await expect(heading).toBeVisible();
  await expect.poll(() => page.evaluate(() => {
    const state = window as Window & { headingReveal?: { lines: number } };
    return state.headingReveal?.lines ?? 0;
  })).toBeGreaterThan(1);

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(heading.locator('.motion-heading-line-mask')).toHaveCount(0);
  await expect(heading.locator('em')).toHaveText('spaces are used.');
});

test('native scroll advances the connected path and can reverse it', async ({ page }) => {
  await visitOpening(page);
  await page.keyboard.press('Escape');
  const path = page.locator('[data-story-path]');
  const remaining = () => path.evaluate((element: SVGPathElement) =>
    parseFloat(getComputedStyle(element).strokeDashoffset) / element.getTotalLength(),
  );

  await expect.poll(remaining).toBeGreaterThan(0.99);
  const halfway = await path.evaluate((element: SVGPathElement) => {
    const { top, bottom } = element.ownerSVGElement!.getBoundingClientRect();
    return scrollY + (top + bottom - innerHeight * 1.35) / 2;
  });
  await page.evaluate((y) => window.scrollTo(0, y), halfway);
  await expect.poll(async () => Math.abs((await remaining()) - 0.5)).toBeLessThan(0.05);
  await path.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, innerHeight * 0.6));
  await expect.poll(remaining).toBeLessThan(0.01);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(remaining).toBeGreaterThan(0.99);
});

test('the legacy year staggers on scroll, reverses and settles for reduced motion', async ({ page }) => {
  await visitOpening(page);
  await page.keyboard.press('Escape');
  await page.evaluate(() => document.fonts.ready);
  const year = page.locator('[data-origin-year]');
  const digits = year.locator('[data-origin-digit]');
  await expect(digits).toHaveCount(4);

  const offsets = () => digits.evaluateAll((elements) => elements.map((element) => {
    const transform = getComputedStyle(element).transform;
    return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42;
  }));
  await expect.poll(async () => Math.min(...await offsets())).toBeGreaterThan(30);

  const range = await year.evaluate((element) => {
    const { top, height } = element.getBoundingClientRect();
    const y = window.scrollY + top;
    return { start: y - innerHeight * 0.94, end: y + height / 2 - innerHeight * 0.58 };
  });
  await page.evaluate(({ start, end }) => window.scrollTo(0, (start + end) / 2), range);
  await expect.poll(async () => {
    const [first, , , last] = await offsets();
    return last - first;
  }).toBeGreaterThan(20);

  await page.evaluate(({ end }) => window.scrollTo(0, end + innerHeight * 0.1), range);
  await expect.poll(async () => Math.max(...await offsets())).toBeLessThan(1);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(async () => Math.min(...await offsets())).toBeGreaterThan(30);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(offsets).toEqual([0, 0, 0, 0]);
});

test('script failure exposes the static home and its project link', async ({ page }) => {
  await page.route('**/*', (route) =>
    route.request().resourceType() === 'script' ? route.abort('failed') : route.continue(),
  );
  await page.goto('/');
  await expect(page.locator(overlaySelector)).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('[data-story-path]')).toHaveCSS('stroke-dasharray', 'none');
  for (const digit of await page.locator('[data-origin-digit]').all()) {
    await expect(digit).toHaveCSS('transform', 'none');
  }
  await page.getByRole('main').getByRole('link', { name: 'Discuss your project' }).first().click();
  await expect(page).toHaveURL(/\/contact\/$/);
});

test('the intro plays when session storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      get() { throw new DOMException('Storage denied for QA', 'SecurityError'); },
    });
  });
  await visitOpening(page);
  await page.keyboard.press('Escape');
  await expect(page.locator(overlaySelector)).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('watchdog dismisses a stalled animation and restores interaction', async ({ page }) => {
  await page.addInitScript(() => {
    const requestFrame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => requestFrame((time) => {
      if (!document.documentElement.hasAttribute('data-qa-stall-frames')) callback(time);
    });
  });

  await visitOpening(page);
  await page.evaluate(() => document.documentElement.setAttribute('data-qa-stall-frames', ''));
  await expect(page.locator(overlaySelector)).toBeHidden({ timeout: 5600 });
  await page.getByRole('main').getByRole('link', { name: 'Discuss your project' }).first().click();
  await expect(page).toHaveURL(/\/contact\/$/);
});
