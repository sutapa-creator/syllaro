import { error } from '@sveltejs/kit';
import { ASSET_TYPES } from '@syllaro/blocks';
import type { RequestHandler } from './$types';

/** Serves an uploaded image. File names are random and never reused, so they can be cached for good. */
export const GET: RequestHandler = async ({ params, locals }) => {
	const bytes = await locals.assets.read(params.id, params.file);
	if (!bytes) error(404, 'Image not found');

	const extension = params.file.split('.').at(-1) ?? '';
	return new Response(bytes as Uint8Array<ArrayBuffer>, {
		headers: {
			'content-type': ASSET_TYPES[extension] ?? 'application/octet-stream',
			'cache-control': 'private, max-age=31536000, immutable',
			'x-content-type-options': 'nosniff',
			// An SVG opened directly must not run scripts with this site's permissions.
			'content-security-policy': "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox"
		}
	});
};
