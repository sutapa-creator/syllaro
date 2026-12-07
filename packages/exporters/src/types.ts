import type { Course } from '@syllaro/course-schema';

export const EXPORT_FORMATS = ['scorm12', 'web'] as const;
export type ExportFormat = (typeof EXPORT_FORMATS)[number];

export interface ExportAssets {
	/** The built player script (from @syllaro/player/bundle). */
	readonly playerJs: string;
	/** Uploaded images the course uses, by file name. Packaged under assets/. */
	readonly files?: Readonly<Record<string, Uint8Array>>;
}

export interface ExportResult {
	readonly fileName: string;
	readonly mimeType: 'application/zip';
	readonly bytes: Uint8Array<ArrayBuffer>;
}

/** One output format. Adding SCORM 2004, xAPI or cmi5 means adding one of these. */
export interface Exporter {
	readonly format: ExportFormat;
	readonly label: string;
	readonly description: string;
	build(course: Course, assets: ExportAssets): Promise<ExportResult>;
}
