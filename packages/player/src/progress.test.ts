import { describe, expect, test } from 'vitest';
import { createBlock, createCourse, createLesson, type Course } from '@syllaro/course-schema';
import {
	clearAnswer,
	computeProgress,
	findLessonToReview,
	initialLearnerState,
	openLesson,
	recordAnswer
} from './progress';
import { decodeResume, encodeResume } from './resume';
import { themeStyle } from './theme';

const SCORED = new Set(['quiz']);

function makeCourse(): Course {
	const quiz1 = createBlock('quiz', 1, {});
	const quiz2 = createBlock('quiz', 1, {});
	return createCourse({
		title: 'C',
		lessons: [
			createLesson('One', [createBlock('text', 1, {}), quiz1]),
			createLesson('Two', [quiz2]),
			createLesson('Three')
		]
	});
}

const ids = (course: Course) => {
	const [one, two, three] = course.lessons;
	return { one: one!, two: two!, three: three!, quiz1: one!.blocks[1]!.id, quiz2: two!.blocks[0]!.id };
};

describe('learner state', () => {
	test('starts on the first lesson, which counts as opened', () => {
		const course = makeCourse();

		expect(initialLearnerState(course)).toEqual({
			currentLessonId: course.lessons[0]!.id,
			visitedLessonIds: [course.lessons[0]!.id],
			answers: {},
			attempts: {}
		});
	});

	test('an empty course has no current lesson', () => {
		const course = createCourse({ title: 'Empty', lessons: [] });

		expect(initialLearnerState(course).currentLessonId).toBeNull();
		expect(computeProgress(course, initialLearnerState(course), SCORED).status).toBe('completed');
	});

	test('updates never change the previous state', () => {
		const course = makeCourse();
		const { two, quiz1 } = ids(course);
		const state = Object.freeze(initialLearnerState(course));

		const next = recordAnswer(openLesson(state, two.id), quiz1, true);

		expect(state.answers).toEqual({});
		expect(next.visitedLessonIds).toHaveLength(2);
		expect(openLesson(next, two.id).visitedLessonIds).toHaveLength(2);
		expect(clearAnswer(next, quiz1).answers).toEqual({});
	});
});

describe('computeProgress', () => {
	test('is incomplete until every lesson is opened and every question answered', () => {
		const course = makeCourse();
		const { two, quiz1 } = ids(course);
		const state = recordAnswer(openLesson(initialLearnerState(course), two.id), quiz1, true);

		const progress = computeProgress(course, state, SCORED);

		expect(progress).toMatchObject({
			lessonsTotal: 3,
			lessonsVisited: 2,
			questionsTotal: 2,
			questionsAnswered: 1,
			questionsCorrect: 1,
			percentComplete: 60,
			scorePercent: 50,
			status: 'incomplete'
		});
	});

	test('passes or fails against the passing score once finished', () => {
		const course = makeCourse();
		const { two, three, quiz1, quiz2 } = ids(course);
		let state = openLesson(openLesson(initialLearnerState(course), two.id), three.id);
		state = recordAnswer(recordAnswer(state, quiz1, true), quiz2, true);

		expect(computeProgress(course, state, SCORED).status).toBe('passed');
		expect(computeProgress(course, recordAnswer(state, quiz2, false), SCORED)).toMatchObject({
			scorePercent: 50,
			status: 'failed'
		});
	});

	test('a course without questions is completed once every lesson is opened', () => {
		const course = createCourse({ title: 'C', lessons: [createLesson('A'), createLesson('B')] });
		const state = openLesson(initialLearnerState(course), course.lessons[1]!.id);

		expect(computeProgress(course, state, SCORED)).toMatchObject({ scorePercent: null, status: 'completed' });
	});
});

describe('findLessonToReview', () => {
	test('points at the first unopened lesson or wrongly answered question', () => {
		const course = makeCourse();
		const { one, two, three, quiz1, quiz2 } = ids(course);
		const opened = openLesson(openLesson(initialLearnerState(course), two.id), three.id);

		expect(findLessonToReview(course, initialLearnerState(course), SCORED)).toBe(one.id);
		expect(findLessonToReview(course, recordAnswer(opened, quiz1, true), SCORED)).toBe(two.id);
		const allRight = recordAnswer(recordAnswer(opened, quiz1, true), quiz2, true);
		expect(findLessonToReview(course, allRight, SCORED)).toBe(one.id);
	});
});

describe('attempts', () => {
	test('each answer counts as an attempt, and clearing an answer keeps the count', () => {
		const course = makeCourse();
		const { quiz1 } = ids(course);

		const once = recordAnswer(initialLearnerState(course), quiz1, false);
		const twice = recordAnswer(clearAnswer(once, quiz1), quiz1, true);

		expect(once.attempts[quiz1]).toBe(1);
		expect(clearAnswer(once, quiz1).attempts[quiz1]).toBe(1);
		expect(twice.attempts[quiz1]).toBe(2);
	});

	test('survive resume, so reloading the course does not reset them', () => {
		const course = makeCourse();
		const { quiz1 } = ids(course);
		const state = recordAnswer(recordAnswer(initialLearnerState(course), quiz1, false), quiz1, false);

		expect(decodeResume(encodeResume(state), course)?.attempts).toEqual({ [quiz1]: 2 });
	});

	test('resume data from before attempts existed still loads', () => {
		const course = makeCourse();
		const { quiz1 } = ids(course);
		const legacy = JSON.stringify({ v: 1, c: null, l: [], a: { [quiz1]: true } });

		expect(decodeResume(legacy, course)).toMatchObject({ answers: { [quiz1]: true }, attempts: {} });
	});
});

describe('resume data', () => {
	test('round-trips learner state', () => {
		const course = makeCourse();
		const { two, quiz1 } = ids(course);
		const state = recordAnswer(openLesson(initialLearnerState(course), two.id), quiz1, false);

		expect(decodeResume(encodeResume(state), course)).toEqual(state);
	});

	test('drops detail to stay under the size limit', () => {
		const course = makeCourse();
		const state = recordAnswer(initialLearnerState(course), ids(course).quiz1, true);

		const encoded = encodeResume(state, 60);

		expect(encoded.length).toBeLessThanOrEqual(60);
		expect(JSON.parse(encoded).a).toEqual({});
		expect(encodeResume(state, 5)).toBe('');
	});

	test('ignores garbage and things that no longer exist in the course', () => {
		const course = makeCourse();
		const stale = JSON.stringify({ v: 1, c: 'gone-lesson', l: ['gone-lesson', 42], a: { gone: true } });

		expect(decodeResume(null, course)).toBeNull();
		expect(decodeResume('{not json', course)).toBeNull();
		expect(decodeResume('{"v":99}', course)).toBeNull();
		expect(decodeResume(stale, course)).toEqual(initialLearnerState(course));
	});
});

describe('themeStyle', () => {
	test('writes the theme as CSS custom properties', () => {
		const style = themeStyle({ accentColor: '#123456', fontFamily: 'serif' });

		expect(style).toContain('--syllaro-accent: #123456');
		expect(style).toContain('Georgia');
	});

	test('falls back to a safe accent color when given something unexpected', () => {
		const style = themeStyle({ accentColor: 'red; background: url(x)', fontFamily: 'sans' });

		expect(style).toContain('--syllaro-accent: #0f766e');
		expect(style).not.toContain('url(x)');
	});
});
