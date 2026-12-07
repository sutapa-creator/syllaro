import { scorm12Exporter } from './scorm12';
import { webExporter } from './web';
import { EXPORT_FORMATS, type ExportFormat, type Exporter } from './types';

export const EXPORTERS: readonly Exporter[] = [scorm12Exporter, webExporter];

export function isExportFormat(value: string): value is ExportFormat {
	return (EXPORT_FORMATS as readonly string[]).includes(value);
}

export function getExporter(format: ExportFormat): Exporter {
	const exporter = EXPORTERS.find((candidate) => candidate.format === format);
	if (!exporter) throw new Error(`No exporter registered for "${format}"`);
	return exporter;
}

export * from './types';
export { buildScorm12Manifest, scorm12Exporter } from './scorm12';
export { webExporter } from './web';
export { escapeHtml, renderCourseScript, renderIndexHtml, slugify } from './package-files';
