import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

/**
 * The site is static. There is no hosting adapter and no server code, so
 * `astro build` writes plain files into `dist` and the hosting provider
 * serves them.
 *
 * `site` is the production address. The canonical URL on every page and
 * the sitemap are both built from it, so the address lives in one place.
 */
export default defineConfig({
  site: 'https://khairisam.pages.dev',
  outDir: './dist',
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
});
