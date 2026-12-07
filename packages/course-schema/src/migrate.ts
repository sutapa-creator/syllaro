import { CURRENT_SCHEMA_VERSION, courseSchema, type Course } from './schema';
import { err, formatIssues, ok, type Result } from './result';

type RawCourse = Record<string, unknown>;
type Migration = (course: RawCourse) => RawCourse;

/**
 * MIGRATIONS[n] upgrades a course from schema version n to n + 1.
 * Example for a future v2: MIGRATIONS[1] = (c) => ({ ...c, schemaVersion: 2, ... }).
 */
const MIGRATIONS: Readonly<Record<number, Migration>> = {};

function isRecord(value: unknown): value is RawCourse {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function migrateCourse(raw: unknown): Result<RawCourse> {
	if (!isRecord(raw)) return err(['Course must be an object']);

	const version = raw.schemaVersion;
	if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
		return err(['schemaVersion: must be a positive integer']);
	}
	if (version > CURRENT_SCHEMA_VERSION) {
		return err([`schemaVersion: ${version} is newer than this app supports (${CURRENT_SCHEMA_VERSION})`]);
	}

	let current = raw;
	for (let v = version; v < CURRENT_SCHEMA_VERSION; v += 1) {
		const migration = MIGRATIONS[v];
		if (!migration) return err([`schemaVersion: no migration from version ${v}`]);
		current = migration(current);
	}
	return ok(current);
}

/** Migrates (if needed) and validates the course envelope. Block data is validated separately. */
export function parseCourse(raw: unknown): Result<Course> {
	const migrated = migrateCourse(raw);
	if (!migrated.ok) return migrated;

	const parsed = courseSchema.safeParse(migrated.value);
	return parsed.success ? ok(parsed.data) : err(formatIssues(parsed.error));
}
