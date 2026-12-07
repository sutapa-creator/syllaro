import { getContext, setContext } from 'svelte';

/** Svelte context for where asset files load from, and how the editor uploads new ones. */
const BASE_KEY = Symbol('syllaro.assetBase');
const UPLOAD_KEY = Symbol('syllaro.uploadImage');

/** Uploads an image and resolves to its `asset:` reference. */
export type ImageUploader = (file: File) => Promise<string>;

/** Call during component setup, above any block that shows images. */
export const setAssetBase = (base: string): void => void setContext(BASE_KEY, base);
export const getAssetBase = (): string => getContext<string | undefined>(BASE_KEY) ?? 'assets/';

/** Set by the editor; without it, the image editor embeds uploads in the course as before. */
export const setImageUploader = (upload: ImageUploader): void => void setContext(UPLOAD_KEY, upload);
export const getImageUploader = (): ImageUploader | undefined => getContext<ImageUploader | undefined>(UPLOAD_KEY);
