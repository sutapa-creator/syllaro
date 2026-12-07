import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { createCourse, createLesson, type Course } from '@syllaro/course-schema';
import { AUTOSAVE_DELAY_MS, EditorStore } from './editor-store.svelte.ts';

const rename = (title: string) => ({ type: 'course/update' as const, changes: { title } });

let saves = 0;
const nextVersion = async () => `2026-12-01T00:00:0${++saves}.000Z`;

function setup(save: (course: Course, version: string) => Promise<string> = nextVersion) {
	const course = createCourse({ title: 'Original', lessons: [createLesson('One'), createLesson('Two')] });
	const saveSpy = vi.fn(save);
	return { course, save: saveSpy, store: new EditorStore(course, saveSpy) };
}

beforeEach(() => {
	vi.useFakeTimers();
});

afterEach(() => {
	vi.useRealTimers();
});

describe('EditorStore autosave', () => {
	test('saves shortly after the last change, once', async () => {
		const { store, save } = setup();

		store.dispatch(rename('A'));
		store.dispatch(rename('AB'));
		expect(store.saveState).toBe('unsaved');
		await vi.advanceTimersByTimeAsync(AUTOSAVE_DELAY_MS);

		expect(save).toHaveBeenCalledTimes(1);
		expect(save.mock.calls[0]![0].title).toBe('AB');
		expect(store.saveState).toBe('saved');
		expect(store.hasUnsavedChanges).toBe(false);
	});

	test('undoing back to the saved course shows "saved" without saving', async () => {
		const { store, save } = setup();

		store.dispatch(rename('Changed'));
		store.undo();

		expect(store.saveState).toBe('saved');
		await vi.advanceTimersByTimeAsync(AUTOSAVE_DELAY_MS * 2);
		expect(save).not.toHaveBeenCalled();
	});

	test('a failed save reports the error, and a later success clears it', async () => {
		let shouldFail = true;
		const { store } = setup(async () => {
			if (shouldFail) throw new Error('Server is down');
			return nextVersion();
		});

		store.dispatch(rename('A'));
		const firstAttempt = await store.flush();

		expect(firstAttempt).toBe(false);
		expect(store.saveState).toBe('error');
		expect(store.errorMessage).toBe('Server is down');

		shouldFail = false;
		const retry = await store.flush();

		expect(retry).toBe(true);
		expect(store.saveState).toBe('saved');
		expect(store.errorMessage).toBeNull();
	});

	test('edits made while a save is running are saved afterwards', async () => {
		let finishSave: () => void = () => {};
		const { store, save } = setup(
			() => new Promise<string>((resolve) => (finishSave = () => void nextVersion().then(resolve)))
		);

		store.dispatch(rename('First'));
		const saving = store.flush();
		store.dispatch(rename('Second'));
		finishSave();
		await saving;

		expect(store.saveState).toBe('unsaved');
		const next = store.flush();
		finishSave();
		await next;
		expect(save).toHaveBeenCalledTimes(2);
		expect(save.mock.calls[1]![0].title).toBe('Second');
		expect(store.saveState).toBe('saved');
	});
});

describe('EditorStore versions', () => {
	test('sends the loaded version first, then the version each save returns', async () => {
		const { store, save, course } = setup(async () => 'v2');

		store.dispatch(rename('A'));
		await store.flush();
		store.dispatch(rename('B'));
		await store.flush();

		expect(save.mock.calls.map((call) => call[1])).toEqual([course.updatedAt, 'v2']);
	});
});

describe('EditorStore editing', () => {
	test('selects another lesson when the selected one is removed', () => {
		const { store, course } = setup();
		const [first, second] = course.lessons;

		store.dispatch({ type: 'lesson/remove', lessonId: first!.id });

		expect(store.selectedLessonId).toBe(second!.id);
	});

	test('reports commands that cannot be applied instead of throwing', () => {
		const { store } = setup();

		store.dispatch({ type: 'lesson/remove', lessonId: 'missing-lesson' });

		expect(store.errorMessage).toMatch(/not found/);
	});
});
