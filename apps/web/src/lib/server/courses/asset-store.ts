import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ASSET_FILE_PATTERN, MAX_IMAGE_UPLOAD_BYTES } from '@syllaro/blocks';
import { createId, ID_PATTERN } from '@syllaro/course-schema';

/** Uploaded images, stored as files so they are not re-sent with every autosave. */
export interface AssetStore {
	/** Stores an image for a course and returns its file name. Throws AssetError if it isn't an accepted image. */
	save(courseId: string, bytes: Uint8Array, mimeType: string): Promise<string>;
	/** The file's bytes, or null if there is no such file. */
	read(courseId: string, fileName: string): Promise<Uint8Array | null>;
	/** Removes every asset of a course (when the course is deleted). */
	removeAll(courseId: string): Promise<void>;
}

export class AssetError extends Error {
	readonly status: number;

	constructor(status: number, message: string) {
		super(message);
		this.name = 'AssetError';
		this.status = status;
	}
}

const EXTENSIONS: Readonly<Record<string, string>> = {
	'image/png': 'png',
	'image/jpeg': 'jpg',
	'image/gif': 'gif',
	'image/webp': 'webp',
	'image/svg+xml': 'svg'
};

const startsWith = (bytes: Uint8Array, signature: readonly number[], offset = 0) =>
	signature.every((byte, index) => bytes[offset + index] === byte);

/** Checks the file really is the kind of image its type claims, so the type can be trusted when serving it. */
function looksLike(extension: string, bytes: Uint8Array): boolean {
	switch (extension) {
		case 'png':
			return startsWith(bytes, [0x89, 0x50, 0x4e, 0x47]);
		case 'jpg':
			return startsWith(bytes, [0xff, 0xd8, 0xff]);
		case 'gif':
			return startsWith(bytes, [0x47, 0x49, 0x46, 0x38]);
		case 'webp':
			return startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8);
		case 'svg': {
			const head = new TextDecoder().decode(bytes.subarray(0, 1024)).trimStart().toLowerCase();
			return head.startsWith('<svg') || head.startsWith('<?xml') || head.startsWith('<!--');
		}
		default:
			return false;
	}
}

/**
 * Checks an upload before any store keeps it, and picks its new file name.
 * Throws AssetError with the HTTP status to answer with.
 */
export function newAssetFileName(courseId: string, bytes: Uint8Array, mimeType: string): string {
	if (!ID_PATTERN.test(courseId)) throw new AssetError(404, 'Course not found');
	const extension = EXTENSIONS[mimeType.split(';')[0]!.trim().toLowerCase()];
	if (!extension) throw new AssetError(415, 'Upload a PNG, JPEG, GIF, WebP or SVG image.');
	if (bytes.byteLength === 0) throw new AssetError(400, 'The file is empty.');
	if (bytes.byteLength > MAX_IMAGE_UPLOAD_BYTES) {
		throw new AssetError(413, `Images must be under ${Math.round(MAX_IMAGE_UPLOAD_BYTES / 1_000_000)} MB.`);
	}
	if (!looksLike(extension, bytes)) throw new AssetError(415, 'That file isn’t a valid image.');
	return `${createId()}.${extension}`;
}

/** True when both parts are safe to use in a storage path. */
export const isAssetPath = (courseId: string, fileName: string): boolean =>
	ID_PATTERN.test(courseId) && ASSET_FILE_PATTERN.test(fileName);

export function createFileAssetStore(directory: string): AssetStore {
	const courseDirectory = (courseId: string) => join(directory, courseId);

	async function save(courseId: string, bytes: Uint8Array, mimeType: string): Promise<string> {
		const fileName = newAssetFileName(courseId, bytes, mimeType);
		await mkdir(courseDirectory(courseId), { recursive: true });
		const tempPath = join(courseDirectory(courseId), `.${randomUUID()}.tmp`);
		await writeFile(tempPath, bytes);
		await rename(tempPath, join(courseDirectory(courseId), fileName));
		return fileName;
	}

	async function read(courseId: string, fileName: string): Promise<Uint8Array | null> {
		// Both parts are checked before they become a path, so nothing outside the directory is reachable.
		if (!isAssetPath(courseId, fileName)) return null;
		try {
			return new Uint8Array(await readFile(join(courseDirectory(courseId), fileName)));
		} catch (error) {
			if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return null;
			throw error;
		}
	}

	async function removeAll(courseId: string): Promise<void> {
		if (!ID_PATTERN.test(courseId)) return;
		await rm(courseDirectory(courseId), { recursive: true, force: true });
	}

	return { save, read, removeAll };
}
