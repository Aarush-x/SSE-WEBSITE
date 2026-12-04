# Sri Sai Electricals Phase 2 QA

Verified the local production build with Node.js 26.0.0, Playwright 1.65.2 and headless Google Chrome 158 on macOS. A clean `npm ci` completed with zero audit advisories. Astro checked 29 files with zero errors, warnings or hints. The static build produced five public pages and the custom 404. The final suite passed **28 of 28 tests**.

## Functional, motion and accessibility results

| Check | Observed result |
| --- | --- |
| Routes and layout | Five routes returned HTTP 200 at 360, 390, 768, 1280 and 1440 px. Each had one main heading and no document-level horizontal overflow. Unknown paths and the retired `/showroom/` returned 404 locally. The link sweep found no reference to the retired route, and all rendered internal links resolved. |
| Contact | The confirmed Mylapore address and formatted phone appeared in the expected order on mobile and in the two-column spread on desktop. Tests verified the exact phone and email URI targets and the Maps link's new-tab behavior. The test intercepted Maps locally. A separate browser visit opened Google's actual search results. |
| Navigation | Desktop and mobile keyboard navigation, active route labels, skip links and the no-JavaScript native menu passed. Chromium emitted a native view transition for same-origin navigation. Browser back and forward preserved normal navigation and suppressed intro replay. A back/forward cache restore kept exactly one marquee copy. |
| Opening | Browser captures and frame timing showed each title in order and measured approximately 5.02 seconds on desktop and phone. The brand title and unfocused Skip cleared before the hero became visible. Tests covered keyboard skip and focus restoration, Escape, refresh, deep links, reduced motion, script failure, storage exceptions and stalled-frame recovery. |
| Chapter motion | Interior headings revealed by rendered line and restored their original markup on resize. The masked 1999 digits moved at different offsets, settled on one baseline and reversed with upward scrolling. The connected expertise path drew and reversed in native scrolling. A live reduced-motion change restored the static year and complete artwork. |
| Brand rail | All 20 brands appeared once to assistive technology. Seven local artwork files decoded. The measured 38 px/s loop crossed the copy boundary without a visible jump at 390, 1440 and 3840 px. Hover, focus, explicit pause and resume, resize, the inert duplicate and independent manual scrolling in reduced-motion and no-script states were exercised in Chrome. |
| Accessibility and errors | Axe reported zero WCAG A and AA violations across the five routes and the custom 404 at 390 and 1440 px, including a check with mobile navigation open. Route and motion checks reported zero unexpected browser errors. |
| SEO and Render | A synthetic HTTPS build emitted five canonicals and matching sitemap entries. A normal preview and a simulated Render pull-request preview excluded the sitemap and canonical links and disabled indexing. The 404 stayed noindex. The existing static Blueprint validated against Render's published JSON Schema. Its build and publish settings are `npm ci && npm run build` and `dist`. |

## Visual review and refinement

The first pass found the wordmark and Skip briefly overlapping the emerging hero, plus a tall single-column tablet composition and a decorative arrow with its own underline. The second pass confirmed the new title-to-hero timing on phone and desktop, the two-column 768 px openings and earlier visibility of the credibility strip, clearer year spacing and a single direction-link underline. At 768 px the credibility strip ended at 546 px and the full brand rail appeared within the 900 px review viewport.

Local evidence in the ignored `test-results/` directory includes both visual passes in `phase2-review/`, timed opening and legacy captures in `phase2-motion/`, and the logo contact sheet at `brand-assets/local-contact-sheet.png`.

## Mobile performance

Lighthouse 13.7.0 measured **100 performance** and **100 accessibility** on the local production homepage in mobile emulation. First and Largest Contentful Paint were 0.9 s, Speed Index was 1.0 s, Total Blocking Time was 0 ms and Cumulative Layout Shift was 0.003. See the local report at `test-results/phase2-lighthouse-mobile.json`.

```sh
npm ci
npm run check
npm run build
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' npm test -- --workers=2
```

## Remaining verification

- Google Maps loaded the exact supplied address query. Its visible results included a similarly named business on Mandaveli Street and did not confirm the supplied 1/1 Venkatesa Agraharam Road location. The site retains the supplied search URL. Phone and email checks verified their link destinations without placing a call or sending mail.
- Thirteen brands use names in place of artwork. The asset record explains identity and usage constraints and flags Trio for manufacturer confirmation. Owner approval of logo use and public copy remains part of publication. [Brand record](BRAND_ASSETS.md)
- Physical devices, Safari, Firefox, assistive technology and live Render routing were outside this local verification. Publication still requires the approved HTTPS origin and explicit authorization.
- Kluster returned `connectionError`. Its automatic review and dependency validation were unavailable.
