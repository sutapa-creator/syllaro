import type { RequestHandler } from './$types';
import { AssetError } from '#lib/server/courses/asset-store.ts';
import { apiError, apiOk } from '#lib/server/api-response.ts';

/** Image upload: the request body is the image file, its Content-Type the image type. */
export const POST: RequestHandler = async ({ params, request, locals }) => {
	const { courses, assets } = locals;
	if (!(await courses.get(params.id))) return apiError(404, 'Course not found');

	let bytes: Uint8Array;
	try {
		bytes = new Uint8Array(await request.arrayBuffer());
	} catch {
		return apiError(413, 'That image is too large to upload.');
	}

	try {
		const fileName = await assets.save(params.id, bytes, request.headers.get('content-type') ?? '');
		return apiOk({ fileName }, 201);
	} catch (error) {
		if (error instanceof AssetError) return apiError(error.status, error.message);
		throw error;
	}
};
