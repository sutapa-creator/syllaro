import { describe, expect, test } from 'vitest';
import type { Progress } from '../progress';
import {
	createNoopTracker,
	createScorm12Tracker,
	createTracker,
	findScorm12Api,
	formatScorm12Duration,
	type Scorm12Api,
	type WindowLike
} from './index';

function fakeLms(initial: Record<string, string> = {}) {
	const values = new Map(Object.entries({ 'cmi.core.lesson_status': 'not attempted', 'cmi.suspend_data': '', ...initial }));
	const calls: string[] = [];
	const api: Scorm12Api = {
		LMSInitialize: () => (calls.push('init'), 'true'),
		LMSFinish: () => (calls.push('finish'), 'true'),
		LMSCommit: () => (calls.push('commit'), 'true'),
		LMSGetLastError: () => '0',
		LMSGetValue: (key) => values.get(key) ?? '',
		LMSSetValue: (key, value) => (values.set(key, value), 'true')
	};
	return { api, values, calls };
}

const progress = (overrides: Partial<Progress> = {}): Progress => ({
	lessonsTotal: 2,
	lessonsVisited: 1,
	questionsTotal: 1,
	questionsAnswered: 0,
	questionsCorrect: 0,
	percentComplete: 33,
	scorePercent: null,
	status: 'incomplete',
	...overrides
});

describe('findScorm12Api', () => {
	test('finds the API in a parent frame', () => {
		const { api } = fakeLms();
		const top: WindowLike = { API: api };
		const middle: WindowLike = { parent: top };
		const course: WindowLike = { parent: middle };

		expect(findScorm12Api(course)).toBe(api);
	});

	test('falls back to the window that opened this one', () => {
		const { api } = fakeLms();

		expect(findScorm12Api({ opener: { API: api } })).toBe(api);
	});

	test('survives cross-origin frames and returns null when there is no LMS', () => {
		const crossOrigin = Object.defineProperty({}, 'API', {
			get() {
				throw new DOMException('Blocked', 'SecurityError');
			}
		}) as WindowLike;
		const self: WindowLike = { API: { notAnApi: true } };

		expect(findScorm12Api(crossOrigin)).toBeNull();
		expect(findScorm12Api(self)).toBeNull();
	});
});

describe('createScorm12Tracker', () => {
	test('marks a new attempt incomplete and returns saved resume data', () => {
		const { api, values } = fakeLms({ 'cmi.suspend_data': '{"saved":true}' });

		const resume = createScorm12Tracker(api).start();

		expect(resume).toBe('{"saved":true}');
		expect(values.get('cmi.core.lesson_status')).toBe('incomplete');
	});

	test('writes status, score, resume data and location, then commits', () => {
		const { api, values, calls } = fakeLms();
		const tracker = createScorm12Tracker(api);
		tracker.start();

		tracker.save(progress({ status: 'passed', scorePercent: 90, questionsAnswered: 1 }), 'resume', 'lesson-1');

		expect(values.get('cmi.core.lesson_status')).toBe('passed');
		expect(values.get('cmi.core.score.raw')).toBe('90');
		expect(values.get('cmi.core.score.max')).toBe('100');
		expect(values.get('cmi.suspend_data')).toBe('resume');
		expect(values.get('cmi.core.lesson_location')).toBe('lesson-1');
		expect(calls.at(-1)).toBe('commit');
	});

	test('does not report a score before any question is answered', () => {
		const { api, values } = fakeLms();
		const tracker = createScorm12Tracker(api);
		tracker.start();

		tracker.save(progress({ scorePercent: 0, questionsAnswered: 0 }), '', null);

		expect(values.has('cmi.core.score.raw')).toBe(false);
	});

	test('never downgrades a status the LMS already has', () => {
		const { api, values } = fakeLms({ 'cmi.core.lesson_status': 'passed', 'cmi.core.score.raw': '100' });
		const tracker = createScorm12Tracker(api);
		tracker.start();

		tracker.save(progress(), '', null);
		tracker.save(progress({ status: 'failed', scorePercent: 50, questionsAnswered: 1 }), '', null);

		expect(values.get('cmi.core.lesson_status')).toBe('passed');
		expect(values.get('cmi.core.score.raw')).toBe('100');
	});

	test('lets a learner who failed go on to pass, keeping the best score', () => {
		const { api, values } = fakeLms({ 'cmi.core.lesson_status': 'failed', 'cmi.core.score.raw': '50' });
		const tracker = createScorm12Tracker(api);
		tracker.start();

		tracker.save(progress({ status: 'failed', scorePercent: 0, questionsAnswered: 2 }), '', null);
		expect(values.get('cmi.core.score.raw')).toBe('50');

		tracker.save(progress({ status: 'passed', scorePercent: 100, questionsAnswered: 2 }), '', null);
		expect(values.get('cmi.core.lesson_status')).toBe('passed');
		expect(values.get('cmi.core.score.raw')).toBe('100');
	});

	test('finishes once, recording session time and how the learner left', () => {
		const { api, values, calls } = fakeLms();
		let clock = 0;
		const tracker = createScorm12Tracker(api, () => clock);
		tracker.start();
		clock = 65_500;

		tracker.finish(progress());
		tracker.finish(progress());
		tracker.save(progress({ status: 'passed' }), '', null);

		expect(values.get('cmi.core.session_time')).toBe('0000:01:05.50');
		expect(values.get('cmi.core.exit')).toBe('suspend');
		expect(calls.filter((c) => c === 'finish')).toHaveLength(1);
		expect(values.get('cmi.core.lesson_status')).toBe('incomplete');
	});
});

describe('createTracker', () => {
	test('uses SCORM when an LMS is present', () => {
		const tracker = createTracker('scorm12', { API: fakeLms().api });

		expect(tracker).toMatchObject({ kind: 'scorm12', isConnected: true });
	});

	test('reports a missing LMS instead of failing', () => {
		const tracker = createTracker('scorm12', {});

		expect(tracker).toMatchObject({ kind: 'scorm12', isConnected: false });
		expect(tracker.start()).toBeNull();
	});

	test('no tracking is always "connected"', () => {
		expect(createTracker('none', {})).toMatchObject({ kind: 'none', isConnected: true });
		expect(() => createNoopTracker().save(progress(), '', null)).not.toThrow();
		expect(() => createNoopTracker().finish(progress())).not.toThrow();
	});
});

describe('formatScorm12Duration', () => {
	test('formats as HHHH:MM:SS.SS', () => {
		expect(formatScorm12Duration(0)).toBe('0000:00:00.00');
		expect(formatScorm12Duration(3_723_450)).toBe('0001:02:03.45');
		expect(formatScorm12Duration(-5)).toBe('0000:00:00.00');
		expect(formatScorm12Duration(59_996)).toBe('0000:01:00.00');
		expect(formatScorm12Duration(3_599_999)).toBe('0001:00:00.00');
	});
});
