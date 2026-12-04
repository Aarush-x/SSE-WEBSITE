# Specialist assignments

## Phase 2 specialist assignments

Phase 2 specialists used the configured GPT-6.2 Sol high profiles.

- **Creative audit:** Read-only audit of the existing production preview, home and interior compositions, responsive typography, narrative progression and draft brief. Report visual priorities for the hero, marquee, 1999 and Contact.
- **Motion audit:** Read-only audit of the existing GSAP code and templates. Propose five-second choreography, accessible masks, scroll ranges and cleanup for navigation, motion preferences and failed initialization.
- **Frontend:** Own `src/data/business.ts`, `src/pages/contact.astro`, and removal of `src/pages/showroom.astro`, `src/components/interior/ShowroomDetails.astro` and `src/components/home/ThresholdDrawing.astro`. Confirm contact links and address, build the responsive editorial Contact layout, and remove the route from central navigation. Root owns shared layout, the homepage, metadata and Render.
- **Brand asset specialist:** Verify manufacturer identities for all 20 names, acquire appropriately reusable genuine local logos where available, and keep a source and permissions record in `docs/BRAND_ASSETS.md`. Own `public/images/brands/` and `src/data/brands.ts`. Use a plain-text fallback for unclear identity, usage or source. Keep the exact portfolio order and distinguish the verified Havells relationship.
- **Motion implementation:** Own `src/motion/intro.ts`, `src/motion/story.ts` and `src/components/BrandIntro.astro`. Coordinate the intro handoff with the hero, create site-wide heading masks and grouped entrances, animate year digits and the retained expertise art, and use native document lifecycle plus bfcache cleanup. Root owns the shared mount and annotated templates.
- **Marquee implementation:** Own `src/components/home/BrandMarquee.astro` and `src/motion/marquee.ts`. Build a fixed-size, accessible progressive-enhancement rail with a seamless measured GSAP loop, pause control and manual reduced-motion fallback. Coordinate the data contract with the asset specialist and mounting with root.
- **Independent review:** Inspect the integrated production preview in Chromium. Cover desktop, tablet and mobile design, timing, narrative, contact targets, marquee accessibility and resize, history, reduced motion and console errors. Report prioritized findings with browser evidence. Root owns fixes and the production check.

## Review follow-through

The independent reviewer captured the initial and final production build at desktop, tablet and phone widths. The first pass identified title and Skip overlap during the transition, excess tablet hero height and a stray underline on the directions arrow. Motion ownership stayed with the motion specialist for the handoff fix. Root adjusted the tablet compositions, directions treatment and year spacing. The second pass rechecked these changes in the production preview and recorded its screenshot evidence in the QA report.

## Marquee logo follow-up

- **Identity audit.** Verify the exact Vasavi Pipes, Elltee, Trio and ELAC identities. Find standalone marks and document their original sources, reuse evidence and any ambiguous matches.
- **Usage audit.** Find authentic artwork for Panasonic, Anchor by Panasonic, V-Guard, ELAC and Philips Lighting. Check manufacturer terms and independently sourced alternatives.

Both assignments were read-only. Source and usage findings are recorded in [Brand assets](BRAND_ASSETS.md).
