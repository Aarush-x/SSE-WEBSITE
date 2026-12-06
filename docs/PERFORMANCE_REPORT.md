# Sri Sai Electricals performance report

December 6, 2026 · Baseline `e48b618` · Performance commit `3d4f1d7213bcdc74eb29352bc112346d62155552`

## Root causes

- The browser discovered Cormorant Garamond through CSS, then swapped it in after first paint. The Business title was constrained to `11ch`, a width that changed with the font. On live desktop at 1440 px, Georgia Italic wrapped “trade supply.” across two rows. Cormorant Garamond Italic fit on one, taking the heading from about 322 px to 214 px. The rewrap reproduced with JavaScript blocked.
- GSAP SplitText changed the layout it was measuring. It split some headings while the display fonts were still loading and treated some authored breaks as visible at every width. On Expertise, one mask spanned two physical rows. On the homepage, the Relationships heading briefly gained a row at 360, 390 and 768 px. The original entrances also moved already painted text completely out of its mask.
- Live Chrome sometimes captured an outgoing native transition before the incoming document opted in through its stylesheet. It reported “ViewTransition opt-in disabled.” The destination faded from zero opacity when a transition did run. Chrome’s back/forward cache also restored the open mobile menu over the destination’s hero.
- The brand rail already had a measured loop and offscreen pause. Its visible loop still used a JavaScript-driven transform, with resize, image-load and font-ready callbacks for tiles whose dimensions were set in CSS. Restoring the page from history reset the rail position and user pause.

## Changes

- Retained the licensed, self-hosted Latin Cormorant Garamond and Manrope WOFF2 faces. The static HTML preloads regular Cormorant Garamond and Manrope, plus italic on routes with an italic hero. Preloads use the same hashed URLs as the CSS. Font-display optional and metric-adjusted local Georgia and Times fallbacks prevent late font swaps. The Business title uses an authored line break and a width in em units.
- Heading masks derive their line breaks from the browser’s rendered text. They preserve inline formatting and leave the native heading in place if the relevant face is still loading or temporary masks change its geometry. Entrances use short transforms with room for descenders and italic overhang. Cleanup restores the original nodes after completion, resize, focus, motion preference changes or page exit.
- One IntersectionObserver handles section entrances. ScrollTrigger loads only for the homepage’s year, connected path and desktop illustration. The story lifecycle reverts before history caching and restores scrubbed motion without replaying completed entrances. The intro keeps its three titles and five-second handoff. If the hero has already registered a first paint, the opening yields and leaves the session eligible for a future fresh landing.
- The destination opts into the native document transition from its inline head styles. The old snapshot fades over 140 ms while the incoming page is visible. Reduced-motion documents skip that transition. On history restore, the mobile menu closes and returns focus to its toggle when appropriate.
- The marquee moves through a single Web Animations transform at 38 px/s. One ResizeObserver tracks its viewport and sequence width. The animation pauses offscreen, on focus and hover, and when the document is hidden. The user’s pause and position survive a back/forward cache restore. The accessible list still exposes all 20 brands, with manual scrolling available in static and reduced-motion modes.

## Measurements

Chromium 158 on macOS, with 1440 × 900 desktop and 390 × 844 mobile emulation. Cold runs disabled the browser cache through CDP. Warm runs enabled the cache and repeated the navigation. A separate condition used 150 ms latency, 1.6 Mbps download, 0.75 Mbps upload and 4× CPU slowdown. Both static builds used the same local HTTP server implementation. Additional runs used Astro development and the live custom domain. Homepage timing samples used `/?perf` to measure ordinary content delivery separately from the opening.

The table shows representative throttled runs. CLS is the maximum session window of layout shifts without recent input. LCP is the last candidate observed during the sample window. In these runs visible layout stabilized while initial paint took longer on several routes. Lighthouse and the instrumented CDP snapshots use different throttling and sampling models.

| Route and viewport | Local LCP before → after | Local CLS before → after | Live LCP before → after | Live CLS before → after |
| --- | ---: | ---: | ---: | ---: |
| Business, desktop | 308 → 544 ms | 0.0481 → 0 | 556 → 768 ms | 0.0421 → 0 |
| Business, mobile | 296 → 376 ms | 0.0791 → 0 | 544 → 656 ms | 0.0791 → 0 |
| Expertise, desktop | 280 → 392 ms | 0.2024 → 0 | 564 → 668 ms | 0.2098 → 0 |
| Expertise, mobile | 284 → 376 ms | 0.2499 → 0 | 568 → 652 ms | 0.2499 → 0 |
| Home, desktop | 380 → 456 ms | 0.0825 → 0 | 624 → 668 ms | 0.0816 → 0 |
| Home, mobile | 376 → 428 ms | 0.0398 → 0 | 640 → 772 ms | 0.0400 → 0 |

