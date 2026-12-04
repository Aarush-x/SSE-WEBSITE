import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const content = import.meta.env.PROD && site
    ? `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', site).href}\n`
    : 'User-agent: *\nDisallow: /\n';

  return new Response(content, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
