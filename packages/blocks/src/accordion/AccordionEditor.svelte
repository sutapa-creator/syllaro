<script lang="ts">
	import type { BlockEditorProps } from '../types';
	import { createAccordionItem, type AccordionData } from './definition';
	import ItemList from '../editor/ItemList.svelte';
	import { INPUT_CLASS, LABEL_CLASS, TEXTAREA_CLASS } from '../editor/styles';

	let { data, onChange }: BlockEditorProps<AccordionData> = $props();
</script>

<ItemList
	items={data.items}
	onChange={(items) => onChange({ ...data, items })}
	createItem={() => createAccordionItem()}
	itemLabel="Section"
>
	{#snippet item(entry, update)}
		<label class={LABEL_CLASS}>
			Heading
			<input class={INPUT_CLASS} value={entry.title} oninput={(e) => update({ title: e.currentTarget.value })} />
		</label>
		<label class={LABEL_CLASS}>
			Content
			<textarea class={TEXTAREA_CLASS} value={entry.body} oninput={(e) => update({ body: e.currentTarget.value })}
			></textarea>
		</label>
	{/snippet}
</ItemList>
