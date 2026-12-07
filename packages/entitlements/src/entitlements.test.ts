import { describe, expect, test } from 'vitest';
import { can, FEATURES, isFeature, LOCAL_ACCOUNT, type Account } from './index';

describe('entitlements', () => {
	test('the free plan currently includes every feature', () => {
		for (const feature of FEATURES) {
			expect(can(LOCAL_ACCOUNT, feature)).toBe(true);
		}
	});

	test('an unknown plan gets nothing', () => {
		const account = { id: 'x', plan: 'legacy' } as unknown as Account;

		expect(can(account, 'export.scorm12')).toBe(false);
	});

	test('isFeature recognises known feature keys only', () => {
		expect(isFeature('export.web')).toBe(true);
		expect(isFeature('export.pdf')).toBe(false);
	});
});
