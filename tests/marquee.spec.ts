import { expect, test, type Locator } from '@playwright/test';
import { brands } from '../src/data/brands';

async function position(track: Locator): Promise<number> {
  return track.evaluate((element) => new DOMMatrixReadOnly(getComputedStyle(element).transform).m41);
}

async function pausedPosition(track: Locator): Promise<number> {
  await expect.poll(() => track.evaluate((element) => {
    const [animation] = element.getAnimations();
    return animation?.playState === 'paused' && !animation.pending;
  })).toBe(true);
  return position(track);
}

test('the portfolio moves on a continuous rail and responds to pause, resize and reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?marquee-test');
  const section = page.getByRole('region', { name: /quality begins with/i });
  const track = section.locator('[data-marquee-track]');
  const list = section.locator('[data-marquee-list]');
  const copy = section.locator('[data-marquee-copy]').first();

  await section.scrollIntoViewIfNeeded();
  await expect(copy).toHaveAttribute('aria-hidden', 'true');
  await expect(copy).toHaveAttribute('inert', '');
  await expect(section.getByRole('listitem')).toHaveCount(20);
  await expect(list.locator('li')).toHaveCount(brands.length);

  const sequenceJoin = await track.evaluate((element) => {
    const [original, duplicate] = Array.from(element.children, (child) => child.getBoundingClientRect());
    return { distance: duplicate.left - original.left, width: original.width };
  });
  expect(sequenceJoin.distance).toBeCloseTo(sequenceJoin.width, 1);
  await expect.poll(() => position(track)).toBeLessThan(-4);

  const button = section.locator('[data-marquee-toggle]');
  await expect(button).toHaveAccessibleName('Pause brand marquee');
  await button.click();
  await expect(button).toHaveAccessibleName('Resume brand marquee');
  const paused = await pausedPosition(track);
  await page.waitForTimeout(180);
  expect(await position(track)).toBeCloseTo(paused, 1);
  await button.click();
  await expect.poll(() => position(track)).toBeLessThan(paused - 4);

  const viewport = section.locator('[data-marquee-viewport]');
  await viewport.hover();
  const hovered = await pausedPosition(track);
  await page.waitForTimeout(180);
  expect(await position(track)).toBeCloseTo(hovered, 1);
  await page.mouse.move(0, 0);
  await viewport.focus();
  const focused = await pausedPosition(track);
  await page.waitForTimeout(180);
  expect(await position(track)).toBeCloseTo(focused, 1);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(async () => (await list.boundingBox())?.width ?? Infinity).toBeLessThan(sequenceJoin.width);
  await expect(copy).toHaveAttribute('inert', '');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(button).toBeHidden();
  await expect(copy).toHaveCount(0);
  await expect.poll(() => position(track)).toBe(0);

  await viewport.evaluate((element) => { element.scrollLeft = element.scrollWidth; });
  expect(await viewport.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
});

test('all twenty brands remain available when scripts are blocked', async ({ page }) => {
  await page.route((url) => url.pathname === '/', async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), 'content-security-policy': "script-src 'none'" },
    });
  });
  await page.goto('/');
  const section = page.getByRole('region', { name: /quality begins with/i });
  await expect(section.getByRole('listitem')).toHaveCount(20);
  await expect(section.getByRole('button')).toHaveCount(0);
  const labels = await section.getByRole('listitem').evaluateAll((items) =>
    items.map((item) => item.querySelector('img')?.alt ?? item.textContent?.trim()),
  );
  expect(labels).toEqual(brands.map(({ name }) => name));
  expect(new Set(labels).size).toBe(20);
  for (const image of await section.getByRole('img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
  }
});
