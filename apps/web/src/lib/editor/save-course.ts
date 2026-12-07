import type { Course } from '@syllaro/course-schema';
import type { ApiResponse } from '../api-types.ts';

/**
 * Sends the course to the autosave endpoint. `version` is the `updatedAt` the server last
 * reported; the server refuses the save (409) if someone else saved since. Resolves to the
 * new version. Throws with a readable message on failure.
 */
export async function saveCourse(course: Course, version: string): Promise<string> {
	let response: Response;
	try {
		response = await fetch(`/api/courses/${encodeURIComponent(course.id)}`, {
			method: 'PUT',
			headers: { 'content-type': 'application/json', 'if-match': `"${version}"` },
			body: JSON.stringify(course)
		});
	} catch {
		throw new Error('Could not reach the server. Check your connection.');
	}

	const body = (await response.json().catch(() => null)) as ApiResponse<{ updatedAt: string }> | null;
	if (!response.ok || !body?.success || !body.data) {
		throw new Error(body?.details?.[0] ?? body?.error ?? `Save failed (${response.status})`);
	}
	return body.data.updatedAt;
}
