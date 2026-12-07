<script lang="ts">
	import { Plus, X } from '@lucide/svelte';
	import { EDITOR_PLUGINS } from '@syllaro/blocks/editor';

	interface Props {
		onAdd: (type: string) => void;
		/** A slim inserter between blocks instead of the full-width button. */
		compact?: boolean;
	}

	let { onAdd, compact = false }: Props = $props();

	let isOpen = $state(false);

	function pick(type: string) {
		onAdd(type);
		isOpen = false;
	}
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (isOpen = false)} />

{#if isOpen}
	<div class="rounded-xl border border-teal-200 bg-white p-3 shadow-lg shadow-stone-200/60">
		<div class="mb-2 flex items-center justify-between px-1">
			<p class="text-xs font-semibold tracking-wide text-stone-500 uppercase">Add a block</p>
			<button
				type="button"
				class="inline-flex size-7 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100"
				aria-label="Close"
				onclick={() => (isOpen = false)}><X size={15} /></button
			>
		</div>
		<div class="grid gap-2 sm:grid-cols-2">
			{#each EDITOR_PLUGINS as plugin (plugin.definition.type)}
				<button
					type="button"
					class="flex items-start gap-3 rounded-lg border border-stone-200 p-3 text-left hover:border-teal-600 hover:bg-teal-50/50 focus-visible:ring-2 focus-visible:ring-teal-600/30 focus-visible:outline-none"
					onclick={() => pick(plugin.definition.type)}
				>
					<span class="mt-0.5 rounded-md bg-teal-50 p-1.5 text-teal-800"><plugin.Icon size={16} /></span>
					<span>
						<span class="block text-sm font-medium text-stone-900">{plugin.definition.label}</span>
						<span class="block text-xs text-stone-500">{plugin.definition.description}</span>
					</span>
				</button>
			{/each}
		</div>
	</div>
{:else if compact}
	<div class="group relative flex h-6 items-center justify-center">
		<span class="absolute inset-x-0 top-1/2 h-px bg-transparent group-focus-within:bg-teal-200 group-hover:bg-teal-200"></span>
		<button
			type="button"
			class="relative inline-flex items-center gap-1 rounded-full border border-teal-200 bg-white px-2.5 py-0.5 text-xs font-medium text-teal-800 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
			onclick={() => (isOpen = true)}><Plus size={12} /> Insert block</button
		>
	</div>
{:else}
	<button
		type="button"
		class="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-stone-300 py-5 text-sm font-medium text-stone-600 hover:border-teal-600 hover:bg-white hover:text-teal-800"
		onclick={() => (isOpen = true)}
	>
		<Plus size={16} /> Add block
	</button>
{/if}
