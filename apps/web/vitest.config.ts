import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

// Unit tests for server modules and rune-based stores (*.svelte.ts). They don't need SvelteKit.
export default defineConfig({
	plugins: [svelte({ compilerOptions: { runes: true } })],
	test: {
		include: ['src/**/*.test.ts'],
		environment: 'node'
	}
});
