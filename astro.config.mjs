// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// TODO: replace the placeholder with the real Cloudflare Pages URL once the project is created
// (also update src/config/site.ts, public/robots.txt and public/llms.txt).
export default defineConfig({
  site: 'https://example.pages.dev',
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
});
