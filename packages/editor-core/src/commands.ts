import { produce, type Draft } from 'immer';
import type { Block, Course, CourseSettings, Lesson, Theme } from '@syllaro/course-schema';

/**
 * Every edit to a course is one of these commands. The editor never changes a
 * course directly: it dispatches a command and gets a new course back. This is
 * the single seam where undo/redo, autosave and (later) real-time collaboration plug in.
 */
export type Command =
	| { type: 'course/update'; changes: Partial<Pick<Course, 'title' | 'description'>> }
	| { type: 'theme/update'; changes: Partial<Theme> }
	| { type: 'settings/update'; changes: Partial<CourseSettings> }
	| { type: 'lesson/add'; lesson: Lesson; index?: number }
	| { type: 'lesson/rename'; lessonId: string; title: string }
	| { type: 'lesson/remove'; lessonId: string }
	| { type: 'lesson/move'; lessonId: string; toIndex: number }
	| { type: 'block/add'; lessonId: string; block: Block; index?: number }
	| { type: 'block/update'; lessonId: string; blockId: string; data: unknown }
	| { type: 'block/remove'; lessonId: string; blockId: string }
	| { type: 'block/move'; lessonId: string; blockId: string; toIndex: number };

export type CommandType = Command['type'];
type CommandOf<T extends CommandType> = Extract<Command, { type: T }>;
type Handler<T extends CommandType> = (draft: Draft<Course>, command: CommandOf<T>) => void;

export class CommandError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'CommandError';
	}
}

function findLesson(draft: Draft<Course>, lessonId: string): Draft<Lesson> {
	const lesson = draft.lessons.find((l) => l.id === lessonId);
	if (!lesson) throw new CommandError(`Lesson ${lessonId} not found`);
	return lesson;
}

function indexOrThrow<T extends { id: string }>(items: T[], id: string, label: string): number {
	const index = items.findIndex((item) => item.id === id);
	if (index === -1) throw new CommandError(`${label} ${id} not found`);
	return index;
}

const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);

function insertAt<T>(items: T[], item: T, index: number | undefined): void {
	items.splice(clamp(index ?? items.length, 0, items.length), 0, item);
}

function moveWithin<T extends { id: string }>(items: T[], id: string, toIndex: number, label: string): void {
	const from = indexOrThrow(items, id, label);
	const [item] = items.splice(from, 1);
	items.splice(clamp(toIndex, 0, items.length), 0, item as T);
}

// Handlers write to an Immer draft; Immer turns that into a new, frozen course.
const handlers: { [T in CommandType]: Handler<T> } = {
	'course/update': (draft, { changes }) => Object.assign(draft, changes),
	'theme/update': (draft, { changes }) => Object.assign(draft.theme, changes),
	'settings/update': (draft, { changes }) => Object.assign(draft.settings, changes),
	'lesson/add': (draft, { lesson, index }) => insertAt(draft.lessons, lesson, index),
	'lesson/rename': (draft, { lessonId, title }) => {
		findLesson(draft, lessonId).title = title;
	},
	'lesson/remove': (draft, { lessonId }) => {
		draft.lessons.splice(indexOrThrow(draft.lessons, lessonId, 'Lesson'), 1);
	},
	'lesson/move': (draft, { lessonId, toIndex }) => moveWithin(draft.lessons, lessonId, toIndex, 'Lesson'),
	'block/add': (draft, { lessonId, block, index }) => insertAt(findLesson(draft, lessonId).blocks, block, index),
	'block/update': (draft, { lessonId, blockId, data }) => {
		const blocks = findLesson(draft, lessonId).blocks;
		const block = blocks[indexOrThrow(blocks, blockId, 'Block')] as Draft<Block>;
		block.data = data;
	},
	'block/remove': (draft, { lessonId, blockId }) => {
		const blocks = findLesson(draft, lessonId).blocks;
		blocks.splice(indexOrThrow(blocks, blockId, 'Block'), 1);
	},
	'block/move': (draft, { lessonId, blockId, toIndex }) =>
		moveWithin(findLesson(draft, lessonId).blocks, blockId, toIndex, 'Block')
};

/** Returns a new course with the command applied. Throws CommandError if a target doesn't exist. */
export function applyCommand(course: Course, command: Command): Course {
	const handler = handlers[command.type] as Handler<CommandType>;
	return produce(course, (draft) => {
		handler(draft, command);
	});
}
