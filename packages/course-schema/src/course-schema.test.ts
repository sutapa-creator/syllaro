import { describe, expect, test } from 'vitest';
import {
	CURRENT_SCHEMA_VERSION,
	createBlock,
	createCourse,
	createId,
	createLesson,
	ID_PATTERN,
	migrateCourse,
	parseCourse
} from './index';

describe('factories', () => {
	test('createId produces ids that match the id pattern', () => {
		expect(createId()).toMatch(ID_PATTERN);
	});

	test('createCourse produces a valid course with one starter lesson', () => {
		const course = createCourse({ title: '  Safety basics  ', now: new Date('2026-01-01T00:00:00Z') });

		const result = parseCourse(course);

		expect(result.ok).toBe(true);
		expect(course.title).toBe('Safety basics');
		expect(course.lessons).toHaveLength(1);
		expect(course.createdAt).toBe('2026-01-01T00:00:00.000Z');
	});

	test('createLesson and createBlock fill in ids and kind', () => {
		const block = createBlock('text', 1, { html: '<p>Hi</p>' });
		const lesson = createLesson('One', [block]);

		expect(lesson.kind).toBe('blocks');
		expect(lesson.blocks[0]).toEqual({ id: block.id, type: 'text', version: 1, data: { html: '<p>Hi</p>' } });
	});
});

describe('parseCourse', () => {
	test('rejects a non-object', () => {
		expect(parseCourse('nope')).toEqual({ ok: false, errors: ['Course must be an object'] });
	});

	test('reports the path of invalid fields', () => {
		const course = { ...createCourse({ title: 'A' }), title: '', theme: { accentColor: 'red', fontFamily: 'sans' } };

		const result = parseCourse(course);

		expect(result.ok).toBe(false);
		if (result.ok) return;
		expect(result.errors).toContain('title: Title is required');
		expect(result.errors.some((e) => e.startsWith('theme.accentColor:'))).toBe(true);
	});

	test('rejects repeated lesson or block ids', () => {
		const block = createBlock('text', 1, {});
		const lesson = createLesson('One', [block]);
		const sameLessonTwice = createCourse({ title: 'A', lessons: [lesson, lesson] });
		const sameBlockTwice = createCourse({ title: 'A', lessons: [lesson, createLesson('Two', [block])] });

		const lessonResult = parseCourse(sameLessonTwice);
		const blockResult = parseCourse(sameBlockTwice);

		expect(lessonResult.ok || lessonResult.errors).toContain('lessons: Lesson ids must be unique');
		expect(blockResult).toEqual({ ok: false, errors: ['lessons: Block ids must be unique'] });
	});

	test('rejects ids that could be used for path traversal', () => {
		const course = { ...createCourse({ title: 'A' }), id: '../../etc/passwd' };

		expect(parseCourse(course).ok).toBe(false);
	});
});

describe('migrateCourse', () => {
	test('passes current-version courses through unchanged', () => {
		const course = createCourse({ title: 'A' });

		const result = migrateCourse(course);

		expect(result).toEqual({ ok: true, value: course });
	});

	test('rejects courses from a newer version of the app', () => {
		const result = migrateCourse({ schemaVersion: CURRENT_SCHEMA_VERSION + 1 });

		expect(result.ok).toBe(false);
	});

	test('rejects a missing schema version', () => {
		expect(migrateCourse({}).ok).toBe(false);
	});
});
