import { randomUUID } from 'node:crypto';
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ID_PATTERN, type Course } from '@syllaro/course-schema';
import type { AppLogger } from '../logger.ts';
import {
	CourseConflictError,
	InvalidCourseError,
	toSummary,
	type CourseRepository,
	type CourseSummary,
	type SaveOptions
} from './repository.ts';
import { validateCourse } from './validate.ts';

const FILE_SUFFIX = '.json';

function isNotFound(error: unknown): boolean {
	return error instanceof Error && 'code' in error && error.code === 'ENOENT';
}

/** Stores each course as <id>.json in one directory. Fine for local use and early testing. */
export function createFileCourseRepository(directory: string, logger: AppLogger): CourseRepository {
	// Ids are checked against ID_PATTERN before they ever become a path, so "../" can't escape the directory.
	const pathFor = (id: string) => join(directory, `${id}${FILE_SUFFIX}`);

	async function read(id: string): Promise<Course> {
		const raw: unknown = JSON.parse(await readFile(pathFor(id), 'utf8'));
		const result = validateCourse(raw);
		if (!result.ok) throw new InvalidCourseError(result.errors);
		return result.value;
	}

	async function get(id: string): Promise<Course | null> {
		if (!ID_PATTERN.test(id)) return null;
		try {
			return await read(id);
		} catch (error) {
			if (isNotFound(error)) return null;
			logger.error({ err: error, courseId: id }, 'Could not read course');
			throw error;
		}
	}

	/**
	 * The dashboard only needs summaries. Each is kept with the file's size and modified
	 * time, so a course is only read and validated again after it changes on disk.
	 */
	const summaries = new Map<string, { readonly mtimeMs: number; readonly size: number; readonly summary: CourseSummary }>();

	async function summaryFor(id: string): Promise<CourseSummary> {
		const info = await stat(pathFor(id));
		const cached = summaries.get(id);
		if (cached && cached.mtimeMs === info.mtimeMs && cached.size === info.size) return cached.summary;

		const summary = toSummary(await read(id));
		summaries.set(id, { mtimeMs: info.mtimeMs, size: info.size, summary });
		return summary;
	}

	async function list(): Promise<CourseSummary[]> {
		await mkdir(directory, { recursive: true });
		const ids = (await readdir(directory))
			.filter((name) => name.endsWith(FILE_SUFFIX))
			.map((name) => name.slice(0, -FILE_SUFFIX.length))
			.filter((id) => ID_PATTERN.test(id));

		for (const id of summaries.keys()) {
			if (!ids.includes(id)) summaries.delete(id);
		}

		const results = await Promise.allSettled(ids.map(summaryFor));
		const listed = results.flatMap((result, index) => {
			if (result.status === 'fulfilled') return [result.value];
			logger.warn({ err: result.reason, courseId: ids[index] }, 'Skipping unreadable course file');
			return [];
		});
		return listed.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
	}

	// Saves to the same course run one at a time, so a version check can't race another save.
	const queues = new Map<string, Promise<unknown>>();
	function serialize<T>(id: string, task: () => Promise<T>): Promise<T> {
		const previous = queues.get(id) ?? Promise.resolve();
		const next = previous.then(task, task);
		const settled = next.then(
			() => {},
			() => {}
		);
		queues.set(id, settled);
		void settled.then(() => {
			if (queues.get(id) === settled) queues.delete(id);
		});
		return next;
	}

	async function currentUpdatedAt(id: string): Promise<string | null> {
		try {
			const raw: unknown = JSON.parse(await readFile(pathFor(id), 'utf8'));
			return typeof raw === 'object' && raw !== null && 'updatedAt' in raw && typeof raw.updatedAt === 'string'
				? raw.updatedAt
				: null;
		} catch (error) {
			if (isNotFound(error)) return null;
			throw error;
		}
	}

	function save(course: Course, options: SaveOptions = {}): Promise<Course> {
		const result = validateCourse(course);
		if (!result.ok) return Promise.reject(new InvalidCourseError(result.errors));
		return serialize(course.id, () => write(result.value, options));
	}

	async function write(course: Course, { expectedUpdatedAt }: SaveOptions): Promise<Course> {
		if (expectedUpdatedAt !== undefined) {
			const current = await currentUpdatedAt(course.id);
			if (current !== expectedUpdatedAt) throw new CourseConflictError(current);
		}

		await mkdir(directory, { recursive: true });
		// Write to a temp file, then rename, so a crash never leaves a half-written course.
		const tempPath = join(directory, `.${course.id}.${randomUUID()}.tmp`);
		await writeFile(tempPath, JSON.stringify(course, null, '\t'), 'utf8');
		await rename(tempPath, pathFor(course.id));
		summaries.delete(course.id);
		return course;
	}

	async function remove(id: string): Promise<boolean> {
		if (!ID_PATTERN.test(id)) return false;
		try {
			await rm(pathFor(id));
			summaries.delete(id);
			return true;
		} catch (error) {
			if (isNotFound(error)) return false;
			throw error;
		}
	}

	return { list, get, save, delete: remove };
}
