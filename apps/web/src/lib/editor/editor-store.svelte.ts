import type { Course, Lesson } from '@syllaro/course-schema';
import {
	canRedo,
	canUndo,
	CommandError,
	createHistory,
	execute,
	redo,
	undo,
	type Command,
	type History
} from '@syllaro/editor-core';

export type SaveState = 'saved' | 'saving' | 'unsaved' | 'error';
/** Saves the course; `version` is the server's last known `updatedAt`. Resolves to the new one. */
export type SaveCourse = (course: Course, version: string) => Promise<string>;

export const AUTOSAVE_DELAY_MS = 800;

/**
 * The editor's state. Components call `dispatch(command)`; the store keeps
 * undo/redo history and autosaves shortly after the last change.
 */
export class EditorStore {
	history: History;
	selectedLessonId: string | null;
	saveState: SaveState = $state('saved');
	errorMessage: string | null = $state(null);

	readonly course: Course;
	readonly selectedLesson: Lesson | null;
	readonly canUndo: boolean;
	readonly canRedo: boolean;

	readonly #save: SaveCourse;
	#lastSaved: Course;
	/** The server's `updatedAt` for #lastSaved, sent with each save to detect edits made elsewhere. */
	#version: string;
	#timer: ReturnType<typeof setTimeout> | null = null;
	#inflight: Promise<void> | null = null;

	constructor(course: Course, save: SaveCourse) {
		this.#save = save;
		this.#lastSaved = course;
		this.#version = course.updatedAt;
		this.history = $state.raw(createHistory(course));
		this.selectedLessonId = $state(course.lessons[0]?.id ?? null);
		this.course = $derived(this.history.present);
		this.selectedLesson = $derived(this.course.lessons.find((l) => l.id === this.selectedLessonId) ?? null);
		this.canUndo = $derived(canUndo(this.history));
		this.canRedo = $derived(canRedo(this.history));
	}

	get hasUnsavedChanges(): boolean {
		return this.course !== this.#lastSaved;
	}

	dispatch(command: Command): void {
		try {
			this.#setHistory(execute(this.history, command));
		} catch (error) {
			this.errorMessage = error instanceof CommandError ? error.message : 'That change could not be applied.';
		}
	}

	undo(): void {
		this.#setHistory(undo(this.history));
	}

	redo(): void {
		this.#setHistory(redo(this.history));
	}

	selectLesson(lessonId: string | null): void {
		this.selectedLessonId = lessonId;
	}

	/** Saves right away (waiting for any save already running). Resolves to false if saving failed. */
	async flush(): Promise<boolean> {
		this.#clearTimer();
		while (this.#inflight) await this.#inflight;

		const snapshot = this.course;
		if (snapshot === this.#lastSaved) {
			this.#markSaved();
			return true;
		}

		this.saveState = 'saving';
		const task = this.#save(snapshot, this.#version);
		this.#inflight = task.then(
			() => {},
			() => {}
		);
		try {
			this.#version = await task;
			this.#lastSaved = snapshot;
			if (this.course === snapshot) this.#markSaved();
			else this.saveState = 'unsaved';
			return true;
		} catch (error) {
			this.saveState = 'error';
			this.errorMessage = error instanceof Error ? error.message : 'Could not save your changes.';
			return false;
		} finally {
			this.#inflight = null;
		}
	}

	dispose(): void {
		this.#clearTimer();
	}

	#setHistory(next: History): void {
		if (next === this.history) return;
		this.history = next;
		if (!this.course.lessons.some((lesson) => lesson.id === this.selectedLessonId)) {
			this.selectedLessonId = this.course.lessons[0]?.id ?? null;
		}
		this.#clearTimer();
		// Undoing back to exactly what's on the server needs no save.
		if (this.course === this.#lastSaved) {
			this.#markSaved();
			return;
		}
		this.saveState = 'unsaved';
		this.#timer = setTimeout(() => void this.flush(), AUTOSAVE_DELAY_MS);
	}

	#markSaved(): void {
		this.saveState = 'saved';
		this.errorMessage = null;
	}

	#clearTimer(): void {
		if (this.#timer) clearTimeout(this.#timer);
		this.#timer = null;
	}
}
