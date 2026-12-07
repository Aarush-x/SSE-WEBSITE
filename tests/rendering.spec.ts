import { expect, test } from '@playwright/test';

for (const width of [390, 1440]) {
  test(`the business heading keeps two visible lines with late fonts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    let releaseFonts!: () => void;
    const fontsMayLoad = new Promise<void>((resolve) => { releaseFonts = resolve; });
    await page.route('**/*.woff2', async (route) => {
      await fontsMayLoad;
      await route.continue();
    });
    const state = () => page.locator('h1').evaluate((heading) => {
      const style = getComputedStyle(heading);
      const { height } = heading.getBoundingClientRect();
      return {
        height,
        lines: Math.round(height / parseFloat(style.lineHeight)),
      };
    });

    try {
      await page.goto('/business/', { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length > 0);
      const first = await state();
      expect(first.lines).toBe(2);
      releaseFonts();
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('h1 .motion-heading-line-mask')).toHaveCount(0);
      expect(await state()).toEqual(first);
    } finally {
      releaseFonts();
    }
  });
}

test('the opening covers the first paint while the intro module loads', async ({ page }) => {
  let releaseIntro!: () => void;
  const introMayLoad = new Promise<void>((resolve) => { releaseIntro = resolve; });
  await page.route('**/BrandIntro*.js', async (route) => {
    await introMayLoad;
    await route.continue();
  });

  try {
    await page.goto('/', { waitUntil: 'commit' });
    await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length > 0);
    const overlay = page.locator('[data-brand-intro]');
    await expect(overlay).toHaveAttribute('data-intro-pending', '');
    await expect(overlay).toBeVisible();
    await expect(overlay.locator('[data-intro-stage]')).toBeHidden();
    await page.waitForFunction(() => performance.now() >= 700);
    releaseIntro();
    await page.waitForLoadState('load');
    await expect(overlay).not.toHaveAttribute('data-intro-pending', '');
    await expect(overlay).not.toHaveAttribute('hidden', '');
    await expect(overlay).toBeVisible();
  } finally {
    releaseIntro();
  }
});
