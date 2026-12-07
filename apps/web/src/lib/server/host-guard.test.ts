import { describe, expect, test } from 'vitest';
import { isAllowedHost, parseAllowedHosts } from './host-guard.ts';

describe('host guard', () => {
	const local = parseAllowedHosts(undefined);

	test('allows this computer, with or without a port', () => {
		expect(isAllowedHost('localhost:5180', local)).toBe(true);
		expect(isAllowedHost('127.0.0.1:3000', local)).toBe(true);
		expect(isAllowedHost('[::1]:3000', local)).toBe(true);
		expect(isAllowedHost('LOCALHOST', local)).toBe(true);
	});

	test('blocks other names, including rebinding look-alikes', () => {
		expect(isAllowedHost('evil.example:3000', local)).toBe(false);
		expect(isAllowedHost('127.0.0.1.evil.example', local)).toBe(false);
		expect(isAllowedHost('localhost.evil.example', local)).toBe(false);
		expect(isAllowedHost(null, local)).toBe(false);
		expect(isAllowedHost('', local)).toBe(false);
	});

	test('ALLOWED_HOSTS adds names on purpose', () => {
		const allowed = parseAllowedHosts(' courses.example.com , Intranet ');

		expect(isAllowedHost('courses.example.com', allowed)).toBe(true);
		expect(isAllowedHost('intranet:8080', allowed)).toBe(true);
		expect(isAllowedHost('other.example.com', allowed)).toBe(false);
	});
});
