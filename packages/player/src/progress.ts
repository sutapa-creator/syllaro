import type { Course } from '@syllaro/course-schema';

export type CompletionStatus = 'incomplete' | 'completed' | 'passed' | 'failed';

/** What the learner has done so far. Every update returns a new object. */
export interface LearnerState {
	readonly currentLessonId: string | null;
	readonly visitedLessonIds: readonly string[];
	/** blockId → whether the learner's latest answer was correct. */
	readonly answers: Readonly<Record<string, boolean>>;
	/** blockId → how many times the learner has submitted an answer. */
	readonly attempts: Readonly<Record<string, number>>;
}

export interface Progress {
	readonly lessonsTotal: number;
	readonly lessonsVisited: number;
	readonly questionsTotal: number;
	readonly questionsAnswered: number;
	readonly questionsCorrect: number;
	readonly percentComplete: number;
	/** null when the course has no scored blocks. */
	readonly scorePercent: number | null;
	readonly status: CompletionStatus;
}

export function initialLearnerState(course: Course): LearnerState {
	const first = course.lessons[0]?.id ?? null;
	return { currentLessonId: first, visitedLessonIds: first ? [first] : [], answers: {}, attempts: {} };
}

export function openLesson(state: LearnerState, lessonId: string): LearnerState {
	const visited = state.visitedLessonIds.includes(lessonId)
		? state.visitedLessonIds
		: [...state.visitedLessonIds, lessonId];
	return { ...state, currentLessonId: lessonId, visitedLessonIds: visited };
}

export function recordAnswer(state: LearnerState, blockId: string, correct: boolean): LearnerState {
	return {
		...state,
		answers: { ...state.answers, [blockId]: correct },
		attempts: { ...state.attempts, [blockId]: (state.attempts[blockId] ?? 0) + 1 }
	};
}

export function clearAnswer(state: LearnerState, blockId: string): LearnerState {
	const { [blockId]: _removed, ...rest } = state.answers;
	return { ...state, answers: rest };
}

export function scoredBlockIds(course: Course, scoredTypes: ReadonlySet<string>): string[] {
	return course.lessons.flatMap((lesson) =>
		lesson.blocks.filter((block) => scoredTypes.has(block.type)).map((block) => block.id)
	);
}

/** The first lesson the learner hasn't opened, or that has a question they haven't got right. */
export function findLessonToReview(
	course: Course,
	state: LearnerState,
	scoredTypes: ReadonlySet<string>
): string | null {
	const needsWork = course.lessons.find(
		(lesson) =>
			!state.visitedLessonIds.includes(lesson.id) ||
			lesson.blocks.some((block) => scoredTypes.has(block.type) && state.answers[block.id] !== true)
	);
	return (needsWork ?? course.lessons[0])?.id ?? null;
}

function statusFor(isFinished: boolean, scorePercent: number | null, passingScore: number): CompletionStatus {
	if (!isFinished) return 'incomplete';
	if (scorePercent === null) return 'completed';
	return scorePercent >= passingScore ? 'passed' : 'failed';
}

/**
 * A course is finished when every lesson has been opened and every scored
 * block answered. Unanswered questions count as wrong in the score.
 */
export function computeProgress(course: Course, state: LearnerState, scoredTypes: ReadonlySet<string>): Progress {
	const lessonIds = new Set(course.lessons.map((lesson) => lesson.id));
	const lessonsTotal = lessonIds.size;
	const lessonsVisited = state.visitedLessonIds.filter((id) => lessonIds.has(id)).length;

	const questionIds = scoredBlockIds(course, scoredTypes);
	const answered = questionIds.filter((id) => Object.hasOwn(state.answers, id));
	const questionsCorrect = answered.filter((id) => state.answers[id] === true).length;
	const questionsTotal = questionIds.length;

	const units = lessonsTotal + questionsTotal;
	const percentComplete = units === 0 ? 100 : Math.round(((lessonsVisited + answered.length) / units) * 100);
	const scorePercent = questionsTotal === 0 ? null : Math.round((questionsCorrect / questionsTotal) * 100);
	const isFinished = lessonsVisited === lessonsTotal && answered.length === questionsTotal;

	return {
		lessonsTotal,
		lessonsVisited,
		questionsTotal,
		questionsAnswered: answered.length,
		questionsCorrect,
		percentComplete,
		scorePercent,
		status: statusFor(isFinished, scorePercent, course.settings.passingScore)
	};
}
