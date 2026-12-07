import { parseCourse, type Course, type Result } from '@syllaro/course-schema';
import { parseCourseBlocks } from '@syllaro/blocks';

/**
 * Full validation: the course envelope, then every block's data against its plugin schema.
 * The result contains only fields the schemas know about.
 */
export function validateCourse(raw: unknown): Result<Course> {
	const parsed = parseCourse(raw);
	return parsed.ok ? parseCourseBlocks(parsed.value) : parsed;
}
