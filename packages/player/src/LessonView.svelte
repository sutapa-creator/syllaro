<script lang="ts">
	import type { Lesson } from '@syllaro/course-schema';
	import type { BlockInteraction } from '@syllaro/blocks/player';
	import BlockView from './BlockView.svelte';

	interface Props {
		lesson: Lesson;
		index: number;
		total: number;
		resultFor: (blockId: string) => boolean | null;
		attemptsFor: (blockId: string) => number;
		onInteraction: (blockId: string, interaction: BlockInteraction) => void;
	}

	let { lesson, index, total, resultFor, attemptsFor, onInteraction }: Props = $props();

	let heading: HTMLHeadingElement | undefined = $state();
	let shownLessonId: string | null = null;

	// Move focus to the new lesson's heading so keyboard and screen-reader users land at the top.
	$effect(() => {
		const id = lesson.id;
		if (shownLessonId !== null && shownLessonId !== id) heading?.focus();
		shownLessonId = id;
	});
</script>

<article class="lesson">
	<p class="eyebrow">Lesson {index + 1} of {total}</p>
	<h2 bind:this={heading} tabindex="-1">{lesson.title || 'Untitled lesson'}</h2>
	{#each lesson.blocks as block (block.id)}
		<section class="block">
			<BlockView
				{block}
				priorResult={resultFor(block.id)}
				attemptsUsed={attemptsFor(block.id)}
				onInteraction={(interaction) => onInteraction(block.id, interaction)}
			/>
		</section>
	{:else}
		<p class="empty">This lesson doesn’t have any content yet.</p>
	{/each}
</article>

<style>
	.eyebrow {
		margin: 0 0 0.5rem;
		font-size: 0.8rem;
		font-weight: 650;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--syllaro-accent);
	}
	h2 {
		margin: 0 0 2.25rem;
		font-size: clamp(1.8rem, 4vw, 2.6rem);
		line-height: 1.15;
		letter-spacing: -0.02em;
		font-weight: 750;
	}
	h2:focus {
		outline: none;
	}
	.block + .block {
		margin-top: 2.25rem;
	}
	.empty {
		color: var(--syllaro-muted);
	}
</style>
