import type { Course } from '@syllaro/course-schema';

export interface CourseSummary {
	readonly id: string;
	readonly title: string;
	readonly description: string;
	readonly lessonCount: number;
	readonly updatedAt: string;
}

/**
 * Where courses are stored. Today: JSON files on disk. Later: Postgres/Supabase.
 * Routes only ever talk to this interface, so swapping storage touches one file.
 */
export interface CourseRepository {
	list(): Promise<CourseSummary[]>;
	get(id: string): Promise<Course | null>;
	/**
	 * Validates, then stores the course. Throws InvalidCourseError if it isn't valid.
	 * With `expectedUpdatedAt`, throws CourseConflictError unless the stored course still
	 * has that `updatedAt` (someone else saved in between), so edits are never silently lost.
	 */
	save(course: Course, options?: SaveOptions): Promise<Course>;
	/** Returns false if there was nothing to delete. */
	delete(id: string): Promise<boolean>;
}

export interface SaveOptions {
	readonly expectedUpdatedAt?: string;
}

export class CourseConflictError extends Error {
	readonly currentUpdatedAt: string | null;

	constructor(currentUpdatedAt: string | null) {
		super('This course was changed somewhere else since you opened it.');
		this.name = 'CourseConflictError';
		this.currentUpdatedAt = currentUpdatedAt;
	}
}

export class InvalidCourseError extends Error {
	readonly details: readonly string[];

	constructor(details: readonly string[]) {
		super(`Invalid course: ${details.join('; ')}`);
		this.name = 'InvalidCourseError';
		this.details = details;
	}
}

export function toSummary(course: Course): CourseSummary {
	return {
		id: course.id,
		title: course.title,
		description: course.description,
		lessonCount: course.lessons.length,
		updatedAt: course.updatedAt
	};
}
