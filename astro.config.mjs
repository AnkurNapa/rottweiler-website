import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// On GitHub Pages the deploy workflow sets SITE_URL and BASE_PATH (for example /rottweiler-website).
// Locally, or on a custom domain, both fall back to the site root.
export default defineConfig({
  site: process.env.SITE_URL || 'https://rottweilerbrewandpub.com',
  base: process.env.BASE_PATH || '/',
  // Straight quotes only, as in the rest of the site.
  markdown: { smartypants: false },
  // Lists every built page in sitemap-index.xml. The 404 page stays out.
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
});
