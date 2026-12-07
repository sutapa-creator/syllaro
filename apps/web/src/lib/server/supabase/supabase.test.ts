import { describe, expect, test, vi } from 'vitest';
import { createCourse } from '@syllaro/course-schema';
import { CourseConflictError, InvalidCourseError } from '../courses/repository.ts';
import { createSupabaseCourseRepository } from './course-repository.ts';
import { createSupabaseAssetStore } from './asset-store.ts';
import { loadAccount } from './account.ts';
import { readSupabaseConfig } from './config.ts';
import { createFakeClient, createFakeDatabase } from './fake-client.ts';

const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
const ALICE = '11111111-1111-1111-1111-111111111111';
const BOB = '22222222-2222-2222-2222-222222222222';
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);

function setup() {
	const db = createFakeDatabase();
	const as = (userId: string) => {
		const client = createFakeClient(db, userId);
		return { courses: createSupabaseCourseRepository(client, logger), assets: createSupabaseAssetStore(client, userId), client };
	};
	return { db, alice: as(ALICE), bob: as(BOB) };
}

describe('Supabase config', () => {
	test('is off unless both values are set', () => {
		expect(readSupabaseConfig({})).toBeNull();
		expect(readSupabaseConfig({ SUPABASE_URL: 'https://x.supabase.co/', SUPABASE_ANON_KEY: 'k' })).toEqual({
			url: 'https://x.supabase.co',
			anonKey: 'k'
		});
		expect(() => readSupabaseConfig({ SUPABASE_URL: 'https://x.supabase.co' })).toThrow(/both/);
		expect(() => readSupabaseConfig({ SUPABASE_URL: 'x.supabase.co', SUPABASE_ANON_KEY: 'k' })).toThrow(/https/);
	});
});

describe('Supabase course repository', () => {
	test('saves, reads, lists and deletes a course', async () => {
		const { alice } = setup();
		const course = createCourse({ title: 'Saved course' });

		await alice.courses.save(course);

		expect(await alice.courses.get(course.id)).toEqual(course);
		expect(await alice.courses.list()).toEqual([
			{ id: course.id, title: 'Saved course', description: '', lessonCount: 1, updatedAt: course.updatedAt }
		]);
		expect(await alice.courses.delete(course.id)).toBe(true);
		expect(await alice.courses.get(course.id)).toBeNull();
		expect(await alice.courses.delete(course.id)).toBe(false);
	});

	test('users never see or change each other’s courses', async () => {
		const { alice, bob } = setup();
		const course = await alice.courses.save(createCourse({ title: 'Alice’s' }));

		expect(await bob.courses.list()).toEqual([]);
		expect(await bob.courses.get(course.id)).toBeNull();
		expect(await bob.courses.delete(course.id)).toBe(false);
		await expect(bob.courses.save({ ...course, title: 'Hijacked' })).rejects.toThrow();
		expect((await alice.courses.get(course.id))?.title).toBe('Alice’s');
	});

	test('refuses a save based on an old version', async () => {
		const { alice } = setup();
		const course = await alice.courses.save(createCourse({ title: 'v1' }));
		await alice.courses.save({ ...course, title: 'v2', updatedAt: '2030-01-01T00:00:00.000Z' }, { expectedUpdatedAt: course.updatedAt });

		const stale = alice.courses.save({ ...course, title: 'stale' }, { expectedUpdatedAt: course.updatedAt });

		await expect(stale).rejects.toBeInstanceOf(CourseConflictError);
		await expect(stale).rejects.toMatchObject({ currentUpdatedAt: '2030-01-01T00:00:00.000Z' });
		expect((await alice.courses.get(course.id))?.title).toBe('v2');
	});

	test('refuses invalid courses, and reports damaged stored ones', async () => {
		const { alice, db } = setup();
		const course = createCourse({ title: 'Fine' });

		await expect(alice.courses.save({ ...course, title: '' })).rejects.toBeInstanceOf(InvalidCourseError);
		await alice.courses.save(course);
		db.tables.courses![0]!.course = { schemaVersion: 1 };
		await expect(alice.courses.get(course.id)).rejects.toBeInstanceOf(InvalidCourseError);
	});

	test('treats malformed ids as not found without querying', async () => {
		const { alice } = setup();

		expect(await alice.courses.get('../x')).toBeNull();
		expect(await alice.courses.delete("x' or 1=1")).toBe(false);
	});
});

describe('Supabase asset store', () => {
	test('stores images in the user’s own folder, and only they can read them', async () => {
		const { alice, bob, db } = setup();

		const name = await alice.assets.save('course123456', PNG, 'image/png');

		expect([...db.files.keys()]).toEqual([`${ALICE}/course123456/${name}`]);
		expect(await alice.assets.read('course123456', name)).toEqual(PNG);
		expect(await bob.assets.read('course123456', name)).toBeNull();
	});

	test('validates uploads like the local store', async () => {
		const { alice } = setup();

		await expect(alice.assets.save('course123456', new TextEncoder().encode('<html>'), 'image/png')).rejects.toMatchObject({ status: 415 });
		expect(await alice.assets.read('course123456', '../../secret')).toBeNull();
	});

	test('removes every image of a course', async () => {
		const { alice, db } = setup();
		await alice.assets.save('course123456', PNG, 'image/png');
		await alice.assets.save('course123456', PNG, 'image/png');
		await alice.assets.save('othercourse1', PNG, 'image/png');

		await alice.assets.removeAll('course123456');

		expect([...db.files.keys()].every((path) => path.includes('othercourse1'))).toBe(true);
	});
});

describe('accounts', () => {
	test('read the plan from the profile, falling back to free', async () => {
		const { db, alice, bob } = setup();
		db.tables.profiles!.push({ id: ALICE, plan: 'free' }, { id: BOB, plan: 'enterprise-unknown' });

		expect(await loadAccount(alice.client, ALICE)).toEqual({ id: ALICE, plan: 'free' });
		expect(await loadAccount(bob.client, BOB)).toEqual({ id: BOB, plan: 'free' });
	});
});
