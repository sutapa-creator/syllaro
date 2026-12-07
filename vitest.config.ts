import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		projects: ['packages/*', 'apps/web'],
		coverage: {
			provider: 'v8',
			include: ['packages/*/src/**/*.ts', 'apps/web/src/lib/server/**/*.ts'],
			exclude: [
				'**/*.test.ts',
				'**/*.d.ts',
				'**/index.ts',
				'**/*.svelte.ts',
				'packages/player/src/standalone.ts',
				'apps/web/src/lib/server/logger.ts',
				'apps/web/src/lib/server/supabase/fake-client.ts'
			]
		}
	}
});
