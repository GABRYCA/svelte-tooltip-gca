import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import process from 'node:process';
import { defineConfig } from 'vite';

// SvelteKit 3: all configuration lives on the `sveltekit` Vite plugin
// (svelte.config.js is no longer supported).
export default defineConfig(({ command, mode }) => {
	// BASE_PATH (GitHub Pages: "/svelte-tooltip-gca") must start with "/".
	// The development server never applies it, so local development works
	// without configuring the environment. Production preview (`vite
	// preview`, also command 'serve' but mode 'production') keeps it, so it
	// can serve a production build exactly as deployed.
	const isDevServer = command === 'serve' && mode !== 'production';
	const rawBase = process.env.BASE_PATH ?? '';
	if (!isDevServer && rawBase !== '' && !rawBase.startsWith('/')) {
		throw new Error(
			`BASE_PATH must start with "/" (got "${rawBase}"). ` +
				'Example: BASE_PATH=/svelte-tooltip-gca npm run build'
		);
	}
	const base = (isDevServer ? '' : rawBase) as '' | `/${string}`;

	return {
		plugins: [
			sveltekit({
				preprocess: vitePreprocess(),
				compilerOptions: {
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				adapter: adapter({
					pages: 'build',
					assets: 'build',
					fallback: '404.html',
					precompress: false,
					strict: true
				}),
				paths: { base }
			})
		]
	};
});
