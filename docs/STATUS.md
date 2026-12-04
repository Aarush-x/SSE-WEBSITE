# Phase 2 status

The local site now has five public routes, a custom 404 and an enquiry path built around the confirmed address, email and phone. The former showroom route and relocation chapter are retired. The homepage leads from the five-second title sequence and project action through the brand portfolio, 1999, expertise and business supply.

The static Astro and Render setup uses the existing dependency lock. GSAP handles responsive heading reveals, grouped entrances, reversible 1999 and expertise scrubs, and the brand rail. Native document transitions preserve Astro's page URLs and browser history. The legacy and portfolio remain available with reduced motion or failed scripts.

Two rendered review passes led to a cleaner title-to-hero handoff, tighter tablet openings, adjusted year spacing and a clearer Contact link treatment. The clean install, Astro check, static build and all 28 Playwright tests passed. Local Lighthouse mobile measured 100 performance and 100 accessibility. [QA report](QA_REPORT.md)

## Publication checklist

- Review the discrepancy between the confirmed business address and the results returned by the supplied Google Maps search.
- Confirm the usage rights for the twelve local marks. Eight brand names appear as text, and the manufacturer behind Trio requires confirmation. [Brand asset record](BRAND_ASSETS.md)
- Confirm the final HTTPS origin and obtain owner approval for the live Render deployment, including public copy and artwork. [Render instructions](DEPLOYMENT.md)
- Kluster verification was unavailable due to a service connection error.
