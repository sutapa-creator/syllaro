<script lang="ts">
	import { goto } from '$app/navigation';
	import {
		Check,
		ChevronLeft,
		CircleExclamationPoint,
		Download,
		Eye,
		LoaderCircle,
		Redo2,
		Settings,
		Undo2
	} from '@lucide/svelte';
	import type { EditorStore } from './editor-store.svelte.ts';
	import type { ExportOption } from './types.ts';
	import { APP_HOME, previewPath } from '#lib/paths.ts';

	interface Props {
		store: EditorStore;
		exportOptions: readonly ExportOption[];
		onOpenSettings: () => void;
	}

	let { store, exportOptions, onOpenSettings }: Props = $props();

	let exportMenu: HTMLDetailsElement | undefined = $state();
	let isWorking = $state(false);
	/** True while the title field is blank. A course always needs a title, so a blank one is never saved. */
	let isTitleBlank = $state(false);

	function changeTitle(input: HTMLInputElement) {
		isTitleBlank = input.value.trim() === '';
		if (!isTitleBlank) store.dispatch({ type: 'course/update', changes: { title: input.value } });
	}

	/** Leaving the field blank puts the last saved title back. */
	function restoreBlankTitle(input: HTMLInputElement) {
		if (input.value.trim() !== '') return;
		input.value = store.course.title;
		isTitleBlank = false;
	}

	const iconButton =
		'inline-flex size-9 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100 hover:text-stone-900 disabled:pointer-events-none disabled:opacity-30';

	/** Every action that leaves the editor saves first, so previews and exports always match the editor. */
	async function saveThen(action: () => void | Promise<void>) {
		isWorking = true;
		try {
			if (await store.flush()) await action();
		} finally {
			isWorking = false;
		}
	}

	function download(format: string) {
		if (exportMenu) exportMenu.open = false;
		void saveThen(() => {
			const link = document.createElement('a');
			link.href = `/api/courses/${encodeURIComponent(store.course.id)}/export/${format}`;
			link.download = '';
			link.click();
		});
	}
</script>

<header class="flex h-14 shrink-0 items-center gap-2 border-b border-stone-200 bg-white px-3">
	<a href={APP_HOME} class="{iconButton} w-auto gap-1 px-2 text-sm" aria-label="Back to your courses">
		<ChevronLeft size={18} /> <span class="hidden sm:inline">Courses</span>
	</a>
	<span class="h-6 w-px bg-stone-200"></span>
	<input
		class="min-w-0 flex-1 rounded-md px-2 py-1 text-base font-semibold text-stone-900 hover:bg-stone-50 focus:bg-white focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
		aria-label="Course title"
		placeholder="Course title"
		maxlength="200"
		value={store.course.title}
		aria-invalid={isTitleBlank}
		aria-describedby={isTitleBlank ? 'course-title-hint' : undefined}
		oninput={(e) => changeTitle(e.currentTarget)}
		onblur={(e) => restoreBlankTitle(e.currentTarget)}
	/>
	{#if isTitleBlank}
		<span id="course-title-hint" class="text-xs whitespace-nowrap text-amber-700" role="status">A course needs a title</span>
	{/if}

	<div class="flex items-center gap-1.5 px-2 text-xs whitespace-nowrap" aria-live="polite">
		{#if store.saveState === 'saving'}
			<LoaderCircle size={14} class="animate-spin text-stone-400" /> <span class="text-stone-500">Saving…</span>
		{:else if store.saveState === 'unsaved'}
			<span class="size-1.5 rounded-full bg-amber-500"></span> <span class="text-stone-500">Unsaved</span>
		{:else if store.saveState === 'error'}
			<CircleExclamationPoint size={14} class="text-red-600" />
			<span class="max-w-56 truncate text-red-700" title={store.errorMessage ?? ''}>{store.errorMessage ?? 'Couldn’t save'}</span>
			<button type="button" class="font-medium text-red-700 underline" onclick={() => store.flush()}>Retry</button>
		{:else}
			<Check size={14} class="text-teal-600" /> <span class="text-stone-500">Saved</span>
		{/if}
	</div>

	<button type="button" class={iconButton} aria-label="Undo" title="Undo (⌘Z)" disabled={!store.canUndo} onclick={() => store.undo()}
		><Undo2 size={17} /></button
	>
	<button type="button" class={iconButton} aria-label="Redo" title="Redo (⇧⌘Z)" disabled={!store.canRedo} onclick={() => store.redo()}
		><Redo2 size={17} /></button
	>
	<button type="button" class={iconButton} aria-label="Course settings" title="Course settings" onclick={onOpenSettings}
		><Settings size={17} /></button
	>
	<span class="h-6 w-px bg-stone-200"></span>
	<button
		type="button"
		class="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
		disabled={isWorking}
		onclick={() => saveThen(() => goto(previewPath(store.course.id)))}><Eye size={15} /> Preview</button
	>
	<details class="relative" bind:this={exportMenu}>
		<summary
			class="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-stone-700 [&::-webkit-details-marker]:hidden"
		>
			<Download size={15} /> Export
		</summary>
		<div class="absolute right-0 z-30 mt-2 w-72 rounded-xl border border-stone-200 bg-white p-1.5 shadow-xl">
			{#each exportOptions as option (option.format)}
				<button
					type="button"
					class="block w-full rounded-lg px-3 py-2 text-left hover:bg-stone-100 disabled:opacity-50"
					disabled={isWorking}
					onclick={() => download(option.format)}
				>
					<span class="block text-sm font-medium text-stone-900">{option.label}</span>
					<span class="block text-xs text-stone-500">{option.description}</span>
				</button>
			{/each}
		</div>
	</details>
</header>
