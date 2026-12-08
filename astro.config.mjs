// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Live Cloudflare Pages URL. Keep in sync with src/config/site.ts, public/robots.txt, public/llms.txt, scripts/indexnow.mjs.
export default defineConfig({
  site: 'https://www.sightplainreviews.com',
  integrations: [sitemap({ filter: (page) => !/\/404\/?$/.test(page) })],
  vite: { plugins: [tailwindcss()] },
});
