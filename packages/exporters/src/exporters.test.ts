import { describe, expect, test } from 'vitest';
import JSZip from 'jszip';
import { createCourse } from '@syllaro/course-schema';
import {
	buildScorm12Manifest,
	EXPORT_FORMATS,
	EXPORTERS,
	getExporter,
	isExportFormat,
	renderCourseScript,
	renderIndexHtml,
	slugify
} from './index';

const assets = { playerJs: '/* player */' };

async function unzip(bytes: Uint8Array): Promise<Record<string, string>> {
	const zip = await JSZip.loadAsync(bytes);
	const names = Object.keys(zip.files);
	const contents = await Promise.all(names.map((name) => zip.file(name)!.async('string')));
	return Object.fromEntries(names.map((name, i) => [name, contents[i]!]));
}

describe('registry', () => {
	test('has exactly one exporter per format', () => {
		expect(EXPORTERS.map((e) => e.format).sort()).toEqual([...EXPORT_FORMATS].sort());
		expect(getExporter('web').label).toBe('Website');
	});

	test('isExportFormat only accepts known formats', () => {
		expect(isExportFormat('scorm12')).toBe(true);
		expect(isExportFormat('pdf')).toBe(false);
	});
});

describe('SCORM 1.2 export', () => {
	test('builds a zip with a manifest that launches index.html', async () => {
		const course = createCourse({ title: 'Fire Safety 101' });

		const result = await getExporter('scorm12').build(course, assets);
		const files = await unzip(result.bytes);

		expect(result.fileName).toBe('fire-safety-101-scorm12.zip');
		expect(Object.keys(files).sort()).toEqual(['course.js', 'imsmanifest.xml', 'index.html', 'player.js']);
		expect(files['imsmanifest.xml']).toContain('adlcp:scormtype="sco"');
		expect(files['imsmanifest.xml']).toContain('href="index.html"');
		expect(files['imsmanifest.xml']).toContain('<schemaversion>1.2</schemaversion>');
		expect(files['course.js']).toContain('"tracking":"scorm12"');
		expect(files['player.js']).toBe(assets.playerJs);
	});

	test('escapes special characters in the course title', () => {
		const course = createCourse({ title: 'Q&A <basics> "intro"' });

		const manifest = buildScorm12Manifest(course);

		expect(manifest).toContain('Q&amp;A &lt;basics&gt;');
		expect(manifest).not.toContain('<basics>');
	});
});

describe('web export', () => {
	test('builds a zip without a manifest and with tracking off', async () => {
		const course = createCourse({ title: 'Onboarding' });

		const result = await getExporter('web').build(course, assets);
		const files = await unzip(result.bytes);

		expect(result.fileName).toBe('onboarding-web.zip');
		expect(Object.keys(files).sort()).toEqual(['course.js', 'index.html', 'player.js']);
		expect(files['course.js']).toContain('"tracking":"none"');
	});
});

describe('package files', () => {
	test('index.html escapes the title', () => {
		expect(renderIndexHtml('<script>x</script>')).toContain('<title>&lt;script&gt;x&lt;/script&gt;</title>');
	});

	test('course.js cannot be broken out of with a closing script tag', () => {
		const course = createCourse({ title: '</script><script>alert(1)</script>' });

		const script = renderCourseScript(course, 'none');

		expect(script).not.toContain('</script>');
		expect(script.startsWith('window.SYLLARO_PACKAGE = ')).toBe(true);
	});

	test('slugify makes safe file names', () => {
		expect(slugify('  Hello, World!  ')).toBe('hello-world');
		expect(slugify('***')).toBe('course');
		expect(slugify('a'.repeat(100))).toHaveLength(60);
	});
});

describe('uploaded images', () => {
	test('are packaged under assets/ and listed in the SCORM manifest', async () => {
		const course = createCourse({ title: 'With images' });
		const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);

		const result = await getExporter('scorm12').build(course, { ...assets, files: { 'abcdefgh1234.png': png } });
		const zip = await JSZip.loadAsync(result.bytes);

		expect(await zip.file('assets/abcdefgh1234.png')!.async('uint8array')).toEqual(png);
		expect(await zip.file('imsmanifest.xml')!.async('string')).toContain('href="assets/abcdefgh1234.png"');
	});

	test('are packaged in website exports too', async () => {
		const course = createCourse({ title: 'With images' });

		const result = await getExporter('web').build(course, { ...assets, files: { 'abcdefgh1234.svg': new Uint8Array([0x3c]) } });
		const zip = await JSZip.loadAsync(result.bytes);

		expect(zip.file('assets/abcdefgh1234.svg')).not.toBeNull();
	});
});
