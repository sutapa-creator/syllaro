import tailwindcss from '@tailwindcss/vite';
import cloudflareAdapter from '@sveltejs/adapter-cloudflare';
import nodeAdapter from '@sveltejs/adapter-node';
import vercelAdapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

/**
 * Picks where the build will run:
 * - Cloudflare: Workers Builds sets WORKERS_CI=1, or set SYLLARO_ADAPTER=cloudflare yourself.
 * - Vercel: Vercel sets VERCEL=1 while it builds.
 * - Anywhere else: a plain Node server (`pnpm start`).
 */
function pickAdapter() {
	const target = process.env.SYLLARO_ADAPTER?.trim().toLowerCase();
	if (target === 'cloudflare' || (!target && process.env.WORKERS_CI)) return cloudflareAdapter();
	if (target === 'vercel' || (!target && process.env.VERCEL)) return vercelAdapter();
	return nodeAdapter();
}

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: pickAdapter()
		})
	],
	ssr: {
		// Workspace packages ship TypeScript source, so Vite must compile them rather than hand them to Node.
		noExternal: [/^@syllaro\//]
	}
});
