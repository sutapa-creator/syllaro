import { describe, expect, test } from 'vitest';
import { plural, timeAgo } from './format.ts';

describe('timeAgo', () => {
	const now = new Date('2026-12-01T12:00:00Z');

	test('describes recent and older times', () => {
		expect(timeAgo('2026-12-01T11:59:40Z', now)).toBe('just now');
		expect(timeAgo('2026-12-01T11:55:00Z', now)).toBe('5 minutes ago');
		expect(timeAgo('2026-11-30T12:00:00Z', now)).toBe('yesterday');
	});

	test('returns an empty string for an invalid date', () => {
		expect(timeAgo('not a date', now)).toBe('');
	});
});

test('plural', () => {
	expect(plural(1, 'lesson')).toBe('1 lesson');
	expect(plural(3, 'lesson')).toBe('3 lessons');
});
