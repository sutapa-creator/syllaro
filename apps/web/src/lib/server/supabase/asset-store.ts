import type { SupabaseClient } from '@supabase/supabase-js';
import { ASSET_TYPES } from '@syllaro/blocks';
import { ID_PATTERN } from '@syllaro/course-schema';
import { AssetError, isAssetPath, newAssetFileName, type AssetStore } from '../courses/asset-store.ts';
import { ASSET_BUCKET } from './config.ts';

/**
 * Uploaded images in a private Supabase Storage bucket, at `<user id>/<course id>/<file>`.
 * Storage policies only let users reach paths that start with their own id.
 */
export function createSupabaseAssetStore(client: SupabaseClient, userId: string): AssetStore {
	const bucket = () => client.storage.from(ASSET_BUCKET);
	const folder = (courseId: string) => `${userId}/${courseId}`;

	async function save(courseId: string, bytes: Uint8Array, mimeType: string): Promise<string> {
		const fileName = newAssetFileName(courseId, bytes, mimeType);
		const extension = fileName.split('.').at(-1) ?? '';
		const { error } = await bucket().upload(`${folder(courseId)}/${fileName}`, bytes, {
			contentType: ASSET_TYPES[extension],
			cacheControl: '31536000',
			upsert: false
		});
		if (error) throw new AssetError(502, `Could not store the image: ${error.message}`);
		return fileName;
	}

	async function read(courseId: string, fileName: string): Promise<Uint8Array | null> {
		if (!isAssetPath(courseId, fileName)) return null;
		const { data, error } = await bucket().download(`${folder(courseId)}/${fileName}`);
		if (error || !data) return null;
		return new Uint8Array(await data.arrayBuffer());
	}

	async function removeAll(courseId: string): Promise<void> {
		if (!ID_PATTERN.test(courseId)) return;
		// Storage lists at most `limit` files per call, so keep going until the folder is empty.
		for (;;) {
			const { data, error } = await bucket().list(folder(courseId), { limit: 100 });
			if (error) throw new Error(`Could not list images to delete: ${error.message}`);
			if (!data || data.length === 0) return;
			const { error: removeError } = await bucket().remove(data.map((file) => `${folder(courseId)}/${file.name}`));
			if (removeError) throw new Error(`Could not delete images: ${removeError.message}`);
			if (data.length < 100) return;
		}
	}

	return { save, read, removeAll };
}
