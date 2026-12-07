<script lang="ts">
	import { ChevronsUpDown, GalleryVerticalEnd, Image, ListChecks, Type } from '@lucide/svelte';
	import type { BlockKind } from '#lib/templates/index.ts';

	let { kind, size = 16, class: className = '' }: { kind: BlockKind; size?: number; class?: string } = $props();

	const ICONS = { text: Type, image: Image, accordion: ChevronsUpDown, flashcards: GalleryVerticalEnd, quiz: ListChecks };
	const Icon = $derived(ICONS[kind]);
</script>

<Icon {size} class={className} />
