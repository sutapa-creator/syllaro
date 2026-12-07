/**
 * Uploaded images are stored as files, not inside the course. Block data refers to them as
 * `asset:<file name>`; where the files live depends on where the course is shown:
 * the editor and preview load them from the app's API, an exported package from `assets/`.
 */
export const ASSET_PREFIX = 'asset:';
export const ASSET_FILE_PATTERN = /^[A-Za-z0-9_-]{8,32}\.(png|jpg|gif|webp|svg)$/;

export const ASSET_TYPES: Readonly<Record<string, string>> = {
	png: 'image/png',
	jpg: 'image/jpeg',
	gif: 'image/gif',
	webp: 'image/webp',
	svg: 'image/svg+xml'
};

/** The asset file name an `asset:` reference points to, or null for anything else. */
export function assetFileName(src: string): string | null {
	if (!src.startsWith(ASSET_PREFIX)) return null;
	const file = src.slice(ASSET_PREFIX.length);
	return ASSET_FILE_PATTERN.test(file) ? file : null;
}

export const assetRef = (fileName: string): string => `${ASSET_PREFIX}${fileName}`;

/** Turns stored block `src` into something an <img> can load. Links and data URLs pass through. */
export function resolveImageSrc(src: string, assetBase: string): string {
	const file = assetFileName(src);
	return file === null ? src : `${assetBase}${encodeURIComponent(file)}`;
}

/** Every asset file a course's image blocks use. */
export function referencedAssetFiles(course: { lessons: readonly { blocks: readonly { type: string; data: unknown }[] }[] }): string[] {
	const files = new Set<string>();
	for (const lesson of course.lessons) {
		for (const block of lesson.blocks) {
			const src = (block.data as { src?: unknown } | null)?.src;
			if (block.type === 'image' && typeof src === 'string') {
				const file = assetFileName(src);
				if (file) files.add(file);
			}
		}
	}
	return [...files];
}
