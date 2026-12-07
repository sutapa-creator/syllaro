import { playerFiles, slugify, zipFiles } from './package-files';
import type { Exporter } from './types';

export const webExporter: Exporter = {
	format: 'web',
	label: 'Website',
	description: 'A zip you can host on any web server. No tracking.',
	async build(course, assets) {
		const bytes = await zipFiles(playerFiles(course, assets, 'none'));
		return { fileName: `${slugify(course.title)}-web.zip`, mimeType: 'application/zip', bytes };
	}
};
