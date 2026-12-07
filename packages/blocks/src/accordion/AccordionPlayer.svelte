<script lang="ts">
	import type { BlockPlayerProps } from '../types';
	import type { AccordionData } from './definition';

	let { data }: BlockPlayerProps<AccordionData> = $props();
</script>

<div class="syllaro-accordion">
	{#each data.items as item (item.id)}
		<details>
			<summary>{item.title || 'Untitled section'}</summary>
			<p>{item.body}</p>
		</details>
	{/each}
</div>

<style>
	.syllaro-accordion {
		border: 1px solid var(--syllaro-border);
		border-radius: var(--syllaro-radius);
		background: var(--syllaro-surface);
		overflow: hidden;
	}
	details + details {
		border-top: 1px solid var(--syllaro-border);
	}
	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 1rem 1.25rem;
		font-weight: 600;
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary::after {
		content: '+';
		font-size: 1.4rem;
		line-height: 1;
		color: var(--syllaro-accent);
		transition: transform 150ms ease;
	}
	details[open] summary::after {
		transform: rotate(45deg);
	}
	summary:hover {
		background: var(--syllaro-accent-soft);
	}
	summary:focus-visible {
		outline: 2px solid var(--syllaro-accent);
		outline-offset: -2px;
	}
	p {
		margin: 0;
		padding: 0 1.25rem 1.1rem;
		line-height: 1.65;
		white-space: pre-line;
		color: var(--syllaro-text);
	}
</style>
