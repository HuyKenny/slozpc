// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import tailwindcss from '@tailwindcss/vite';

// Fully static: no adapter, no SSR, no Worker code. Served by Cloudflare Workers Static Assets (free, unmetered requests).
export default defineConfig({
  site: 'https://slozpc.cz',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  integrations: [preact()],
  vite: { plugins: [tailwindcss()] },
  // Strict CSP: everything first-party except product images from the shops' CDNs and the cookieless Cloudflare Web Analytics beacon.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        // every shop whose feed images we show must be listed here (prebuilt PCs: HPmarket, Počítače24 via the Shoptet CDN)
        "img-src 'self' data: https://doc.smarty.cz https://*.allegroimg.com https://a.allegroimg.com https://www.hpmarket.cz https://cdn.myshoptet.com",
        "font-src 'self' data:",
        "connect-src 'self' https://cloudflareinsights.com",
        "frame-src 'none'",
        "manifest-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      scriptDirective: { resources: ["'self'", 'https://static.cloudflareinsights.com'] },
      styleDirective: { resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }] },
    },
  },
});
