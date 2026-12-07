import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
// Each run starts from an empty course library.
const dataDirectory = mkdtempSync(join(tmpdir(), 'syllaro-e2e-'));

export default defineConfig({
	testDir: 'e2e',
	fullyParallel: false,
	workers: 1,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
	use: {
		baseURL: `http://127.0.0.1:${PORT}`,
		trace: 'retain-on-failure',
		launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH
			? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }
			: undefined
	},
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
	// Runs the production build exactly as `pnpm start` does. Run `pnpm build` first.
	webServer: {
		command: 'node start.js',
		url: `http://127.0.0.1:${PORT}`,
		reuseExistingServer: false,
		env: { PORT: String(PORT), SYLLARO_DATA_DIR: dataDirectory, LOG_LEVEL: 'warn' }
	}
});
