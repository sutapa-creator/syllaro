<script lang="ts">
	import { Upload } from '@lucide/svelte';
	import type { BlockEditorProps } from '../types';
	import { MAX_EMBEDDED_IMAGE_BYTES, MAX_IMAGE_UPLOAD_BYTES, type ImageData } from './definition';
	import { assetFileName, resolveImageSrc } from '../assets';
	import { getAssetBase, getImageUploader } from '../assets-context';
	import { INPUT_CLASS, LABEL_CLASS } from '../editor/styles';

	let { data, onChange }: BlockEditorProps<ImageData> = $props();

	const assetBase = getAssetBase();
	const upload = getImageUploader();
	const maxBytes = upload ? MAX_IMAGE_UPLOAD_BYTES : MAX_EMBEDDED_IMAGE_BYTES;

	let uploadError: string | null = $state(null);
	let isUploading = $state(false);
	/** An uploaded image: stored as a file (asset:…) or, in older courses, inside the course (data:…). */
	const isEmbedded = $derived(data.src.startsWith('data:') || assetFileName(data.src) !== null);
	const previewSrc = $derived(resolveImageSrc(data.src, assetBase));

	function readAsDataUrl(file: File): Promise<string> {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => resolve(String(reader.result));
			reader.onerror = () => reject(reader.error ?? new Error('Could not read the file'));
			reader.readAsDataURL(file);
		});
	}

	/** An empty link field means "no link typed", not "remove the uploaded image". */
	function changeLink(link: string) {
		onChange(link === '' && isEmbedded ? data : { ...data, src: link });
	}

	async function handleFile(event: Event & { currentTarget: HTMLInputElement }) {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = '';
		if (!file) return;

		if (!file.type.startsWith('image/')) {
			uploadError = 'Choose an image file.';
			return;
		}
		if (file.size > maxBytes) {
			uploadError = `Images must be under ${Math.round(maxBytes / 1_000_000)} MB.`;
			return;
		}
		isUploading = true;
		try {
			const src = upload ? await upload(file) : await readAsDataUrl(file);
			uploadError = null;
			onChange({ ...data, src });
		} catch (error) {
			uploadError = error instanceof Error ? error.message : 'Could not read the file.';
		} finally {
			isUploading = false;
		}
	}
</script>

<div class="grid gap-4 sm:grid-cols-[10rem_1fr]">
	<div class="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md border border-stone-200 bg-stone-100">
		{#if data.src}
			<img src={previewSrc} alt="" class="size-full object-cover" />
		{:else}
			<span class="px-2 text-center text-xs text-stone-500">No image yet</span>
		{/if}
	</div>
	<div class="space-y-3">
		<div class="flex items-end gap-2">
			<label class="{LABEL_CLASS} flex-1">
				Image link
				<input
					class={INPUT_CLASS}
					type="url"
					placeholder="https://…"
					value={isEmbedded ? '' : data.src}
					oninput={(e) => changeLink(e.currentTarget.value.trim())}
				/>
			</label>
			<label
				class="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-700 hover:bg-stone-50 focus-within:ring-2 focus-within:ring-teal-600/20"
			>
				<Upload size={14} /> {isUploading ? 'Uploading…' : 'Upload'}
				<input class="sr-only" type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml" disabled={isUploading} onchange={handleFile} />
			</label>
		</div>
		{#if isEmbedded}<p class="text-xs text-stone-500">Using an uploaded image.</p>{/if}
		{#if uploadError}<p class="text-xs text-red-700" role="alert">{uploadError}</p>{/if}
		<label class={LABEL_CLASS}>
			Alt text <span class="font-normal text-stone-400">(describes the image for screen readers)</span>
			<input class={INPUT_CLASS} value={data.alt} oninput={(e) => onChange({ ...data, alt: e.currentTarget.value })} />
		</label>
		<label class={LABEL_CLASS}>
			Caption
			<input class={INPUT_CLASS} value={data.caption} oninput={(e) => onChange({ ...data, caption: e.currentTarget.value })} />
		</label>
	</div>
</div>
