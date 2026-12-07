import { error } from '@sveltejs/kit';
import { referencedAssetFiles } from '@syllaro/blocks';
import { PLAYER_JS } from '@syllaro/player/bundle';
import { getExporter, isExportFormat } from '@syllaro/exporters';
import { can, isFeature } from '@syllaro/entitlements';
import type { RequestHandler } from './$types';

/** Builds and downloads a course package, e.g. /api/courses/abc/export/scorm12 */
export const GET: RequestHandler = async ({ params, locals }) => {
	const { courses, assets, account } = locals;
	if (!isExportFormat(params.format)) error(404, 'Unknown export format');

	const feature = `export.${params.format}`;
	if (!isFeature(feature) || !can(account, feature)) {
		error(403, 'Your plan does not include this export format');
	}

	const course = await courses.get(params.id);
	if (!course) error(404, 'Course not found');

	// Uploaded images go into the package's assets/ folder. A missing file is left out rather
	// than failing the export; the player shows the alt text in its place.
	const files: Record<string, Uint8Array> = {};
	for (const fileName of referencedAssetFiles(course)) {
		const bytes = await assets.read(course.id, fileName);
		if (bytes) files[fileName] = bytes;
	}

	const result = await getExporter(params.format).build(course, { playerJs: PLAYER_JS, files });
	return new Response(result.bytes, {
		headers: {
			'content-type': result.mimeType,
			'content-disposition': `attachment; filename="${result.fileName}"`,
			'cache-control': 'no-store'
		}
	});
};
