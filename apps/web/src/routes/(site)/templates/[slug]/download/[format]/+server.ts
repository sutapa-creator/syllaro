import { error } from '@sveltejs/kit';
import { PLAYER_JS } from '@syllaro/player/bundle';
import { getExporter, isExportFormat } from '@syllaro/exporters';
import { getTemplate } from '#lib/templates/index.ts';
import type { RequestHandler } from './$types';

/**
 * Downloads a template as a finished package, e.g. /templates/spot-the-phish/download/scorm12,
 * so visitors can try a real export in their own LMS before signing up. Templates embed their
 * images, so there are no asset files to collect.
 */
export const GET: RequestHandler = async ({ params }) => {
	const template = getTemplate(params.slug);
	if (!template) error(404, 'Template not found');
	if (!isExportFormat(params.format)) error(404, 'Unknown export format');

	const result = await getExporter(params.format).build(template.build(), { playerJs: PLAYER_JS, files: {} });
	return new Response(result.bytes, {
		headers: {
			'content-type': result.mimeType,
			'content-disposition': `attachment; filename="${result.fileName}"`,
			'cache-control': 'public, max-age=3600'
		}
	});
};
