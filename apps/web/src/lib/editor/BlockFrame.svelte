<script lang="ts">
	import { ArrowDown, ArrowUp, Copy, Trash } from '@lucide/svelte';
	import { createBlock, formatIssues, type Block } from '@syllaro/course-schema';
	import { getEditorPlugin } from '@syllaro/blocks/editor';
	import type { EditorStore } from './editor-store.svelte.ts';

	interface Props {
		store: EditorStore;
		lessonId: string;
		block: Block;
		index: number;
		count: number;
	}

	let { store, lessonId, block, index, count }: Props = $props();

	const plugin = $derived(getEditorPlugin(block.type));
	// Data is checked against the plugin's schema before the plugin's editor ever sees it.
	const parsed = $derived(plugin?.definition.schema.safeParse(block.data));

	/** Problems with the author's latest edit, which is held back until it's valid. */
	let pendingErrors: readonly string[] = $state([]);

	// A change from outside (undo/redo) replaces whatever draft caused the errors.
	$effect(() => {
		void block.data;
		pendingErrors = [];
	});

	/**
	 * Only valid data reaches the store. While a field is half-typed (e.g. "h" in a
	 * link field) the input keeps showing it, and the problem is shown under the block.
	 */
	function handleChange(data: unknown) {
		if (!plugin) return;
		const result = plugin.definition.schema.safeParse(data);
		if (!result.success) {
			pendingErrors = result.error.issues.map((issue) => issue.message);
			return;
		}
		pendingErrors = [];
		// Skip no-op edits so they don't create empty undo steps or saves.
		if (JSON.stringify(result.data) === JSON.stringify(block.data)) return;
		store.dispatch({ type: 'block/update', lessonId, blockId: block.id, data: result.data });
	}

	const buttonClass =
		'inline-flex size-7 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900 disabled:pointer-events-none disabled:opacity-30';

	const move = (toIndex: number) => store.dispatch({ type: 'block/move', lessonId, blockId: block.id, toIndex });

	function duplicate() {
		const copy = createBlock(block.type, block.version, structuredClone(block.data));
		store.dispatch({ type: 'block/add', lessonId, block: copy, index: index + 1 });
	}

	function remove() {
		store.dispatch({ type: 'block/remove', lessonId, blockId: block.id });
	}
</script>

<section class="rounded-xl border border-stone-200 bg-white shadow-xs" aria-label="{plugin?.definition.label ?? 'Unknown'} block">
	<header class="flex items-center gap-2 border-b border-stone-100 px-3 py-2">
		{#if plugin}<span class="text-teal-700"><plugin.Icon size={15} /></span>{/if}
		<span class="text-xs font-semibold tracking-wide text-stone-500 uppercase">{plugin?.definition.label ?? block.type}</span>
		<div class="ml-auto flex items-center gap-0.5">
			<button type="button" class={buttonClass} aria-label="Move block up" title="Move up" disabled={index === 0} onclick={() => move(index - 1)}
				><ArrowUp size={15} /></button
			>
			<button
				type="button"
				class={buttonClass}
				aria-label="Move block down"
				title="Move down"
				disabled={index === count - 1}
				onclick={() => move(index + 1)}><ArrowDown size={15} /></button
			>
			<button type="button" class={buttonClass} aria-label="Duplicate block" title="Duplicate" onclick={duplicate}
				><Copy size={15} /></button
			>
			<button
				type="button"
				class="{buttonClass} hover:bg-red-50 hover:text-red-700"
				aria-label="Delete block"
				title="Delete"
				onclick={remove}><Trash size={15} /></button
			>
		</div>
	</header>
	<div class="p-4">
		{#if plugin && parsed?.success}
			<plugin.Editor data={parsed.data} onChange={handleChange} />
			{#if pendingErrors.length > 0}
				<p class="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900" role="alert">
					Not saved yet: {pendingErrors.join(' ')}
				</p>
			{/if}
		{:else if plugin && parsed && !parsed.success}
			<div class="rounded-md bg-red-50 p-3 text-sm text-red-800" role="alert">
				<p class="font-medium">This block’s content is damaged and can’t be edited.</p>
				<ul class="mt-1 list-disc pl-5">
					{#each formatIssues(parsed.error) as issue (issue)}<li>{issue}</li>{/each}
				</ul>
			</div>
		{:else}
			<p class="text-sm text-stone-600">
				This version of Syllaro doesn’t know how to edit “{block.type}” blocks. You can still move or delete it.
			</p>
		{/if}
	</div>
</section>
