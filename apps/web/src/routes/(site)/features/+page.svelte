<script lang="ts">
	import { ArrowRight, Check } from '@lucide/svelte';
	import PageHero from '#lib/site/components/PageHero.svelte';
	import BlockIcon from '#lib/site/components/BlockIcon.svelte';
	import { reveal } from '#lib/site/reveal.ts';
	import { BLOCK_KINDS, BLOCK_LABELS } from '#lib/site/blocks.ts';
	import { APP_HOME } from '#lib/paths.ts';

	const SECTIONS = [
		{
			id: 'blocks',
			eyebrow: 'Block editor',
			title: 'Lessons are just blocks. Stack them.',
			body: 'Choose a block, type into it, move on. No timelines, no layers, no layout to fight.',
			points: ['Five block types and counting', 'Reorder and duplicate any block', 'Undo and redo everything (Ctrl/⌘ Z)', 'Autosaves as you type', 'Stops before a second tab overwrites newer work'],
			demo: '/#playground'
		},
		{
			id: 'quizzes',
			eyebrow: 'Knowledge checks',
			title: 'Questions that measure, not give away.',
			body: 'Multiple-choice checks with feedback that count toward the learner’s score.',
			points: ['Feedback for right and wrong answers', 'Optional attempt limits per question', 'Right answer only shown once it can’t game the score', 'Course-wide pass mark'],
			demo: '/#playground'
		},
		{
			id: 'player',
			eyebrow: 'Learner player',
			title: 'A player learners don’t need explained.',
			body: 'Clean lessons, a progress bar, a lesson menu and a summary that tells people where they stand.',
			points: ['Progress and score tracking', 'Pass or fail with a summary screen', 'Jump back to the lesson that needs review', 'Works on phones and tablets'],
			demo: '/#player'
		},
		{
			id: 'themes',
			eyebrow: 'Themes',
			title: 'Looks like your brand in ten seconds.',
			body: 'One accent colour, one of three type styles and a pass mark. The editor, preview and every export follow.',
			points: ['Any accent colour', 'Sans, serif or rounded type', 'Passing score from 0 to 100'],
			demo: '/#playground'
		},
		{
			id: 'export',
			eyebrow: 'Export',
			title: 'One zip for your LMS. One for the web.',
			body: 'Download a package and upload it as it is. Uploaded images go in the zip; nothing points back to us.',
			points: ['SCORM 1.2: completion, score, pass/fail, time, resume', 'Website: plain HTML that runs anywhere', 'Self-contained: nothing loads from our servers'],
			demo: '/#export'
		}
	];
</script>

<svelte:head>
	<title>Features · Syllaro</title>
	<meta name="description" content="Block editor, knowledge checks, learner player, themes, SCORM 1.2 and website export: everything Syllaro does." />
</svelte:head>

<PageHero eyebrow="Features" title="Everything you need. Nothing you’ll never use." intro="Syllaro does a short list of things extremely well, so you spend your time on what you’re teaching, not on the tool.">
	<ul class="mt-10 flex flex-wrap gap-2">
		{#each BLOCK_KINDS as kind (kind)}
			<li class="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2 font-medium"><BlockIcon {kind} /> {BLOCK_LABELS[kind]}</li>
		{/each}
	</ul>
</PageHero>

{#each SECTIONS as section, index (section.id)}
	<section id={section.id} class="scroll-mt-20 border-b border-ink/10 {index % 2 ? 'bg-white/50' : ''}">
		<div class="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-2 lg:px-8">
			<div use:reveal>
				<p class="text-sm font-semibold tracking-widest text-coral uppercase">{section.eyebrow}</p>
				<h2 class="mt-3 font-display text-5xl leading-[0.95] font-bold tracking-tight">{section.title}</h2>
				<p class="mt-5 text-lg text-ink/65">{section.body}</p>
				<a href={section.demo} class="mt-7 inline-flex items-center gap-2 font-semibold text-ink underline decoration-zest decoration-4 underline-offset-4">Try it live <ArrowRight size={16} /></a>
			</div>
			<ul use:reveal={120} class="space-y-3 self-center">
				{#each section.points as point (point)}
					<li class="flex items-center gap-4 rounded-2xl border border-ink/10 bg-white px-5 py-4 text-lg">
						<span class="grid size-7 shrink-0 place-items-center rounded-full bg-zest"><Check size={15} /></span>{point}
					</li>
				{/each}
			</ul>
		</div>
	</section>
{/each}

<section class="mx-auto max-w-7xl px-5 py-24 text-center lg:px-8">
	<h2 class="font-display text-5xl font-bold tracking-tight">Seen enough? Build one.</h2>
	<a href={APP_HOME} class="mt-8 inline-flex h-14 items-center gap-2 rounded-full bg-ink px-7 text-lg font-semibold text-paper hover:bg-coral">Start building free <ArrowRight size={19} /></a>
</section>
