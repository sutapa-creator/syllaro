<script lang="ts">
	import type { BlockPlayerProps } from '../types';
	import type { FlashcardsData } from './definition';

	let { data }: BlockPlayerProps<FlashcardsData> = $props();

	let flipped: ReadonlySet<string> = $state.raw(new Set());

	function toggle(id: string) {
		const next = new Set(flipped);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		flipped = next;
	}
</script>

<div class="syllaro-flashcards">
	{#each data.cards as card (card.id)}
		{@const isFlipped = flipped.has(card.id)}
		<button
			type="button"
			class="card"
			class:flipped={isFlipped}
			aria-pressed={isFlipped}
			aria-label={isFlipped ? `Back: ${card.back}` : `Front: ${card.front}. Select to flip.`}
			onclick={() => toggle(card.id)}
		>
			<span class="inner">
				<span class="face front" aria-hidden="true">{card.front}</span>
				<span class="face back" aria-hidden="true">{card.back}</span>
			</span>
		</button>
	{/each}
</div>
<p class="hint">Select a card to flip it.</p>

<style>
	.syllaro-flashcards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
		gap: 1rem;
	}
	.card {
		all: unset;
		box-sizing: border-box;
		display: block;
		height: 11rem;
		perspective: 900px;
		cursor: pointer;
		border-radius: var(--syllaro-radius);
	}
	.card:focus-visible {
		outline: 2px solid var(--syllaro-accent);
		outline-offset: 3px;
	}
	.inner {
		position: relative;
		display: block;
		height: 100%;
		transform-style: preserve-3d;
		transition: transform 450ms cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	.flipped .inner {
		transform: rotateY(180deg);
	}
	.face {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.25rem;
		text-align: center;
		line-height: 1.45;
		border-radius: var(--syllaro-radius);
		backface-visibility: hidden;
		white-space: pre-line;
	}
	.front {
		background: var(--syllaro-surface);
		border: 1px solid var(--syllaro-border);
		font-weight: 650;
		font-size: 1.1rem;
		color: var(--syllaro-text);
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.05);
	}
	.back {
		background: var(--syllaro-accent);
		color: white;
		transform: rotateY(180deg);
	}
	.hint {
		margin: 0.75rem 0 0;
		font-size: 0.85rem;
		color: var(--syllaro-muted);
	}
	@media (prefers-reduced-motion: reduce) {
		.inner {
			transition: none;
		}
	}
</style>
