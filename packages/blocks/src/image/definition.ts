import { z } from 'zod';
import type { BlockDefinition } from '../types';
import { ASSET_FILE_PATTERN, ASSET_PREFIX } from '../assets';

export interface ImageData {
	src: string;
	alt: string;
	caption: string;
}

/**
 * Links must be http(s). Uploads are stored as files and referenced as `asset:<file>`.
 * Courses saved before that embed uploads as raster or SVG data URLs, which still work.
 */
const IMAGE_SRC_PATTERN = /^(https?:\/\/|data:image\/(png|jpeg|gif|webp|svg\+xml)[;,])/i;
const isAssetRef = (src: string) => src.startsWith(ASSET_PREFIX) && ASSET_FILE_PATTERN.test(src.slice(ASSET_PREFIX.length));
/** Largest image file the editor accepts. Kept under Vercel's 4.5 MB request limit so uploads work when hosted there. */
export const MAX_IMAGE_UPLOAD_BYTES = 4_000_000;
/** Largest image embedded in the course itself (only when no upload service is available). */
export const MAX_EMBEDDED_IMAGE_BYTES = 1_000_000;
const MAX_SRC_LENGTH = 1_500_000;

export const imageBlock: BlockDefinition<ImageData> = {
	type: 'image',
	version: 1,
	label: 'Image',
	description: 'A picture with alt text and a caption',
	schema: z.object({
		src: z
			.string()
			.max(MAX_SRC_LENGTH, 'Image is too large')
			.refine((src) => src === '' || isAssetRef(src) || IMAGE_SRC_PATTERN.test(src), 'Use an http(s) link or upload an image'),
		alt: z.string().max(500),
		caption: z.string().max(500)
	}),
	createDefault: () => ({ src: '', alt: '', caption: '' }),
	isScored: false
};
