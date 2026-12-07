import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { isRedirect } from '@sveltejs/kit';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

let directory: string;
let locals: App.Locals;
let actions: typeof import('./+page.server.ts').actions;
let load: typeof import('./+page.server.ts').load;

beforeAll(async () => {
	directory = await mkdtemp(join(tmpdir(), 'syllaro-dashboard-'));
	process.env.SYLLARO_DATA_DIR = directory;
	({ actions, load } = await import('./+page.server.ts'));
	const { courses, assets } = await import('#lib/server/courses/index.ts');
	locals = { courses, assets } as App.Locals;
});

afterAll(async () => {
	await rm(directory, { recursive: true, force: true });
});

type ActionEvent = Parameters<NonNullable<typeof actions.create>>[0];

function form(fields: Record<string, string>): ActionEvent {
	const body = new URLSearchParams(fields);
	const request = new Request('http://localhost/', { method: 'POST', body });
	return { request, locals } as ActionEvent;
}

/** Runs an action that should redirect, and returns where it redirected to. */
async function redirectOf(run: unknown): Promise<string> {
	try {
		await run;
	} catch (thrown) {
		if (isRedirect(thrown)) return thrown.location;
		throw thrown;
	}
	throw new Error('Expected a redirect');
}

const listed = async () => ((await load({ locals } as Parameters<typeof load>[0])) as { courses: { id: string; title: string }[] }).courses;

describe('dashboard actions', () => {
	test('create saves a course and opens it in the editor', async () => {
		const location = await redirectOf(actions.create!(form({ title: '  Fire safety  ' })));

		expect(location).toMatch(/^\/create\/courses\/[A-Za-z0-9_-]+$/);
		expect((await listed()).map((c) => c.title)).toContain('Fire safety');
	});

	test('create refuses a blank or overlong title', async () => {
		expect(await actions.create!(form({ title: '   ' }))).toMatchObject({ status: 400 });
		expect(await actions.create!(form({ title: 'x'.repeat(201) }))).toMatchObject({ status: 400 });
	});

	test('sample makes a copy of the sample course', async () => {
		await redirectOf(actions.sample!(form({})));

		expect((await listed()).map((c) => c.title)).toContain('Spotting Phishing Emails');
	});

	test('delete removes a course, and reports one that is already gone', async () => {
		const location = await redirectOf(actions.create!(form({ title: 'Temporary' })));
		const id = location.split('/').at(-1)!;

		expect(await actions.delete!(form({ id }))).toEqual({ deleted: id });
		expect((await listed()).map((c) => c.id)).not.toContain(id);
		expect(await actions.delete!(form({ id }))).toMatchObject({ status: 404 });
	});
});
