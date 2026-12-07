import { describe, expect, test } from 'vitest';
import { createBlock, createCourse, createLesson, type Course } from '@syllaro/course-schema';
import {
	applyCommand,
	canRedo,
	canUndo,
	COALESCE_WINDOW_MS,
	CommandError,
	createHistory,
	execute,
	MAX_COALESCE_MS,
	MAX_HISTORY,
	redo,
	undo
} from './index';

function courseWithBlocks(): Course {
	const blocks = [createBlock('text', 1, { html: 'a' }), createBlock('text', 1, { html: 'b' })];
	return createCourse({ title: 'Course', lessons: [createLesson('One', blocks), createLesson('Two')] });
}

describe('applyCommand', () => {
	test('returns a new course and leaves the original untouched', () => {
		const course = courseWithBlocks();

		const next = applyCommand(course, { type: 'course/update', changes: { title: 'Renamed' } });

		expect(next.title).toBe('Renamed');
		expect(course.title).toBe('Course');
		expect(next.lessons).toBe(course.lessons);
	});

	test('updates theme and settings', () => {
		const course = courseWithBlocks();

		const themed = applyCommand(course, { type: 'theme/update', changes: { accentColor: '#112233' } });
		const scored = applyCommand(themed, { type: 'settings/update', changes: { passingScore: 50 } });

		expect(scored.theme).toEqual({ accentColor: '#112233', fontFamily: 'sans' });
		expect(scored.settings.passingScore).toBe(50);
	});

	test('adds, renames, moves and removes lessons', () => {
		const course = courseWithBlocks();
		const extra = createLesson('Zero');
		const [first, second] = course.lessons as [Course['lessons'][0], Course['lessons'][0]];

		let next = applyCommand(course, { type: 'lesson/add', lesson: extra, index: 0 });
		next = applyCommand(next, { type: 'lesson/rename', lessonId: extra.id, title: 'Start' });
		next = applyCommand(next, { type: 'lesson/move', lessonId: second.id, toIndex: 0 });
		next = applyCommand(next, { type: 'lesson/remove', lessonId: first.id });

		expect(next.lessons.map((l) => l.title)).toEqual(['Two', 'Start']);
	});

	test('appends a lesson when no index is given and clamps out-of-range indexes', () => {
		const course = courseWithBlocks();
		const extra = createLesson('Last');

		const appended = applyCommand(course, { type: 'lesson/add', lesson: extra });
		const moved = applyCommand(appended, { type: 'lesson/move', lessonId: extra.id, toIndex: -5 });

		expect(appended.lessons.at(-1)?.id).toBe(extra.id);
		expect(moved.lessons[0]?.id).toBe(extra.id);
	});

	test('adds, updates, moves and removes blocks', () => {
		const course = courseWithBlocks();
		const lesson = course.lessons[0]!;
		const [a, b] = lesson.blocks as [Course['lessons'][0]['blocks'][0], Course['lessons'][0]['blocks'][0]];
		const added = createBlock('text', 1, { html: 'c' });

		let next = applyCommand(course, { type: 'block/add', lessonId: lesson.id, block: added });
		next = applyCommand(next, { type: 'block/update', lessonId: lesson.id, blockId: a.id, data: { html: 'A' } });
		next = applyCommand(next, { type: 'block/move', lessonId: lesson.id, blockId: added.id, toIndex: 0 });
		next = applyCommand(next, { type: 'block/remove', lessonId: lesson.id, blockId: b.id });

		expect(next.lessons[0]!.blocks.map((block) => block.data)).toEqual([{ html: 'c' }, { html: 'A' }]);
	});

	test('throws a CommandError when the target does not exist', () => {
		const course = courseWithBlocks();

		expect(() => applyCommand(course, { type: 'lesson/remove', lessonId: 'missing-id' })).toThrow(CommandError);
		expect(() =>
			applyCommand(course, { type: 'block/remove', lessonId: course.lessons[0]!.id, blockId: 'missing-id' })
		).toThrow(/Block missing-id not found/);
	});
});

describe('history', () => {
	test('undo and redo walk between snapshots', () => {
		const history = createHistory(courseWithBlocks());

		const edited = execute(history, { type: 'course/update', changes: { title: 'New' } }, 0);
		const undone = undo(edited);
		const redone = redo(undone);

		expect(canUndo(edited)).toBe(true);
		expect(undone.present.title).toBe('Course');
		expect(canRedo(undone)).toBe(true);
		expect(redone.present.title).toBe('New');
		expect(canRedo(redone)).toBe(false);
	});

	test('undo and redo do nothing at the ends of history', () => {
		const history = createHistory(courseWithBlocks());

		expect(undo(history)).toBe(history);
		expect(redo(history)).toBe(history);
	});

	test('merges rapid edits to the same field into one undo step', () => {
		const history = createHistory(courseWithBlocks());

		let next = execute(history, { type: 'course/update', changes: { title: 'N' } }, 0);
		next = execute(next, { type: 'course/update', changes: { title: 'Ne' } }, 100);
		next = execute(next, { type: 'course/update', changes: { title: 'New' } }, 200);

		expect(next.past).toHaveLength(1);
		expect(undo(next).present.title).toBe('Course');
	});

	test('starts a new undo step after the coalesce window', () => {
		const history = createHistory(courseWithBlocks());

		let next = execute(history, { type: 'course/update', changes: { title: 'A' } }, 0);
		next = execute(next, { type: 'course/update', changes: { title: 'B' } }, COALESCE_WINDOW_MS + 1);

		expect(next.past).toHaveLength(2);
	});

	test('long stretches of typing still split into several undo steps', () => {
		let history = createHistory(courseWithBlocks());

		// One keystroke every 300 ms for 12 seconds: never a pause, but more than MAX_COALESCE_MS long.
		for (let t = 0; t <= 12_000; t += 300) {
			history = execute(history, { type: 'course/update', changes: { title: `T${t}` } }, t);
		}

		expect(history.past.length).toBe(Math.ceil(12_000 / MAX_COALESCE_MS));
	});

	test('a new edit clears the redo stack', () => {
		const history = execute(createHistory(courseWithBlocks()), { type: 'course/update', changes: { title: 'A' } }, 0);

		const next = execute(undo(history), { type: 'course/update', changes: { description: 'B' } }, 5000);

		expect(next.future).toHaveLength(0);
	});

	test('ignores commands that change nothing', () => {
		const history = createHistory(courseWithBlocks());

		expect(execute(history, { type: 'course/update', changes: {} }, 0)).toBe(history);
	});

	test('keeps at most MAX_HISTORY undo steps', () => {
		let history = createHistory(courseWithBlocks());
		for (let i = 0; i < MAX_HISTORY + 10; i += 1) {
			history = execute(history, { type: 'lesson/add', lesson: createLesson(`L${i}`) }, i);
		}

		expect(history.past).toHaveLength(MAX_HISTORY);
	});
});
