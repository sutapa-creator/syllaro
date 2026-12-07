<script lang="ts">
	import type { Block } from '@syllaro/course-schema';
	import { getPlayerPlugin, type BlockInteraction } from '@syllaro/blocks/player';

	interface Props {
		block: Block;
		priorResult: boolean | null;
		attemptsUsed: number;
		onInteraction: (interaction: BlockInteraction) => void;
	}

	let { block, priorResult, attemptsUsed, onInteraction }: Props = $props();

	const plugin = $derived(getPlayerPlugin(block.type));
	// Block data is checked against the plugin's schema before the plugin ever sees it.
	const parsed = $derived(plugin?.definition.schema.safeParse(block.data));
</script>

{#if plugin && parsed?.success}
	<plugin.Player data={parsed.data} blockId={block.id} {priorResult} {attemptsUsed} {onInteraction} />
{:else}
	<p class="unsupported" role="note">This content can’t be shown ({block.type}).</p>
{/if}

<style>
	.unsupported {
		margin: 0;
		padding: 1rem;
		border: 1px dashed var(--syllaro-border);
		border-radius: var(--syllaro-radius);
		color: var(--syllaro-muted);
		font-size: 0.9rem;
	}
</style>
