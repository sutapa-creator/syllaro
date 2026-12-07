import JSZip from 'jszip';
import type { Course } from '@syllaro/course-schema';
import type { ExportAssets } from './types';

const MAX_SLUG_LENGTH = 60;

export function escapeHtml(text: string): string {
	return text
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}

export function slugify(title: string): string {
	const slug = title
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, MAX_SLUG_LENGTH)
		.replace(/-+$/g, '');
	return slug || 'course';
}

export function renderIndexHtml(title: string): string {
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>html,body{margin:0;min-height:100%;background:#fafaf9}</style>
</head>
<body>
<div id="syllaro-root"></div>
<script src="course.js"></script>
<script src="player.js"></script>
</body>
</html>
`;
}

/** course.js sets window.SYLLARO_PACKAGE, which the player reads on startup. */
export function renderCourseScript(course: Course, tracking: 'none' | 'scorm12'): string {
	const json = JSON.stringify({ tracking, course })
		.replaceAll('<', '\\u003c')
		.replaceAll(' ', '\\u2028')
		.replaceAll(' ', '\\u2029');
	return `window.SYLLARO_PACKAGE = ${json};\n`;
}

export type PackageFiles = Record<string, string | Uint8Array>;

/** The files every package contains, whatever the format: the player, the course, and its images. */
export function playerFiles(course: Course, assets: ExportAssets, tracking: 'none' | 'scorm12'): PackageFiles {
	const files: PackageFiles = {
		'index.html': renderIndexHtml(course.title),
		'course.js': renderCourseScript(course, tracking),
		'player.js': assets.playerJs
	};
	for (const [name, bytes] of Object.entries(assets.files ?? {})) {
		files[`assets/${name}`] = bytes;
	}
	return files;
}

export async function zipFiles(files: Readonly<PackageFiles>): Promise<Uint8Array<ArrayBuffer>> {
	const zip = new JSZip();
	for (const [name, content] of Object.entries(files)) {
		zip.file(name, content);
	}
	const bytes = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', compressionOptions: { level: 9 } });
	// JSZip always allocates a fresh ArrayBuffer, so this narrowing is accurate (and lets Response accept it).
	return bytes as Uint8Array<ArrayBuffer>;
}
