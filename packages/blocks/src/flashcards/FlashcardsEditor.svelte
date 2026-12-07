<script lang="ts">
	import type { BlockEditorProps } from '../types';
	import { createFlashcard, type FlashcardsData } from './definition';
	import ItemList from '../editor/ItemList.svelte';
	import { LABEL_CLASS, TEXTAREA_CLASS } from '../editor/styles';

	let { data, onChange }: BlockEditorProps<FlashcardsData> = $props();
</script>

<ItemList
	items={data.cards}
	onChange={(cards) => onChange({ ...data, cards })}
	createItem={() => createFlashcard()}
	itemLabel="Card"
>
	{#snippet item(card, update)}
		<div class="grid gap-3 sm:grid-cols-2">
			<label class={LABEL_CLASS}>
				Front
				<textarea class={TEXTAREA_CLASS} value={card.front} oninput={(e) => update({ front: e.currentTarget.value })}
				></textarea>
			</label>
			<label class={LABEL_CLASS}>
				Back
				<textarea class={TEXTAREA_CLASS} value={card.back} oninput={(e) => update({ back: e.currentTarget.value })}
				></textarea>
			</label>
		</div>
	{/snippet}
</ItemList>
