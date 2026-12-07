import type { Tracker, TrackingKind } from './types';

/** Used in the editor preview, plain web exports, and when no LMS is found. */
export function createNoopTracker(kind: TrackingKind = 'none', isConnected: boolean = kind === 'none'): Tracker {
	return {
		kind,
		isConnected,
		start: () => null,
		save: () => {},
		finish: () => {}
	};
}
