import { describe, expect, test } from 'vitest';
import { isPublicPath, safeRedirectTarget } from './backend.ts';

describe('sign-in redirects', () => {
	test('only go to this site’s own pages', () => {
		expect(safeRedirectTarget('/courses/abc?x=1')).toBe('/courses/abc?x=1');
		expect(safeRedirectTarget('https://evil.example')).toBe('/');
		expect(safeRedirectTarget('//evil.example')).toBe('/');
		expect(safeRedirectTarget('/\\evil.example')).toBe('/');
		expect(safeRedirectTarget(null)).toBe('/');
	});

	test('only the sign-in pages are public', () => {
		expect(isPublicPath('/login')).toBe(true);
		expect(isPublicPath('/auth/confirm')).toBe(true);
		expect(isPublicPath('/')).toBe(false);
		expect(isPublicPath('/api/courses/x')).toBe(false);
		expect(isPublicPath('/loginx')).toBe(false);
	});
});
