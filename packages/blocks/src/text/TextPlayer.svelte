<script lang="ts">
	import type { BlockPlayerProps } from '../types';
	import type { TextData } from './definition';
	import { sanitizeRichText } from './sanitize';

	let { data }: BlockPlayerProps<TextData> = $props();

	// Author HTML is always sanitized before it reaches the page.
	const html = $derived(sanitizeRichText(data.html));
</script>

<div class="syllaro-text">{@html html}</div>

<style>
	.syllaro-text {
		font-size: 1.05rem;
		line-height: 1.7;
		color: var(--syllaro-text);
	}
	.syllaro-text :global(* + *) {
		margin-top: 0.8em;
	}
	.syllaro-text :global(h2) {
		font-size: 1.6rem;
		line-height: 1.25;
		font-weight: 700;
		letter-spacing: -0.01em;
	}
	.syllaro-text :global(h3) {
		font-size: 1.25rem;
		font-weight: 650;
	}
	.syllaro-text :global(ul) {
		list-style: disc;
		padding-left: 1.5rem;
	}
	.syllaro-text :global(ol) {
		list-style: decimal;
		padding-left: 1.5rem;
	}
	.syllaro-text :global(li + li) {
		margin-top: 0.3em;
	}
	.syllaro-text :global(a) {
		color: var(--syllaro-accent);
		text-decoration: underline;
	}
	.syllaro-text :global(strong) {
		font-weight: 700;
	}
</style>
