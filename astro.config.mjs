// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Temporary domain — swap for the real .com.au domain when the client buys it.
export default defineConfig({
  site: process.env.SITE_URL || 'https://dr-garage.netlify.app', // CI sets SITE_URL for the GitHub Pages preview
  // Every page is served as /page/ on Netlify; matching that in every link avoids a
  // 301 redirect per click. Internal hrefs therefore always end in "/".
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !page.includes('/thank-you') })],
  vite: {
    plugins: [tailwindcss()],
  },
});
