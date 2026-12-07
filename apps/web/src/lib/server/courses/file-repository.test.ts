import { mkdtemp, readdir, rm, stat, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { createCourse } from '@syllaro/course-schema';
import { createFileCourseRepository } from './file-repository.ts';
import { CourseConflictError, InvalidCourseError } from './repository.ts';
import { createSampleCourse } from './sample-course.ts';
import { validateCourse } from './validate.ts';

const silentLogger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
let directory: string;

beforeEach(async () => {
	directory = await mkdtemp(join(tmpdir(), 'syllaro-test-'));
});

afterEach(async () => {
	await rm(directory, { recursive: true, force: true });
});

describe('file course repository', () => {
	test('saves, reads, lists and deletes a course', async () => {
		const repo = createFileCourseRepository(directory, silentLogger);
		const course = createCourse({ title: 'Saved course' });

		await repo.save(course);

		expect(await repo.get(course.id)).toEqual(course);
		expect(await repo.list()).toEqual([
			{ id: course.id, title: 'Saved course', description: '', lessonCount: 1, updatedAt: course.updatedAt }
		]);
		expect(await repo.delete(course.id)).toBe(true);
		expect(await repo.get(course.id)).toBeNull();
		expect(await repo.delete(course.id)).toBe(false);
	});

	test('lists the most recently updated course first', async () => {
		const repo = createFileCourseRepository(directory, silentLogger);
		const older = createCourse({ title: 'Older', now: new Date('2026-01-01T00:00:00Z') });
		const newer = createCourse({ title: 'Newer', now: new Date('2026-06-01T00:00:00Z') });

		await repo.save(older);
		await repo.save(newer);

		expect((await repo.list()).map((c) => c.title)).toEqual(['Newer', 'Older']);
	});

	test('refuses to save an invalid course and leaves no temp files behind', async () => {
		const repo = createFileCourseRepository(directory, silentLogger);
		const invalid = { ...createCourse({ title: 'Bad' }), title: '' };

		await expect(repo.save(invalid)).rejects.toBeInstanceOf(InvalidCourseError);
		expect(await readdir(directory)).toEqual([]);
	});

	test('treats ids that could escape the directory as not found', async () => {
		const repo = createFileCourseRepository(directory, silentLogger);

		expect(await repo.get('../../etc/passwd')).toBeNull();
		expect(await repo.delete('../secrets')).toBe(false);
	});

	test('skips corrupted files when listing, and logs them', async () => {
		const repo = createFileCourseRepository(directory, silentLogger);
		await repo.save(createCourse({ title: 'Good' }));
		await writeFile(join(directory, 'broken-course1.json'), '{ not json');

		const listed = await repo.list();

		expect(listed.map((c) => c.title)).toEqual(['Good']);
		expect(silentLogger.warn).toHaveBeenCalled();
	});

	test('lists from cached summaries until a course file changes', async () => {
		const repo = createFileCourseRepository(directory, silentLogger);
		const course = await repo.save(createCourse({ title: 'Cached' }));
		const path = join(directory, `${course.id}.json`);
		const fixedTime = new Date('2026-01-01T00:00:00Z');
		await utimes(path, fixedTime, fixedTime);
		await repo.list();

		// Same size and modified time: the file is not read again.
		const { size } = await stat(path);
		await writeFile(path, JSON.stringify({ ...course, title: 'Edited' }).padEnd(size, ' '));
		await utimes(path, fixedTime, fixedTime);
		expect((await repo.list()).map((c) => c.title)).toEqual(['Cached']);

		// A save through the repository always shows up.
		await repo.save({ ...course, title: 'Saved again' });
		expect((await repo.list()).map((c) => c.title)).toEqual(['Saved again']);
	});

	test('reports a corrupted course when it is opened directly', async () => {
		const repo = createFileCourseRepository(directory, silentLogger);
		await writeFile(join(directory, 'broken-course1.json'), JSON.stringify({ schemaVersion: 1 }));

		await expect(repo.get('broken-course1')).rejects.toBeInstanceOf(InvalidCourseError);
	});
});

describe('version checks', () => {
	test('saves when the stored version matches, and refuses a stale one', async () => {
		const repo = createFileCourseRepository(directory, silentLogger);
		const course = await repo.save(createCourse({ title: 'v1' }));
		const v2 = { ...course, title: 'v2', updatedAt: '2030-01-01T00:00:00.000Z' };

		await repo.save(v2, { expectedUpdatedAt: course.updatedAt });
		const stale = repo.save({ ...course, title: 'stale' }, { expectedUpdatedAt: course.updatedAt });

		await expect(stale).rejects.toBeInstanceOf(CourseConflictError);
		expect((await repo.get(course.id))?.title).toBe('v2');
	});

	test('two saves from the same version race: exactly one wins', async () => {
		const repo = createFileCourseRepository(directory, silentLogger);
		const course = await repo.save(createCourse({ title: 'start' }));
		const edit = (title: string, updatedAt: string) =>
			repo.save({ ...course, title, updatedAt }, { expectedUpdatedAt: course.updatedAt });

		const results = await Promise.allSettled([
			edit('A', '2030-01-01T00:00:00.000Z'),
			edit('B', '2030-01-01T00:00:01.000Z')
		]);

		expect(results.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected']);
	});
});

describe('sample course', () => {
	test('is valid, including every block', () => {
		const result = validateCourse(createSampleCourse());

		expect(result.ok).toBe(true);
	});
});
