// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Temporary domain — swap for the real .com.au domain when the client buys it.
export default defineConfig({
  site: 'https://dr-garage.netlify.app',
  integrations: [sitemap({ filter: (page) => !page.includes('/thank-you') })],
  vite: {
    plugins: [tailwindcss()],
  },
});
