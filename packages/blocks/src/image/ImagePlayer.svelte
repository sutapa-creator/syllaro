<script lang="ts">
	import type { BlockPlayerProps } from '../types';
	import type { ImageData } from './definition';
	import { resolveImageSrc } from '../assets';
	import { getAssetBase } from '../assets-context';

	let { data }: BlockPlayerProps<ImageData> = $props();

	const assetBase = getAssetBase();
	const src = $derived(resolveImageSrc(data.src, assetBase));
</script>

{#if data.src}
	<figure class="syllaro-image">
		<img {src} alt={data.alt} loading="lazy" />
		{#if data.caption}<figcaption>{data.caption}</figcaption>{/if}
	</figure>
{/if}

<style>
	.syllaro-image {
		margin: 0;
	}
	img {
		display: block;
		width: 100%;
		height: auto;
		border-radius: var(--syllaro-radius);
	}
	figcaption {
		margin-top: 0.6rem;
		font-size: 0.9rem;
		color: var(--syllaro-muted);
		text-align: center;
	}
</style>
