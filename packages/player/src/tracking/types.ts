import type { Progress } from '../progress';

export const TRACKING_KINDS = ['none', 'scorm12'] as const;
export type TrackingKind = (typeof TRACKING_KINDS)[number];

/**
 * Reports learner progress to wherever the course is running. Each standard
 * (SCORM 1.2 today; SCORM 2004, xAPI and cmi5 later) is one implementation.
 */
export interface Tracker {
	readonly kind: TrackingKind;
	/** False when tracking was requested but no LMS was found. */
	readonly isConnected: boolean;
	/** Opens the session. Returns resume data saved by a previous session, if any. */
	start(): string | null;
	save(progress: Progress, resumeData: string, location: string | null): void;
	finish(progress: Progress): void;
}
