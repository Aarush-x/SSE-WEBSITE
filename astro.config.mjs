import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

const isRenderPreview = process.env.IS_PULL_REQUEST === 'true';
const rawSite = isRenderPreview ? undefined : process.env.SITE_URL?.trim();
let site;

if (rawSite) {
  site = new URL(rawSite);
  if (
    site.protocol !== 'https:' ||
    !site.hostname.includes('.') ||
    site.username || site.password || site.port ||
    site.pathname !== '/' || site.search || site.hash
  ) {
    throw new Error('SITE_URL must be the approved HTTPS origin with no path, credentials, port, query, or fragment.');
  }
}

export default defineConfig({
  site: site?.origin,
  output: 'static',
  integrations: site ? [{
    name: 'production-sitemap',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        injectRoute({
          pattern: '/sitemap.xml',
          entrypoint: fileURLToPath(new URL('./src/endpoints/sitemap.ts', import.meta.url)),
          prerender: true,
        });
      },
    },
  }] : [],
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
