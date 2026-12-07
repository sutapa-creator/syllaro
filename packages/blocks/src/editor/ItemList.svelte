<script lang="ts" generics="T extends { id: string }">
	import type { Snippet } from 'svelte';
	import { ArrowDown, ArrowUp, Plus, Trash } from '@lucide/svelte';
	import { appendItem, moveItem, removeItem, updateItem } from '../list-helpers';
	import { ADD_BUTTON_CLASS, ICON_BUTTON_CLASS } from './styles';

	interface Props {
		items: readonly T[];
		onChange: (items: T[]) => void;
		createItem: () => T;
		itemLabel: string;
		minItems?: number;
		maxItems?: number;
		item: Snippet<[T, (changes: Partial<T>) => void]>;
		actions?: Snippet<[T]>;
	}

	let { items, onChange, createItem, itemLabel, minItems = 1, maxItems = 30, item, actions }: Props = $props();
</script>

<ol class="space-y-3">
	{#each items as entry, index (entry.id)}
		<li class="rounded-lg border border-stone-200 bg-stone-50 p-3">
			<div class="mb-2 flex items-center justify-between gap-2">
				<span class="text-xs font-semibold tracking-wide text-stone-500 uppercase">{itemLabel} {index + 1}</span>
				<div class="flex items-center gap-1">
					{#if actions}{@render actions(entry)}{/if}
					<button
						type="button"
						class={ICON_BUTTON_CLASS}
						aria-label="Move {itemLabel} {index + 1} up"
						disabled={index === 0}
						onclick={() => onChange(moveItem(items, entry.id, -1))}><ArrowUp size={14} /></button
					>
					<button
						type="button"
						class={ICON_BUTTON_CLASS}
						aria-label="Move {itemLabel} {index + 1} down"
						disabled={index === items.length - 1}
						onclick={() => onChange(moveItem(items, entry.id, 1))}><ArrowDown size={14} /></button
					>
					<button
						type="button"
						class={ICON_BUTTON_CLASS}
						aria-label="Remove {itemLabel} {index + 1}"
						disabled={items.length <= minItems}
						onclick={() => onChange(removeItem(items, entry.id))}><Trash size={14} /></button
					>
				</div>
			</div>
			<div class="space-y-2">
				{@render item(entry, (changes) => onChange(updateItem(items, entry.id, changes)))}
			</div>
		</li>
	{/each}
</ol>
<button
	type="button"
	class={ADD_BUTTON_CLASS}
	disabled={items.length >= maxItems}
	onclick={() => onChange(appendItem(items, createItem()))}
>
	<Plus size={14} /> Add {itemLabel.toLowerCase()}
</button>
