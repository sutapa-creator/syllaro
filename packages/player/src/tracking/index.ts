import { createNoopTracker } from './noop';
import { createScorm12Tracker, findScorm12Api, type WindowLike } from './scorm12';
import type { Tracker, TrackingKind } from './types';

export function createTracker(kind: TrackingKind, win: WindowLike): Tracker {
	if (kind === 'scorm12') {
		const api = findScorm12Api(win);
		return api ? createScorm12Tracker(api) : createNoopTracker('scorm12', false);
	}
	return createNoopTracker();
}

export * from './types';
export { createNoopTracker } from './noop';
export { createScorm12Tracker, findScorm12Api, formatScorm12Duration } from './scorm12';
export type { Scorm12Api, WindowLike } from './scorm12';
