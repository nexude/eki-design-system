import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import adapter from '@sveltejs/adapter-static';

export default defineConfig({
  plugins: [
    // SvelteKit 3 takes the Svelte config here (svelte.config.js is gone).
    // src/lib is the package (svelte-package → dist/); src/routes is the demo
    // app (D10), run locally with `npm run dev`. `npm run build:demo`
    // prerenders it into build/ for GitHub Pages (pages.yml), under
    // BASE_PATH (e.g. /eki-design-system; empty in dev and tests)
    sveltekit({
      preprocess: vitePreprocess(),
      // Kit 3 drops `$lib` for `#lib`; keep the alias the demo and tests use
      alias: { $lib: 'src/lib' },
      adapter: adapter({ fallback: '404.html' }),
      // Kit validates the shape ('' or '/path', no trailing slash) at startup
      paths: { base: (process.env.BASE_PATH ?? '') as '' | `/${string}` },
      // A dead link fails the build. The demos' placeholder links
      // (href="#clickable") point at no element on purpose: warn only
      prerender: { handleMissingId: 'warn' }
    })
  ],
  server: { port: 5191, strictPort: true },
  // Svelte's browser build in DOM tests (components mount in jsdom)
  resolve: process.env.VITEST ? { conditions: ['browser'] } : undefined,
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/setup.ts']
  }
});
