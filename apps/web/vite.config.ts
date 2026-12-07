import tailwindcss from '@tailwindcss/vite';
import nodeAdapter from '@sveltejs/adapter-node';
import vercelAdapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Vercel sets VERCEL=1 while it builds; everywhere else this stays a plain Node server.
			adapter: process.env.VERCEL ? vercelAdapter() : nodeAdapter()
		})
	],
	ssr: {
		// Workspace packages ship TypeScript source, so Vite must compile them rather than hand them to Node.
		noExternal: [/^@syllaro\//]
	}
});
