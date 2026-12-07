import type { Course } from '@syllaro/course-schema';
import { applyCommand, type Command } from './commands';

export const MAX_HISTORY = 100;
/** Edits to the same field less than this far apart merge into one undo step… */
export const COALESCE_WINDOW_MS = 1000;
/** …until the step is this old, so long stretches of typing still undo in pieces. */
export const MAX_COALESCE_MS = 5000;

/**
 * Undo/redo as a list of course snapshots. Snapshots are cheap because
 * Immer shares every unchanged branch between versions.
 */
export interface History {
	readonly past: readonly Course[];
	readonly present: Course;
	readonly future: readonly Course[];
	readonly lastKey: string | null;
	readonly lastAt: number;
	readonly groupStartedAt: number;
}

export function createHistory(course: Course): History {
	return { past: [], present: course, future: [], lastKey: null, lastAt: 0, groupStartedAt: 0 };
}

function coalesceKey(command: Command): string | null {
	switch (command.type) {
		case 'block/update':
			return `block/update:${command.blockId}`;
		case 'lesson/rename':
			return `lesson/rename:${command.lessonId}`;
		case 'course/update':
		case 'theme/update':
		case 'settings/update':
			return `${command.type}:${Object.keys(command.changes).sort().join(',')}`;
		default:
			return null;
	}
}

export function execute(history: History, command: Command, now: number = Date.now()): History {
	const next = applyCommand(history.present, command);
	if (next === history.present) return history;

	const key = coalesceKey(command);
	const shouldMerge =
		key !== null &&
		key === history.lastKey &&
		now - history.lastAt < COALESCE_WINDOW_MS &&
		now - history.groupStartedAt < MAX_COALESCE_MS;

	return {
		past: shouldMerge ? history.past : [...history.past, history.present].slice(-MAX_HISTORY),
		present: next,
		future: [],
		lastKey: key,
		lastAt: now,
		groupStartedAt: shouldMerge ? history.groupStartedAt : now
	};
}

export const canUndo = (history: History): boolean => history.past.length > 0;
export const canRedo = (history: History): boolean => history.future.length > 0;

export function undo(history: History): History {
	const previous = history.past.at(-1);
	if (!previous) return history;
	return {
		past: history.past.slice(0, -1),
		present: previous,
		future: [history.present, ...history.future],
		lastKey: null,
		lastAt: 0,
		groupStartedAt: 0
	};
}

export function redo(history: History): History {
	const [next, ...rest] = history.future;
	if (!next) return history;
	return {
		past: [...history.past, history.present],
		present: next,
		future: rest,
		lastKey: null,
		lastAt: 0,
		groupStartedAt: 0
	};
}