The optimized static and live builds also recorded zero CLS on those routes in the sampled cold unthrottled and warm runs. The live baseline recorded 0.0441 CLS for the ordinary desktop Business load. At 390 px the baseline Business heading could pass through two, three and two lines during a slow font load. In the optimized build it held two lines at 390 and 1440 px when font responses were held until after first paint. Independent QA held the fonts for 1.4 seconds on Expertise and verified that its heading stayed at three lines in both viewports.

| Lighthouse 13.7 mobile, local static | Performance before → after | Accessibility before → after | LCP before → after |
| --- | ---: | ---: | ---: |
| Home | 100 → 100 | 100 → 100 | 1.20 → 1.05 s |
| Business | 100 → 100 | 100 → 100 | 0.75 → 0.75 s |

Lighthouse reported zero CLS and zero total blocking time in these four runs. The updated live homepage recorded performance 100, accessibility 100, and LCP of 0.94 s in a separate Lighthouse mobile run. On the Business route, the external JavaScript needed for motion decreased from about 51.0 KB to 30.5 KB when gzip-compressed locally. This compares built files and excludes inline scripts and HTTP revalidation.

The local scroll trace covered the homepage from top to bottom and back with slow and fast wheel input. The 95th-percentile animation-frame interval was 16.8 ms desktop and 16.7 ms mobile before and after. Neither trace recorded a sampled frame gap above 32 ms. Desktop traced layout and paint time fell from 7 to 4 ms and 14 to 9 ms respectively. With 4× mobile CPU slowdown, layout and paint time moved from 18 to 14 ms and 24 to 23 ms. Counts varied between runs. Field INP and real-user Core Web Vitals were unavailable. The navigation sample produced no usable INP estimate.

## Verification

- Astro type checking reported zero errors, warnings or hints. The production-mode static build succeeded. Playwright passed all 31 tests in installed Chrome, including the delayed-font regressions and the late intro regression.
- Direct loads, header navigation, CTAs, contact links, the custom 404, and no horizontal overflow passed at 360, 390, 768, 1280 and 1440 px. Axe WCAG A/AA smoke checks passed at 390 and 1440 px.
- Independent Chromium QA confirmed native transitions by touch, mouse and keyboard, repeated route navigation, and actual back/forward cache restoration. Reduced motion skipped transitions and restored the static brand rail. On mobile, Back closed the menu and Forward restored scroll position. No uncaught browser errors were observed on the verified local flows.
- The final fresh intro showed all three required phrases and completed in 5.01 seconds. Controlled module delays of 70, 110, 160 and 230 ms left the painted hero visible. In one ordinary run Chrome recorded first paint roughly one frame before the overlay was observed. Paint entries can be delivered after the paint occurs, so a one-frame overlap remains possible.
- Scroll tests confirmed the reversible 1999 digits and expertise drawing. The marquee retained its pause and position through real history restoration and kept one accessible list, including at 3840 px with visual duplicates.
- Baseline and optimized screenshots and traces were captured outside Git. The local evidence directories are `/private/tmp/sse-performance` and `/private/tmp/sse-qa-independent`.

The test device was a Mac with mobile viewport and CPU emulation. Physical mobile devices, non-Chromium browsers and real-user metrics remain unverified. A slow first visit can keep the metric-adjusted fallback face for that document. The custom face can render on later visits once cached. The Kluster review service returned a connection error, so automated Kluster review was unavailable.

## Deployment

The verified code was pushed to GitHub `main`. The Render Blueprint, custom-domain configuration, canonical and sitemap logic, robots policy, and public contact data were preserved. The existing Blueprint has `autoDeployTrigger: 'off'`.

The custom domain initially served the previous build. At 19:37 UTC it served the updated Business title markup, exact WOFF2 preloads, and the matching motion asset. All five production pages returned HTTP 200, and an unknown path returned the branded HTTP 404. Chromium verified the contact links and no horizontal overflow at 390 and 1440 px. Live click and history checks passed at both widths with zero uncaught page errors. Independent mobile QA saw the cold opening complete in 5.005 seconds and a warm-assets landing yield to the already painted hero. Back closed the mobile menu, restored focus and did not replay the intro. [GitHub performance commit](https://github.com/Aarush-x/SSE-WEBSITE/commit/3d4f1d7213bcdc74eb29352bc112346d62155552)

The live baseline also served `noindex, nofollow` and returned 404 for `/sitemap.xml`. Those were pre-existing deployment observations.
