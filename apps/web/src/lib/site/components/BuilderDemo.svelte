<script lang="ts">
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fly, scale } from 'svelte/transition';
	import { Check, Download, Eye, LoaderCircle, Plus, Undo2, X } from '@lucide/svelte';
	import BlockIcon from './BlockIcon.svelte';
	import { BLOCK_KINDS, BLOCK_LABELS } from '#lib/site/blocks.ts';
	import type { BlockKind } from '#lib/templates/index.ts';

	/**
	 * A miniature of the real editor for the hero: add blocks, undo, watch it save and export.
	 * It plays itself until the visitor touches it.
	 */
	let nextId = 0;
	let blocks: { id: number; kind: BlockKind }[] = $state([]);
	let history: { id: number; kind: BlockKind }[][] = $state([]);
	let saveState: 'saved' | 'saving' = $state('saved');
	let exported = $state(false);
	let isAutoplaying = $state(true);
	let saveTimer: ReturnType<typeof setTimeout> | undefined;

	function change(next: { id: number; kind: BlockKind }[]) {
		history.push(blocks);
		blocks = next;
		exported = false;
		saveState = 'saving';
		clearTimeout(saveTimer);
		saveTimer = setTimeout(() => (saveState = 'saved'), 650);
	}

	const add = (kind: BlockKind) => change([...blocks, { id: nextId++, kind }].slice(-5));
	const remove = (id: number) => change(blocks.filter((block) => block.id !== id));

	function undo() {
		const previous = history.pop();
		if (!previous) return;
		blocks = previous;
		saveState = 'saving';
		clearTimeout(saveTimer);
		saveTimer = setTimeout(() => (saveState = 'saved'), 650);
	}

	function takeOver() {
		isAutoplaying = false;
	}

	onMount(() => {
		const script: BlockKind[] = ['text', 'image', 'flashcards', 'quiz'];
		let step = 0;
		const timer = setInterval(() => {
			if (!isAutoplaying) return clearInterval(timer);
			if (step < script.length) add(script[step]!);
			else if (step === script.length + 1) exported = true;
			else if (step > script.length + 5) {
				blocks = [];
				history = [];
				exported = false;
				step = -1;
			}
			step++;
		}, 1100);
		return () => clearInterval(timer);
	});
</script>

<div
	class="relative rounded-[1.75rem] border border-ink/10 bg-white p-2 shadow-[0_50px_100px_-30px_rgba(17,17,16,0.45)]"
	role="group"
	aria-label="Try the editor"
	onpointerdown={takeOver}
	onfocusin={takeOver}
