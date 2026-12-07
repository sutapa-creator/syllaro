import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { createCourse, type Course } from '@syllaro/course-schema';

// The course store reads SYLLARO_DATA_DIR when it is first imported, so point it at a temp dir first.
let directory: string;
let PUT: typeof import('./+server.ts').PUT;
let courses: typeof import('#lib/server/courses/index.ts').courses;

beforeAll(async () => {
	directory = await mkdtemp(join(tmpdir(), 'syllaro-api-'));
	process.env.SYLLARO_DATA_DIR = directory;
	({ PUT } = await import('./+server.ts'));
	({ courses } = await import('#lib/server/courses/index.ts'));
});

afterAll(async () => {
	await rm(directory, { recursive: true, force: true });
});

function put(id: string, body: unknown, headers: Record<string, string> = {}) {
	const request = new Request(`http://localhost/api/courses/${id}`, {
		method: 'PUT',
		headers: { 'content-type': 'application/json', ...headers },
		body: typeof body === 'string' ? body : JSON.stringify(body)
	});
	// Only the fields the handler reads.
	return PUT({ params: { id }, request, locals: { courses } } as unknown as Parameters<typeof PUT>[0]);
}

async function stored(): Promise<Course> {
	return courses.save(createCourse({ title: 'Stored' }));
}

describe('PUT /api/courses/[id]', () => {
	test('saves a valid course and returns the new version', async () => {
		const course = await stored();

		const response = await put(course.id, { ...course, title: 'Renamed' }, { 'if-match': `"${course.updatedAt}"` });
		const body = await response.json();

		expect(response.status).toBe(200);
		expect(body.data.updatedAt).not.toBe(course.updatedAt);
		expect((await courses.get(course.id))?.title).toBe('Renamed');
	});

	test('refuses a save based on an old version with 409', async () => {
		const course = await stored();
		await put(course.id, { ...course, title: 'First tab' }, { 'if-match': `"${course.updatedAt}"` });

		const response = await put(course.id, { ...course, title: 'Second tab' }, { 'if-match': `"${course.updatedAt}"` });

		expect(response.status).toBe(409);
		expect((await courses.get(course.id))?.title).toBe('First tab');
	});

	test('rejects an invalid course with its problems listed', async () => {
		const course = await stored();

		const response = await put(course.id, { ...course, title: '' });
		const body = await response.json();

		expect(response.status).toBe(422);
		expect(body.details).toContain('title: Title is required');
	});

	test('rejects a body that is not JSON, an id mismatch, and a missing course', async () => {
		const course = await stored();
		const other = createCourse({ title: 'Other' });

		expect((await put(course.id, '{ nope')).status).toBe(400);
		expect((await put(course.id, other)).status).toBe(400);
		expect((await put(other.id, other)).status).toBe(404);
	});

	test('keeps createdAt from the stored course', async () => {
		const course = await stored();

		await put(course.id, { ...course, createdAt: '2000-01-01T00:00:00.000Z' });

		expect((await courses.get(course.id))?.createdAt).toBe(course.createdAt);
	});
});
