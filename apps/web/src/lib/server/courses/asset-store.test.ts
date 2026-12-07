import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { AssetError, createFileAssetStore } from './asset-store.ts';

const COURSE = 'course123456';
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
let directory: string;

beforeEach(async () => {
	directory = await mkdtemp(join(tmpdir(), 'syllaro-assets-'));
});

afterEach(async () => {
	await rm(directory, { recursive: true, force: true });
});

describe('file asset store', () => {
	test('stores an image under a new name and reads it back', async () => {
		const store = createFileAssetStore(directory);

		const name = await store.save(COURSE, PNG, 'image/png');

		expect(name).toMatch(/^[A-Za-z0-9_-]+\.png$/);
		expect(await store.read(COURSE, name)).toEqual(PNG);
		expect(await store.read(COURSE, 'missing12345.png')).toBeNull();
	});

	test('refuses files that are not the image type they claim', async () => {
		const store = createFileAssetStore(directory);
		const html = new TextEncoder().encode('<html><script>alert(1)</script>');

		await expect(store.save(COURSE, html, 'image/png')).rejects.toMatchObject({ status: 415 });
		await expect(store.save(COURSE, PNG, 'text/html')).rejects.toBeInstanceOf(AssetError);
		await expect(store.save(COURSE, new Uint8Array(), 'image/png')).rejects.toMatchObject({ status: 400 });
	});

	test('never reads outside its directory', async () => {
		const store = createFileAssetStore(directory);

		expect(await store.read('../..', 'passwd')).toBeNull();
		expect(await store.read(COURSE, '../../etc/passwd')).toBeNull();
		await expect(store.save('../escape', PNG, 'image/png')).rejects.toMatchObject({ status: 404 });
	});

	test('removes every asset of a course', async () => {
		const store = createFileAssetStore(directory);
		const name = await store.save(COURSE, PNG, 'image/png');

		await store.removeAll(COURSE);

		expect(await store.read(COURSE, name)).toBeNull();
		expect(await readdir(directory)).toEqual([]);
	});
});
