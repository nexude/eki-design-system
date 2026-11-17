import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [
    // SvelteKit 3 takes the Svelte config here (svelte.config.js is gone).
    // src/lib is the package (svelte-package → dist/); src/routes is the demo
    // app (D10), run locally with `npm run dev` and never deployed
    sveltekit({
      preprocess: vitePreprocess(),
      // Kit 3 drops `$lib` for `#lib`; keep the alias the demo and tests use
      alias: { $lib: 'src/lib' }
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
