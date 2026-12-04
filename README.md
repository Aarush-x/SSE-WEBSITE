# Sri Sai Electricals

A static, photo-independent showcase for electrical supply in Chennai. The site covers the founding story, product expertise, business and wholesale supply, manufacturer portfolio and contact information.

## Run locally

Use Node.js 26.0.0, pinned in `.node-version`. Dependencies are locked in `package-lock.json`. The source uses Astro, TypeScript and GSAP. Manrope and Cormorant Garamond are self-hosted under the SIL Open Font License. Their license notices are in `public/licenses/`.

```sh
npm ci
npm run dev
```

The dev server prints the local address. To verify the production build:

```sh
npm run check
npm run build
npx playwright install chromium
npm test
```

The test command starts an Astro preview on port 4327. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to use an existing Chrome or Chromium executable. To keep a Playwright browser installation within the repository, set `PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/playwright"` for both installation and testing. For a manual production preview, run `npm run preview`.

## Update public information

- Edit the central business data for the confirmed address, email, display phone and Google Maps address query. Contact and homepage structured data use the same record. Keep the country code in the display number to generate the international phone link. [src/data/business.ts](src/data/business.ts)
- Update the brand list and its source record together. Keep genuine images under `public/images/brands/` and use the plain-text brand name when an asset remains pending. [Brand asset record](docs/BRAND_ASSETS.md)
- Review [the content inventory](docs/CONTENT.md) with the business owner, including the wording and current status of the Havells relationship.
- Use the [asset checklist](docs/ASSET_CHECKLIST.md) to verify rights for any new logo or photographs. The included line artwork and text wordmark are the default visual assets.

## Motion

The homepage title sequence runs for about five seconds on the first eligible visit and has a separate dismissal watchdog. Grouped headings and supporting elements opt in using `data-motion-section`, `data-motion-heading` and `data-motion-item`. Home adds the scrubbed 1999 and expertise illustration. The brand rail measures the rendered list and keeps one accessible copy. Reduced motion and failed scripts leave the full content available in HTML. Internal pages use native cross-document transitions in supporting browsers. [Design direction](docs/DESIGN.md)

## Prepare for Render

The Render static-site Blueprint builds with `npm ci && npm run build` and serves `dist/`. The five pages have their own HTML output and the build includes `404.html`.

Set `SITE_URL` to the approved HTTPS production origin after owner sign-off. The production build then includes canonical URLs, Open Graph URLs and `/sitemap.xml`. A build without `SITE_URL` emits noindex metadata and disallows crawling. Keep the variable unset for other previews. Render pull request previews ignore an inherited production origin. See the [Render instructions](docs/DEPLOYMENT.md) and [QA report](docs/QA_REPORT.md) for launch and deployment checks.
