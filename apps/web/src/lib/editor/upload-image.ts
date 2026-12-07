import { assetRef } from '@syllaro/blocks';
import type { ApiResponse } from '../api-types.ts';

/** Uploads an image file to the course's asset store and resolves to its `asset:` reference. */
export async function uploadImage(courseId: string, file: File): Promise<string> {
	let response: Response;
	try {
		response = await fetch(`/api/courses/${encodeURIComponent(courseId)}/assets`, {
			method: 'POST',
			headers: { 'content-type': file.type },
			body: file
		});
	} catch {
		throw new Error('Could not reach the server. Check your connection.');
	}

	const body = (await response.json().catch(() => null)) as ApiResponse<{ fileName: string }> | null;
	if (!response.ok || !body?.success || !body.data) {
		throw new Error(body?.error ?? `Upload failed (${response.status})`);
	}
	return assetRef(body.data.fileName);
}
