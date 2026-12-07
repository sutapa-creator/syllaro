import { describe, expect, test } from 'vitest';
import { SEARCH_INDEX, searchSite } from './search.ts';
import { TEMPLATES } from '../templates/index.ts';

describe('site search', () => {
	test('finds pages by title first', () => {
		expect(searchSite('scorm').slice(0, 2).map((entry) => entry.href).sort()).toEqual(['/features#export', '/help/export-to-your-lms']);
		expect(searchSite('about')[0]?.href).toBe('/about');
	});

	test('matches word prefixes and needs every word', () => {
		expect(searchSite('phish').some((entry) => entry.href === '/templates/spot-the-phish')).toBe(true);
		expect(searchSite('phishing zebra')).toEqual([]);
	});

	test('an empty query shows nothing', () => {
		expect(searchSite('   ')).toEqual([]);
	});

	test('every link is unique', () => {
		const hrefs = SEARCH_INDEX.map((entry) => entry.href).filter((href) => !href.includes('#'));
		expect(new Set(hrefs).size).toBe(hrefs.length);
	});
});

describe('templates', () => {
	test('every template builds a valid course', async () => {
		const { courseSchema } = await import('@syllaro/course-schema');
		const { parseCourseBlocks } = await import('@syllaro/blocks');
		for (const template of TEMPLATES) {
			const course = template.build();
			expect(courseSchema.safeParse(course).success, template.slug).toBe(true);
			expect(parseCourseBlocks(course).ok, template.slug).toBe(true);
			// The outline shown on the site matches what the template really contains.
			expect(course.lessons.map((lesson) => lesson.blocks.map((block) => block.type))).toEqual(
				template.outline.map((lesson) => lesson.blocks)
			);
		}
	});
});
