import { describe, expect, test } from 'vitest';
import { isPublicPath, legacyRedirect, safeRedirectTarget } from './backend.ts';

describe('sign-in redirects', () => {
	test('only go to this site’s own pages', () => {
		expect(safeRedirectTarget('/create/courses/abc?x=1')).toBe('/create/courses/abc?x=1');
		expect(safeRedirectTarget('https://evil.example')).toBe('/create');
		expect(safeRedirectTarget('//evil.example')).toBe('/create');
		expect(safeRedirectTarget('/\\evil.example')).toBe('/create');
		expect(safeRedirectTarget(null)).toBe('/create');
	});

	test('the public site and sign-in pages are public', () => {
		expect(isPublicPath('/')).toBe(true);
		expect(isPublicPath('/templates')).toBe(true);
		expect(isPublicPath('/help/export-to-your-lms')).toBe(true);
		expect(isPublicPath('/create/login')).toBe(true);
		expect(isPublicPath('/auth/confirm')).toBe(true);
	});

	test('the course builder and its API need an account', () => {
		expect(isPublicPath('/create')).toBe(false);
		expect(isPublicPath('/create/')).toBe(false);
		expect(isPublicPath('/create/courses/x')).toBe(false);
		expect(isPublicPath('/create/loginx')).toBe(false);
		expect(isPublicPath('/CREATE/courses/x')).toBe(false);
		expect(isPublicPath('/%63reate')).toBe(false);
		expect(isPublicPath('/api/courses/x')).toBe(false);
		expect(isPublicPath('/api')).toBe(false);
	});
});

describe('old addresses', () => {
	test('move to /create', () => {
		expect(legacyRedirect('/login')).toBe('/create/login');
		expect(legacyRedirect('/logout')).toBe('/create/logout');
		expect(legacyRedirect('/courses/abc/preview')).toBe('/create/courses/abc/preview');
		expect(legacyRedirect('/templates')).toBeNull();
	});
});
