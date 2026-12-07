<script lang="ts">
	import { onMount, type Component } from 'svelte';
	import { fade } from 'svelte/transition';
	import type { Block, FontFamily } from '@syllaro/course-schema';
	import type { BlockInteraction, BlockPlayerProps } from '@syllaro/blocks/player';
	import BlockIcon from './BlockIcon.svelte';
	import { BLOCK_KINDS, BLOCK_LABELS } from '#lib/site/blocks.ts';
	import { getTemplate, type BlockKind } from '#lib/templates/index.ts';

	/**
	 * The real learner-side block components, fed with real template content and the real theme.
	 * They load in the browser only: rich text is sanitized with DOMPurify, which needs a DOM.
	 */
	type Player = Component<BlockPlayerProps<unknown>>;
	let players: Partial<Record<string, Player>> = $state({});
	let themeStyle: ((theme: { accentColor: string; fontFamily: FontFamily }) => string) | undefined = $state();

	const ACCENTS = ['#0f766e', '#4f46e5', '#c2410c', '#b91c1c', '#0369a1', '#111110'];
	const FONTS: { value: FontFamily; label: string }[] = [
		{ value: 'sans', label: 'Sans' },
		{ value: 'serif', label: 'Serif' },
		{ value: 'rounded', label: 'Rounded' }
	];

	const BLURBS: Record<BlockKind, { title: string; try: string }> = {
		text: { title: 'Say it clearly.', try: 'Headings, lists, emphasis and links. Sanitized, so nothing nasty gets in.' },
		image: { title: 'Show, don’t tell.', try: 'Upload or link a picture. Alt text keeps it accessible.' },
		accordion: { title: 'Detail on demand.', try: 'Click a heading to open it. Only the curious have to read on.' },
		flashcards: { title: 'Make it stick.', try: 'Click a card to flip it. Great for terms and quick recall.' },
		quiz: { title: 'Prove it landed.', try: 'Pick a wrong answer. The right one stays hidden while it could game the score.' }
	};

	let kind: BlockKind = $state('quiz');
	let accent = $state('#0f766e');
	let font: FontFamily = $state('sans');
	let passingScore = $state(80);
	let results: Record<string, boolean> = $state({});
	let run = $state(0);

	// Two templates between them use every block type.
	const course = getTemplate('spot-the-phish')!.build();
	const extra = getTemplate('first-week')!.build();
	const allBlocks = [...course.lessons, ...extra.lessons].flatMap((lesson) => lesson.blocks);
	const examples: Record<BlockKind, Block[]> = {
		text: allBlocks.filter((block) => block.type === 'text').slice(0, 1),
		image: allBlocks.filter((block) => block.type === 'image').slice(0, 1),
		accordion: allBlocks.filter((block) => block.type === 'accordion').slice(0, 1),
		flashcards: allBlocks.filter((block) => block.type === 'flashcards').slice(0, 1),
		quiz: course.lessons.at(-1)!.blocks.filter((block) => block.type === 'quiz')
	};

	const quizCount = examples.quiz.length;
	const correct = $derived(Object.values(results).filter(Boolean).length);
	const answered = $derived(Object.keys(results).length);
	const score = $derived(Math.round((correct / quizCount) * 100));

	function record(blockId: string, interaction: BlockInteraction) {
		const next = { ...results };
		if (interaction.kind === 'answered') next[blockId] = interaction.correct;
		else delete next[blockId];
		results = next;
	}

	onMount(async () => {
		const [{ getPlayerPlugin }, theme] = await Promise.all([import('@syllaro/blocks/player'), import('@syllaro/player')]);
		const loaded: Record<string, Player> = {};
		for (const type of BLOCK_KINDS) {
			const plugin = getPlayerPlugin(type);
			if (plugin) loaded[type] = plugin.Player as Player;
		}
		players = loaded;
		themeStyle = theme.themeStyle;
	});
</script>