>
	<!-- Window chrome -->
	<div class="flex items-center gap-2 rounded-t-[1.35rem] bg-stone-100 px-4 py-2.5">
		<span class="size-2.5 rounded-full bg-coral"></span><span class="size-2.5 rounded-full bg-amber-400"></span><span class="size-2.5 rounded-full bg-emerald-400"></span>
		<span class="ml-3 truncate text-xs font-medium text-ink/60">Safety basics · Lesson 1</span>
		<span class="ml-auto inline-flex items-center gap-1 text-xs text-ink/55" aria-live="polite">
			{#if saveState === 'saving'}<LoaderCircle size={12} class="animate-spin" /> Saving…{:else}<Check size={12} class="text-emerald-600" /> Saved{/if}
		</span>
	</div>

	<div class="grid min-h-[22rem] grid-cols-[7.5rem_1fr] sm:grid-cols-[9rem_1fr]">
		<aside class="border-r border-stone-100 p-3 text-xs">
			<p class="font-semibold tracking-wider text-ink/40 uppercase">Lessons</p>
			<ol class="mt-2 space-y-1">
				<li class="rounded-md bg-teal-50 px-2 py-1.5 font-medium text-teal-900">1. Before you start</li>
				<li class="px-2 py-1.5 text-ink/55">2. On the floor</li>
				<li class="px-2 py-1.5 text-ink/55">3. Quick check</li>
			</ol>
		</aside>

		<div class="flex min-w-0 flex-col p-3 sm:p-4">
			<ul class="flex-1 space-y-2">
				{#each blocks as block (block.id)}
					<li animate:flip={{ duration: 350 }} in:fly={{ y: 18, duration: 420 }} out:scale={{ start: 0.94, duration: 200 }} class="group relative rounded-xl border border-stone-200 bg-white p-3">
						<button
							type="button"
							class="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-md text-ink/30 opacity-0 transition group-hover:opacity-100 hover:bg-stone-100 hover:text-ink focus:opacity-100"
							aria-label="Remove {BLOCK_LABELS[block.kind]} block"
							onclick={() => remove(block.id)}><X size={13} /></button
						>
						{#if block.kind === 'text'}
							<div class="h-3 w-2/3 rounded bg-ink/80"></div>
							<div class="mt-2 h-2 w-full rounded bg-stone-200"></div>
							<div class="mt-1.5 h-2 w-5/6 rounded bg-stone-200"></div>
						{:else if block.kind === 'image'}
							<div class="relative h-20 overflow-hidden rounded-lg bg-gradient-to-br from-teal-100 to-emerald-200">
								<div class="absolute top-3 right-5 size-7 rounded-full bg-amber-200"></div>
								<div class="absolute -bottom-6 left-0 h-14 w-full rounded-[50%] bg-teal-300/60"></div>
							</div>
						{:else if block.kind === 'accordion'}
							{#each ['Exits', 'Alarms', 'Assembly point'] as row, index (row)}
								<div class="flex items-center justify-between border-b border-stone-100 py-1 text-xs last:border-0 {index === 0 ? 'font-semibold text-ink' : 'text-ink/55'}">
									{row}<span>{index === 0 ? '−' : '+'}</span>
								</div>
							{/each}
						{:else if block.kind === 'flashcards'}
							<div class="grid grid-cols-3 gap-2">
								{#each ['Exit', 'Alarm', 'Muster'] as card, index (card)}
									<div class="grid h-14 place-items-center rounded-lg text-[0.7rem] font-semibold {index === 1 ? 'bg-teal-700 text-white' : 'bg-teal-50 text-teal-900'}">{card}</div>
								{/each}
							</div>
						{:else}
							<p class="text-xs font-semibold text-ink">Where do you go when the alarm sounds?</p>
							<div class="mt-2 space-y-1 text-[0.7rem]">
								<div class="rounded-md border border-emerald-500 bg-emerald-50 px-2 py-1 text-emerald-900">✓ The assembly point</div>
								<div class="rounded-md border border-stone-200 px-2 py-1 text-ink/60">Back to your desk</div>
							</div>
						{/if}
					</li>
				{:else}
					<li class="grid h-full min-h-40 place-items-center rounded-xl border-2 border-dashed border-stone-200 text-center text-sm text-ink/40" in:fly={{ y: 8 }}>
						Pick a block below to start the lesson.
					</li>
				{/each}
			</ul>

			<div class="mt-3 flex flex-wrap items-center gap-1.5 border-t border-stone-100 pt-3">
				{#each BLOCK_KINDS as kind (kind)}
					<button
						type="button"
						class="inline-flex items-center gap-1 rounded-full border border-stone-200 px-2.5 py-1 text-xs font-medium text-ink/75 transition hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-paper"
						onclick={() => add(kind)}
					>
						<Plus size={11} /><BlockIcon {kind} size={12} />
						{BLOCK_LABELS[kind]}
					</button>
				{/each}
			</div>
			<div class="mt-2 flex items-center gap-1.5 text-xs">
				<button type="button" class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-ink/60 hover:bg-stone-100 disabled:opacity-40" onclick={undo} disabled={blocks.length === 0 && history.length === 0}>
					<Undo2 size={12} /> Undo
				</button>
				<span class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-ink/60"><Eye size={12} /> Preview</span>
				<button
					type="button"
					class="ml-auto inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 font-semibold text-paper hover:bg-coral disabled:opacity-40"
					disabled={blocks.length === 0}
					onclick={() => (exported = true)}><Download size={12} /> Export</button
				>
			</div>
		</div>
	</div>

	{#if exported}
		<div
			transition:fly={{ y: 16, duration: 380 }}
			class="absolute -bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-medium whitespace-nowrap text-paper shadow-xl"
			role="status"
		>
			<span class="grid size-5 place-items-center rounded-full bg-zest text-ink"><Check size={12} /></span>
			safety-basics-scorm12.zip is ready for your LMS
		</div>
	{/if}
</div>
