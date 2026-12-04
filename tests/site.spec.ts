import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const routes = [
  { path: '/', heading: /a legacy of trust/i },
  { path: '/about/', heading: /rooted in chennai/i },
  { path: '/expertise/', heading: /electrical supply for the way spaces are used/i },
  { path: '/business/', heading: /project and trade supply/i },
  { path: '/contact/', heading: /^contact$/i },
];

const missingPath = '/missing-page-qa/';
const widths = [360, 390, 768, 1280, 1440];

test.use({ reducedMotion: 'reduce' });

for (const width of widths) {
  test(`direct routes and layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });

    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() !== 'error') return;
      // Chrome logs the expected HTTP 404 on the deliberately missing page.
      if (page.url().endsWith(missingPath) && message.text().includes('404')) return;
      errors.push(message.text());
    });

    for (const { path, heading } of routes) {
      await test.step(path, async () => {
        const response = await page.goto(path);
        expect(response?.status()).toBe(200);
        await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(heading);
        await page.evaluate(() => document.fonts.ready);
        const dimensions = await page.evaluate(() => ({
          content: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth,
        }));
        expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
      });
    }

    const missing = await page.goto(missingPath);
    expect(missing?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/page couldn.t be found/i);
    await expect(page.getByRole('main').getByRole('link', { name: /home/i })).toHaveAttribute('href', '/');
    expect(errors).toEqual([]);
  });
}

test('all local links resolve from the built documents', async ({ page, request }) => {
  const links = new Set<string>();

  for (const { path } of [...routes, { path: missingPath }]) {
    await page.goto(path);
    const destinations = await page.locator('a[href]').evaluateAll((anchors) =>
      anchors.map((anchor) => anchor.getAttribute('href')),
    );
    for (const destination of destinations) {
      if (destination?.startsWith('/') && !destination.startsWith('//')) links.add(destination);
    }

    for (const localHash of destinations.filter((value) => value?.startsWith('#'))) {
      expect(localHash?.length).toBeGreaterThan(1);
      expect(await page.evaluate((hash) => document.getElementById(hash) !== null, localHash!.slice(1))).toBe(true);
    }
  }

  expect(links.has('/showroom/')).toBe(false);
  expect((await request.get('/showroom/')).status()).toBe(404);

  for (const link of links) {
    expect((await request.get(link)).status(), link).toBe(200);
  }
});

test('contact displays the confirmed address and opens the supplied destinations', async ({ page, context }) => {
  await page.goto('/contact/');
  const contact = page.getByRole('main');
  await expect(contact.getByRole('heading', { name: 'Sri Sai Electricals' })).toBeVisible();
  await expect(contact.locator('address')).toHaveText(
    /No\. 1\/1, Venkatesa Agraharam Rd, Mylapore,\s*Chennai – 600004, Tamil Nadu, India/,
  );
  await expect(contact.getByRole('link', { name: '+91 98413 12617' })).toHaveAttribute('href', 'tel:+919841312617');
  await expect(contact.getByRole('link', { name: 'raju.srisaielectricals@gmail.com' }))
    .toHaveAttribute('href', 'mailto:raju.srisaielectricals@gmail.com');
  const directions = contact.getByRole('link', { name: 'Get directions' });
  const maps = 'https://www.google.com/maps/search/?api=1&query=Sri+Sai+Electricals%2C+1%2F1+Venkatesa+Agraharam+Road%2C+Mylapore%2C+Chennai+600004';
  await expect(directions).toHaveAttribute('href', maps);
  await context.route('https://www.google.com/maps/search/**', (route) => route.fulfill({ body: 'Maps destination' }));
  const [popup] = await Promise.all([page.waitForEvent('popup'), directions.click()]);
  await expect(popup).toHaveURL(maps);
  await expect(contact.locator('svg, form')).toHaveCount(0);
  await expect(contact).not.toContainText(/showroom|relocat/i);
});

test('B2B project action reaches live contact route', async ({ page }) => {
  await page.goto('/business/');
  await expect(page.getByRole('term').filter({ hasText: /architects and interior designers/i })).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: 'Discuss your project' }).first().click();
  await expect(page).toHaveURL(/\/contact\/$/);
  await expect(page.getByRole('heading', { name: 'Contact', exact: true })).toBeVisible();
});

test('desktop keyboard skips to content, then navigates from the header', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();

  await page.goto('/');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Our story' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Our story' }))
    .toHaveAttribute('aria-current', 'page');
});

test.describe('mobile progressive navigation', () => {
  test.use({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });

  test('keyboard opens the native menu and visits a route with JS disabled', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('[data-brand-intro]')).toBeHidden();
    const summary = page.locator('header summary');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(summary).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(summary.locator('..')).toHaveAttribute('open', '');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Our story' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/about\/$/);
  });
});

for (const width of [390, 1440]) {
  test(`axe WCAG A and AA smoke on all routes at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });

    for (const { path } of [...routes, { path: missingPath }]) {
      await test.step(path, async () => {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(violations, path).toEqual([]);
      });
    }

    if (width === 390) {
      await page.goto('/');
      await page.locator('header summary').click();
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations, 'open mobile navigation').toEqual([]);
    }
  });
}

test('metadata is unique and the preview is closed to indexing', async ({ page, request }) => {
  const seenTitles = new Set<string>();
  const seenDescriptions = new Set<string>();

  for (const { path } of routes) {
    await page.goto(path);
    seenTitles.add(await page.title());
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toBeTruthy();
    seenDescriptions.add(description!);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', await page.title());
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', description!);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  }

  expect(seenTitles.size).toBe(routes.length);
  expect(seenDescriptions.size).toBe(routes.length);
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain('Disallow: /');

  await page.goto('/');
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
  expect(schema).toMatchObject({
    '@type': 'LocalBusiness',
    name: 'Sri Sai Electricals',
    foundingDate: '1999',
    telephone: '+919841312617',
    email: 'raju.srisaielectricals@gmail.com',
    address: {
      streetAddress: 'No. 1/1, Venkatesa Agraharam Rd, Mylapore',
      addressLocality: 'Chennai',
      postalCode: '600004',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
  });
});
