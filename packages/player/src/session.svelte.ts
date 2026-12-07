import type { Course, Lesson } from '@syllaro/course-schema';
import { SCORED_BLOCK_TYPES, type BlockInteraction } from '@syllaro/blocks';
import {
	clearAnswer,
	computeProgress,
	initialLearnerState,
	openLesson,
	recordAnswer,
	type LearnerState,
	type Progress
} from './progress';
import { decodeResume, encodeResume } from './resume';
import type { Tracker } from './tracking/types';

/** Reactive learner session: wraps the pure progress functions and reports every change to the tracker. */
export class PlayerSession {
	readonly course: Course;
	readonly #tracker: Tracker;
	#hasStarted = false;

	state: LearnerState;
	readonly progress: Progress;
	readonly currentIndex: number;
	readonly currentLesson: Lesson | null;

	constructor(course: Course, tracker: Tracker) {
		this.course = course;
		this.#tracker = tracker;
		this.state = $state.raw(initialLearnerState(course));
		this.progress = $derived(computeProgress(this.course, this.state, SCORED_BLOCK_TYPES));
		this.currentIndex = $derived(this.course.lessons.findIndex((l) => l.id === this.state.currentLessonId));
		this.currentLesson = $derived(this.course.lessons[this.currentIndex] ?? null);
	}

	/** Opens the tracking session and restores saved progress. Safe to call more than once. */
	begin(): void {
		if (this.#hasStarted) return;
		this.#hasStarted = true;
		const saved = this.#tracker.start();
		this.state = decodeResume(saved, this.course) ?? initialLearnerState(this.course);
		this.#persist();
	}

	finish(): void {
		if (!this.#hasStarted) return;
		this.#tracker.finish(this.progress);
	}

	open(lessonId: string): void {
		this.#update(openLesson(this.state, lessonId));
	}

	interact(blockId: string, interaction: BlockInteraction): void {
		this.#update(
			interaction.kind === 'answered'
				? recordAnswer(this.state, blockId, interaction.correct)
				: clearAnswer(this.state, blockId)
		);
	}

	resultFor(blockId: string): boolean | null {
		return this.state.answers[blockId] ?? null;
	}

	attemptsFor(blockId: string): number {
		return this.state.attempts[blockId] ?? 0;
	}

	#update(next: LearnerState): void {
		this.state = next;
		this.#persist();
	}

	#persist(): void {
		if (!this.#hasStarted) return;
		this.#tracker.save(this.progress, encodeResume(this.state), this.state.currentLessonId);
	}
}
