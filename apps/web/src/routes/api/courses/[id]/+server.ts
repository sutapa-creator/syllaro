import type { RequestHandler } from './$types';
import { CourseConflictError, InvalidCourseError } from '#lib/server/courses/repository.ts';
import { apiError, apiOk } from '#lib/server/api-response.ts';
import { validateCourse } from '#lib/server/courses/validate.ts';

/** The Node adapter rejects bodies over BODY_SIZE_LIMIT with a 413 error while the body is read. */
const isPayloadTooLarge = (error: unknown): boolean =>
	typeof error === 'object' && error !== null && 'status' in error && error.status === 413;

/** `If-Match: "<updatedAt>"`: the version the editor last loaded or saved. */
function expectedVersion(request: Request): string | undefined {
	const header = request.headers.get('if-match');
	if (!header) return undefined;
	return header.trim().replace(/^W\//, '').replace(/^"(.*)"$/, '$1');
}

/**
 * `updatedAt` doubles as the version, so every save must move it forward,
 * even two saves within the same millisecond.
 */
function nextVersion(previous: string): string {
	const now = Date.now();
	const last = Date.parse(previous);
	return new Date(Number.isNaN(last) || now > last ? now : last + 1).toISOString();
}

const CONFLICT_MESSAGE =
	'This course was changed in another tab or window. Reload the page to get the latest version (edits made here since then will be lost).';

/** Autosave endpoint: replaces the stored course with the editor's copy. */
export const PUT: RequestHandler = async ({ params, request, locals }) => {
	const { courses } = locals;
	const existing = await courses.get(params.id);
	if (!existing) return apiError(404, 'Course not found');

	let body: unknown;
	try {
		body = await request.json();
	} catch (error) {
		if (isPayloadTooLarge(error)) {
			return apiError(413, 'This course is too large to save. Try smaller images, or link to them instead of uploading.');
		}
		return apiError(400, 'Request body must be JSON');
	}

	const result = validateCourse(body);
	if (!result.ok) return apiError(422, 'Course is not valid', result.errors);
	if (result.value.id !== existing.id) return apiError(400, 'Course id does not match the URL');

	try {
		const saved = await courses.save(
			{ ...result.value, createdAt: existing.createdAt, updatedAt: nextVersion(existing.updatedAt) },
			{ expectedUpdatedAt: expectedVersion(request) }
		);
		return apiOk({ updatedAt: saved.updatedAt });
	} catch (error) {
		if (error instanceof CourseConflictError) return apiError(409, CONFLICT_MESSAGE);
		if (error instanceof InvalidCourseError) return apiError(422, 'Course is not valid', error.details);
		throw error;
	}
};
