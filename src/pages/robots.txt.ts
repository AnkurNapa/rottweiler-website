import type { APIRoute } from 'astro';

// Crawlers only read robots.txt at the domain root, so this file takes effect on the custom domain.
// On a GitHub Pages project address, submit the sitemap in Google Search Console instead.
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/sitemap-index.xml`, site);
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap.href}\n`, { headers: { 'Content-Type': 'text/plain' } });
};
