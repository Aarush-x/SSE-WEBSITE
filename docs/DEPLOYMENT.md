# Render deployment

## Before publishing

- Obtain explicit approval before creating a live Render deployment from [the GitHub repository](https://github.com/Aarush-x/SSE-WEBSITE).
- Have the business owner approve public copy, founding details, Havells wording, and the brand assets used in the build.
- Verify the approved phone, email and address-search link in the rendered build. Google Maps results for the supplied query require particular attention. [Business data](../src/data/business.ts) · [QA report](QA_REPORT.md)
- Confirm the final HTTPS domain for search indexing.

## Publish the static site

`render.yaml` defines a Render static site from the GitHub repository's `main` branch. Its build command is `npm ci && npm run build` and its publish directory is `dist`. Render uses the Node version pinned in [`.node-version`](../.node-version), unless the dashboard sets a `NODE_VERSION` override. [Render static Astro guide](https://render.com/docs/deploy-astro#static-site-no-server-side-logic) · [Render Node version precedence](https://render.com/docs/node-version)

1. Once publication is authorized, push the reviewed commit to `main`.
2. In the Render Dashboard choose **New → Blueprint**, connect `Aarush-x/SSE-WEBSITE`, and review the proposed `sri-sai-electricals` static site. **Deploy Blueprint** creates the service and starts its initial deploy. Automatic service deploys on code commits are disabled in the Blueprint. [Render Blueprint setup](https://render.com/docs/infrastructure-as-code#setup)
3. Check the deploy log for the expected Node version, successful npm and Astro steps, and published static output. The built pages are directory indexes such as `dist/business/index.html`, and the error page is `dist/404.html`. The Blueprint has no rewrite rules. [Render static routing guidance](https://render.com/tutorials/web-service-vs-static-site/static-sites)
4. Add the approved custom domain in the static site's **Settings → Custom Domains**, apply the DNS records Render provides, and verify the domain and TLS. [Render custom domain setup](https://render.com/docs/custom-domains)
5. In the production service's **Environment** settings, set `SITE_URL` to the approved HTTPS origin, for example `https://example.com`, then rebuild and deploy the approved commit. A production build with that origin emits canonical and Open Graph URLs, crawlable robots directives, and a five-route sitemap.

Local and staging builds should leave `SITE_URL` unset. The resulting HTML includes `noindex`, `robots.txt` disallows crawling, and the sitemap is omitted. These directives govern indexing. Use the local preview to review pre-publication content. Pull request previews are disabled by default in the Blueprint. If enabled later, the build ignores copied `SITE_URL` values when Render sets `IS_PULL_REQUEST=true`. [Render Blueprint options](https://render.com/docs/blueprint-spec#previews) · [Render preview behavior](https://render.com/docs/service-previews#working-with-pr-previews)

## Verify the deployed version

After DNS and TLS verification, replace the sample value below with the approved production origin. These checks read the deployed pages without following redirects.

```sh
SITE_ORIGIN='https://example.com'
for path in / /about/ /expertise/ /business/ /contact/; do
  curl -sS -o /dev/null -w '%{http_code} %{url_effective}\n' "$SITE_ORIGIN$path"
done
curl -sS -o /dev/null -w '%{http_code} %{redirect_url}\n' "http://${SITE_ORIGIN#https://}/"
curl -sS -o /dev/null -w '%{http_code} %{redirect_url}\n' "$SITE_ORIGIN/business"
curl -sS -i "$SITE_ORIGIN/missing-page-verification/"
curl -fsS "$SITE_ORIGIN/robots.txt"
curl -fsS "$SITE_ORIGIN/sitemap.xml"
```

- Open each of the five canonical URLs directly. Expect HTTP 200 and the correct page. Verify the slashless links resolve to the same content or redirect to the canonical path.
- Check the HTTP redirect target and the browser's certificate on HTTPS. Verify an unknown path returns status 404 and check whether Render serves the custom page body. Astro Preview serves the custom page locally. Live Render routing and error handling require verification on the published service. [Render static site behavior](https://render.com/docs/static-sites)
- In the browser's Network panel, reload the homepage and check that CSS, scripts, SVG and font requests succeed on HTTPS. Exercise the menu, intro dismissal, and the business enquiry route. Open each configured enquiry link to confirm its destination.
- With `SITE_URL` configured, confirm that all five rendered canonicals and sitemap URLs use the approved HTTPS origin and trailing-slash policy. Confirm that `robots.txt` references the sitemap and that the five public pages lack `noindex`.

## Verification completed locally

The static Blueprint uses the build and output configuration above. See the QA report for local production and preview checks. Creating the Blueprint and verifying live Render routing remain separate launch steps.
