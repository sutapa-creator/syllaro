import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig, type Plugin } from 'vite';

const PLAYER_FILE = 'player.js';
const BUNDLE_MODULE_FILE = 'player-bundle.js';

/**
 * Also writes dist/player-bundle.js, which exports the built player as a
 * string. The web app's exporters import it to put the player in each zip.
 */
function emitBundleModule(): Plugin {
	return {
		name: 'syllaro:emit-bundle-module',
		apply: 'build',
		async writeBundle(options, bundle) {
			const output = bundle[PLAYER_FILE];
			if (!output || output.type !== 'chunk') {
				throw new Error(`Expected ${PLAYER_FILE} in the build output`);
			}
			const source = `export const PLAYER_JS = ${JSON.stringify(output.code)};\n`;
			await writeFile(join(options.dir ?? 'dist', BUNDLE_MODULE_FILE), source);
		}
	};
}

export default defineConfig({
	plugins: [svelte({ compilerOptions: { css: 'injected', runes: true } }), emitBundleModule()],
	define: {
		'process.env.NODE_ENV': JSON.stringify('production')
	},
	build: {
		outDir: 'dist',
		emptyOutDir: true,
		lib: {
			entry: fileURLToPath(new URL('./src/standalone.ts', import.meta.url)),
			name: 'SyllaroPlayer',
			formats: ['iife'],
			fileName: () => PLAYER_FILE
		}
	}
});