<div class="grid gap-6 lg:grid-cols-[17rem_1fr]">
	<div class="space-y-6">
		<div role="tablist" aria-label="Block types" class="grid gap-1.5">
			{#each BLOCK_KINDS as option (option)}
				<button
					type="button"
					role="tab"
					aria-selected={kind === option}
					class="group flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition {kind === option
						? 'border-ink bg-ink text-paper'
						: 'border-ink/10 bg-white text-ink hover:border-ink/40'}"
					onclick={() => (kind = option)}
				>
					<span class="grid size-8 place-items-center rounded-lg {kind === option ? 'bg-zest text-ink' : 'bg-paper text-ink'}"><BlockIcon kind={option} /></span>
					<span class="font-semibold">{BLOCK_LABELS[option]}</span>
					{#if option === 'quiz'}<span class="ml-auto rounded-full px-2 py-0.5 text-[0.65rem] font-semibold tracking-wider uppercase {kind === option ? 'bg-coral text-white' : 'bg-coral/10 text-coral'}">Scored</span>{/if}
				</button>
			{/each}
		</div>

		<fieldset class="rounded-2xl border border-ink/10 bg-white p-4">
			<legend class="px-1 text-xs font-semibold tracking-widest text-ink/50 uppercase">Course theme</legend>
			<div class="flex flex-wrap items-center gap-2">
				{#each ACCENTS as color (color)}
					<button
						type="button"
						class="size-8 rounded-full ring-offset-2 transition hover:scale-110 {accent === color ? 'ring-2 ring-ink' : ''}"
						style="background: {color}"
						aria-label="Accent colour {color}"
						aria-pressed={accent === color}
						onclick={() => (accent = color)}
					></button>
				{/each}
				<label class="relative size-8 cursor-pointer overflow-hidden rounded-full border border-dashed border-ink/30" title="Pick any colour">
					<span class="sr-only">Custom accent colour</span>
					<input type="color" bind:value={accent} class="absolute inset-0 size-full cursor-pointer opacity-0" />
					<span class="grid size-full place-items-center text-xs text-ink/50">+</span>
				</label>
			</div>
			<div class="mt-4 grid grid-cols-3 rounded-full bg-paper p-1 text-sm">
				{#each FONTS as option (option.value)}
					<button
						type="button"
						aria-pressed={font === option.value}
						class="rounded-full py-1.5 font-medium transition {font === option.value ? 'bg-white text-ink shadow-sm' : 'text-ink/55'}"
						onclick={() => (font = option.value)}>{option.label}</button
					>
				{/each}
			</div>
			<label class="mt-4 block text-sm font-medium text-ink">
				<span class="flex justify-between">Passing score <span class="tabular-nums">{passingScore}%</span></span>
				<input type="range" min="0" max="100" step="5" bind:value={passingScore} class="mt-2 w-full accent-ink" />
			</label>
		</fieldset>
	</div>

	<div class="relative flex min-h-[30rem] flex-col overflow-hidden rounded-[1.75rem] border border-ink/10 bg-stone-50">
		<div class="flex items-center justify-between gap-4 border-b border-ink/10 bg-white px-6 py-4">
			<div>
				<p class="font-display text-xl font-bold text-ink">{BLURBS[kind].title}</p>
				<p class="text-sm text-ink/60">{BLURBS[kind].try}</p>
			</div>
			<span class="hidden shrink-0 rounded-full bg-paper px-3 py-1 text-xs font-medium text-ink/60 sm:inline">What learners see</span>
		</div>

		{#if themeStyle && players[kind]}
			{@const Player = players[kind]}
			<div class="flex-1 overflow-y-auto p-6 sm:p-8" style="{themeStyle({ accentColor: accent, fontFamily: font })}; font-family: var(--syllaro-font); color: var(--syllaro-text);">
				{#key `${kind}-${run}`}
					<div in:fade={{ duration: 250 }} class="mx-auto max-w-2xl space-y-6">
						{#each examples[kind] as block (block.id)}
							<Player data={block.data} blockId={block.id} priorResult={null} attemptsUsed={0} onInteraction={(interaction) => record(block.id, interaction)} />
						{/each}
					</div>
				{/key}
			</div>
		{:else}
			<div class="grid flex-1 place-items-center text-sm text-ink/40">Loading the player…</div>
		{/if}

		{#if kind === 'quiz'}
			<div class="flex flex-wrap items-center gap-3 border-t border-ink/10 bg-white px-6 py-3 text-sm" aria-live="polite">
				<span class="font-medium text-ink">Score {answered ? `${score}%` : '–'}</span>
				<span class="text-ink/50">{correct} of {quizCount} right · pass mark {passingScore}%</span>
				{#if answered === quizCount}
					<span class="rounded-full px-2.5 py-0.5 text-xs font-semibold {score >= passingScore ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}">
						{score >= passingScore ? 'Passed' : 'Not yet'}
					</span>
				{/if}
				<button
					type="button"
					class="ml-auto text-ink/60 underline-offset-2 hover:underline"
					onclick={() => {
						results = {};
						run++;
					}}>Reset</button
				>
			</div>
		{/if}
	</div>
</div>
