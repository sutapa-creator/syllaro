import type { Course } from '@syllaro/course-schema';
import { initialLearnerState, type LearnerState } from './progress';

/** SCORM 1.2 allows at most 4096 characters of suspend data. */
export const SCORM12_SUSPEND_DATA_LIMIT = 4096;
const RESUME_FORMAT_VERSION = 1;

interface ResumePayload {
	v: number;
	c: string | null;
	l: string[];
	a: Record<string, boolean>;
	/** Attempts per question. Dropped together with answers when space runs out. */
	t?: Record<string, number>;
}

/** Serializes learner state, dropping detail if it would not fit the LMS limit. */
export function encodeResume(state: LearnerState, maxLength: number = SCORM12_SUSPEND_DATA_LIMIT): string {
	const base = { v: RESUME_FORMAT_VERSION, c: state.currentLessonId };
	const attempts: ResumePayload[] = [
		{ ...base, l: [...state.visitedLessonIds], a: { ...state.answers }, t: { ...state.attempts } },
		{ ...base, l: [...state.visitedLessonIds], a: {} },
		{ ...base, l: [], a: {} }
	];
	for (const payload of attempts) {
		const encoded = JSON.stringify(payload);
		if (encoded.length <= maxLength) return encoded;
	}
	return '';
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Restores learner state saved by encodeResume. Ignores anything that no longer exists in the course. */
export function decodeResume(raw: string | null, course: Course): LearnerState | null {
	if (!raw) return null;

	let payload: unknown;
	try {
		payload = JSON.parse(raw);
	} catch {
		return null;
	}
	if (!isRecord(payload) || payload.v !== RESUME_FORMAT_VERSION) return null;

	const lessonIds = new Set(course.lessons.map((lesson) => lesson.id));
	const blockIds = new Set(course.lessons.flatMap((lesson) => lesson.blocks.map((block) => block.id)));

	const visited = Array.isArray(payload.l)
		? payload.l.filter((id): id is string => typeof id === 'string' && lessonIds.has(id))
		: [];
	const answers = isRecord(payload.a)
		? Object.fromEntries(
				Object.entries(payload.a).filter(([id, value]) => blockIds.has(id) && typeof value === 'boolean')
			)
		: {};
	const attempts = isRecord(payload.t)
		? Object.fromEntries(
				Object.entries(payload.t).filter(
					([id, value]) => blockIds.has(id) && typeof value === 'number' && Number.isInteger(value) && value > 0
				)
			)
		: {};
	const current =
		typeof payload.c === 'string' && lessonIds.has(payload.c) ? payload.c : initialLearnerState(course).currentLessonId;

	return {
		currentLessonId: current,
		visitedLessonIds: current && !visited.includes(current) ? [...visited, current] : visited,
		answers: answers as Record<string, boolean>,
		attempts: attempts as Record<string, number>
	};
}
