// @vitest-environment jsdom
import { describe, expect, test } from 'vitest';
import { sanitizeRichText } from './sanitize';

describe('sanitizeRichText', () => {
	test('keeps the formatting the editor produces', () => {
		const html = '<h2>Title</h2><p><strong>Bold</strong> and <em>italic</em></p><ul><li>One</li></ul>';

		expect(sanitizeRichText(html)).toBe(html);
	});

	test('removes scripts, event handlers, styles and forms', () => {
		const html =
			'<p onclick="steal()">Hi<script>alert(1)</script><img src=x onerror="alert(2)"></p><form><input></form><p style="position:fixed">x</p>';

		const clean = sanitizeRichText(html);

		expect(clean).not.toMatch(/script|onclick|onerror|<img|<form|<input|style=/);
		expect(clean).toContain('Hi');
	});

	test('drops javascript: links', () => {
		expect(sanitizeRichText('<a href="javascript:alert(1)">x</a>')).not.toContain('javascript:');
	});

	test('makes every link open in a new tab, so the course frame never navigates away', () => {
		const clean = sanitizeRichText('<p><a href="https://example.com" target="_self">Docs</a></p>');

		expect(clean).toContain('href="https://example.com"');
		expect(clean).toContain('target="_blank"');
		expect(clean).toContain('rel="noopener noreferrer"');
	});
});
