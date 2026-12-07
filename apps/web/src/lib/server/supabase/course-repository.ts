import type { SupabaseClient } from '@supabase/supabase-js';
import { ID_PATTERN, type Course } from '@syllaro/course-schema';
import type { AppLogger } from '../logger.ts';
import {
	CourseConflictError,
	InvalidCourseError,
	type CourseRepository,
	type CourseSummary,
	type SaveOptions
} from '../courses/repository.ts';
import { validateCourse } from '../courses/validate.ts';

const TABLE = 'courses';

/** One row of the `courses` table (see supabase/migrations). */
interface CourseRow {
	id: string;
	title: string;
	description: string;
	lesson_count: number;
	updated_at: string;
	course: unknown;
}

const SUMMARY_COLUMNS = 'id, title, description, lesson_count, updated_at';

function toRow(course: Course): CourseRow {
	return {
		id: course.id,
		title: course.title,
		description: course.description,
		lesson_count: course.lessons.length,
		updated_at: course.updatedAt,
		course
	};
}

function fail(action: string, error: { message: string }): never {
	throw new Error(`Could not ${action}: ${error.message}`);
}

/**
 * Courses in Supabase Postgres. The client acts as the signed-in user, and row-level
 * security limits every query to that user's own courses, so no query here filters by owner.
 * The dashboard reads only the summary columns, never the course bodies.
 */
export function createSupabaseCourseRepository(client: SupabaseClient, logger: AppLogger): CourseRepository {
	async function list(): Promise<CourseSummary[]> {
		const { data, error } = await client.from(TABLE).select(SUMMARY_COLUMNS).order('updated_at', { ascending: false });
		if (error) fail('list courses', error);
		return (data as Omit<CourseRow, 'course'>[]).map((row) => ({
			id: row.id,
			title: row.title,
			description: row.description,
			lessonCount: row.lesson_count,
			updatedAt: row.updated_at
		}));
	}

	async function get(id: string): Promise<Course | null> {
		if (!ID_PATTERN.test(id)) return null;
		const { data, error } = await client.from(TABLE).select('course').eq('id', id).maybeSingle();
		if (error) fail('read the course', error);
		if (!data) return null;

		const result = validateCourse((data as Pick<CourseRow, 'course'>).course);
		if (!result.ok) {
			logger.error({ courseId: id, errors: result.errors }, 'Stored course is not valid');
			throw new InvalidCourseError(result.errors);
		}
		return result.value;
	}

	async function currentVersion(id: string): Promise<string | null> {
		const { data } = await client.from(TABLE).select('updated_at').eq('id', id).maybeSingle();
		return (data as Pick<CourseRow, 'updated_at'> | null)?.updated_at ?? null;
	}

	async function save(course: Course, { expectedUpdatedAt }: SaveOptions = {}): Promise<Course> {
		const result = validateCourse(course);
		if (!result.ok) throw new InvalidCourseError(result.errors);
		const row = toRow(result.value);

		if (expectedUpdatedAt === undefined) {
			const { error } = await client.from(TABLE).upsert(row, { onConflict: 'id' });
			if (error) fail('save the course', error);
			return result.value;
		}

		// Only replaces the row if nobody saved since: the check and the write are one statement.
		const { data, error } = await client
			.from(TABLE)
			.update(row)
			.eq('id', row.id)
			.eq('updated_at', expectedUpdatedAt)
			.select('id');
		if (error) fail('save the course', error);
		if (!data || data.length === 0) throw new CourseConflictError(await currentVersion(row.id));
		return result.value;
	}

	async function remove(id: string): Promise<boolean> {
		if (!ID_PATTERN.test(id)) return false;
		const { data, error } = await client.from(TABLE).delete().eq('id', id).select('id');
		if (error) fail('delete the course', error);
		return (data ?? []).length > 0;
	}

	return { list, get, save, delete: remove };
}
