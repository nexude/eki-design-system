import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  // src/lib is the package (svelte-package → dist/); src/routes is the demo
  // app (D10), run locally with `npm run dev` and never deployed
  preprocess: vitePreprocess()
};

export default config;
