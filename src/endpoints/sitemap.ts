import type { APIRoute } from 'astro';
import { publicRoutes } from '../data/business';

export const GET: APIRoute = ({ site }) => {
  if (!site) return new Response('Sitemap is available with the production origin.', { status: 404 });

  const entries = publicRoutes.map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`);
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
  ].join('\n');

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
