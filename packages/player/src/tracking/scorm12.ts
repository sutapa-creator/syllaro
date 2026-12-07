import type { Progress } from '../progress';
import type { Tracker } from './types';

/** The JavaScript object a SCORM 1.2 LMS exposes as `window.API` in a parent frame. */
export interface Scorm12Api {
	LMSInitialize(arg: ''): string;
	LMSFinish(arg: ''): string;
	LMSGetValue(key: string): string;
	LMSSetValue(key: string, value: string): string;
	LMSCommit(arg: ''): string;
	LMSGetLastError(): string;
}

export interface WindowLike {
	readonly API?: unknown;
	readonly parent?: WindowLike | null;
	readonly opener?: WindowLike | null;
}

const MAX_FRAME_DEPTH = 10;

/**
 * Status only ever moves up this ladder. A learner who passed stays passed even if
 * they retake a question and get it wrong; a learner who failed can still pass later.
 */
const STATUS_RANK: Readonly<Record<string, number>> = {
	incomplete: 1,
	failed: 2,
	completed: 3,
	passed: 3
};
const rankOf = (status: string): number => STATUS_RANK[status] ?? 0;
const API_METHODS = ['LMSInitialize', 'LMSFinish', 'LMSGetValue', 'LMSSetValue', 'LMSCommit', 'LMSGetLastError'];

function isScorm12Api(value: unknown): value is Scorm12Api {
	if (typeof value !== 'object' || value === null) return false;
	const candidate = value as Record<string, unknown>;
	return API_METHODS.every((method) => typeof candidate[method] === 'function');
}

/** Reading properties of a cross-origin frame throws, so every read is guarded. */
function safeRead<T>(read: () => T): T | null {
	try {
		return read();
	} catch {
		return null;
	}
}

function searchFrames(start: WindowLike | null): Scorm12Api | null {
	let current = start;
	for (let depth = 0; current && depth <= MAX_FRAME_DEPTH; depth += 1) {
		const frame: WindowLike = current;
		const api = safeRead(() => frame.API);
		if (isScorm12Api(api)) return api;
		const parent = safeRead(() => frame.parent ?? null);
		if (!parent || parent === frame) return null;
		current = parent;
	}
	return null;
}

/** Looks for the LMS API in parent frames, then in the window that opened this one. */
export function findScorm12Api(win: WindowLike): Scorm12Api | null {
	return searchFrames(win) ?? searchFrames(safeRead(() => win.opener ?? null));
}

/** Formats milliseconds as SCORM 1.2 CMITimespan: HHHH:MM:SS.SS */
export function formatScorm12Duration(ms: number): string {
	// Work in whole hundredths so rounding can never produce "60.00" seconds.
	const hundredths = Math.round(Math.max(0, ms) / 10);
	const hours = Math.floor(hundredths / 360_000);
	const minutes = Math.floor((hundredths % 360_000) / 6000);
	const seconds = Math.floor((hundredths % 6000) / 100);
	const fraction = hundredths % 100;
	const pad = (value: number, width: number) => String(value).padStart(width, '0');
	return `${pad(hours, 4)}:${pad(minutes, 2)}:${pad(seconds, 2)}.${pad(fraction, 2)}`;
}

function parseScore(raw: string): number | null {
	const score = Number.parseFloat(raw);
	return Number.isFinite(score) ? score : null;
}

export function createScorm12Tracker(api: Scorm12Api, now: () => number = Date.now): Tracker {
	let lmsStatus = '';
	let bestScore: number | null = null;
	let startedAt = now();
	let isFinished = false;

	function writeProgress(progress: Progress, resumeData: string, location: string | null): void {
		if (rankOf(progress.status) > rankOf(lmsStatus)) {
			api.LMSSetValue('cmi.core.lesson_status', progress.status);
			lmsStatus = progress.status;
		}
		// Report a score once there is one (never "0%" for a learner who just started), and keep the best.
		const score = progress.questionsAnswered > 0 ? progress.scorePercent : null;
		if (score !== null && (bestScore === null || score > bestScore)) {
			api.LMSSetValue('cmi.core.score.min', '0');
			api.LMSSetValue('cmi.core.score.max', '100');
			api.LMSSetValue('cmi.core.score.raw', String(score));
			bestScore = score;
		}
		api.LMSSetValue('cmi.suspend_data', resumeData);
		if (location) api.LMSSetValue('cmi.core.lesson_location', location);
	}

	return {
		kind: 'scorm12',
		isConnected: true,
		start() {
			api.LMSInitialize('');
			startedAt = now();
			lmsStatus = api.LMSGetValue('cmi.core.lesson_status');
			bestScore = parseScore(api.LMSGetValue('cmi.core.score.raw'));
			if (rankOf(lmsStatus) < rankOf('incomplete')) {
				api.LMSSetValue('cmi.core.lesson_status', 'incomplete');
				lmsStatus = 'incomplete';
			}
			api.LMSCommit('');
			return api.LMSGetValue('cmi.suspend_data') || null;
		},
		save(progress, resumeData, location) {
			if (isFinished) return;
			writeProgress(progress, resumeData, location);
			api.LMSCommit('');
		},
		finish(progress) {
			if (isFinished) return;
			isFinished = true;
			api.LMSSetValue('cmi.core.session_time', formatScorm12Duration(now() - startedAt));
			api.LMSSetValue('cmi.core.exit', progress.status === 'incomplete' ? 'suspend' : '');
			api.LMSCommit('');
			api.LMSFinish('');
		}
	};
}
