<script lang="ts">
	import { ArrowDown, ArrowRight, Briefcase, Check, School, ShieldCheck, Sparkles, TrendingUp, Users, X } from '@lucide/svelte';
	import BuilderDemo from '#lib/site/components/BuilderDemo.svelte';
	import BlockPlayground from '#lib/site/components/BlockPlayground.svelte';
	import PlayerDemo from '#lib/site/components/PlayerDemo.svelte';
	import ExportDemo from '#lib/site/components/ExportDemo.svelte';
	import TemplateCard from '#lib/site/components/TemplateCard.svelte';
	import { reveal } from '#lib/site/reveal.ts';
	import { USE_CASES } from '#lib/site/content.ts';
	import { TEMPLATES } from '#lib/templates/index.ts';
	import { APP_HOME } from '#lib/paths.ts';

	const TICKER = ['Text', 'Images', 'Accordions', 'Flashcards', 'Knowledge checks', 'Pass marks', 'Themes', 'Undo and redo', 'Autosave', 'SCORM 1.2', 'Website export', 'Works on phones', 'Resume where you left off'];
	const USE_CASE_ICONS = { briefcase: Briefcase, shield: ShieldCheck, users: Users, trending: TrendingUp, school: School, sparkles: Sparkles };

	const STEPS = [
		{ number: '01', title: 'Stack it.', body: 'Pick a block, type into it. Text, images, accordions, flashcards, questions. Drag nothing, configure nothing.' },
		{ number: '02', title: 'Check it.', body: 'Preview exactly what learners get: progress, scoring, pass or fail, on a laptop or a phone.' },
		{ number: '03', title: 'Ship it.', body: 'Export SCORM 1.2 for your LMS or a plain website for everyone else. One click, one zip, done.' }
	];

	const OLD_WAY = [
		'A week learning an authoring tool before you write a word',
		'Slides pasted into a player and called “interactive”',
		'Quizzes that hand out the answer on the first wrong click',
		'Licence fees per author, per year, forever',
		'Your content locked in someone else’s format'
	];
	const NEW_WAY = [
		'Your first lesson in the time it takes to make coffee',
		'Real interactions: accordions, flip cards, scored checks',
		'Answers stay hidden until they can’t game the score',
		'Free while in early access, and open source',
		'Every export is a zip you own outright'
	];

	const FAQ = [
		['Do I need to know how to code or design?', 'No. If you can write an email, you can build a course. Blocks handle the layout; the theme handles the look.'],
		['Will it work with my LMS?', 'If your LMS accepts SCORM 1.2 packages, yes. That covers the major corporate, school and university platforms. Download a template package above and try it.'],
		['What does it cost?', 'Nothing while Syllaro is in early access. The code is MIT licensed, so you can also run it yourself.'],
		['Can I use it without an LMS?', 'Yes. The website export is plain HTML that runs on any web host, intranet or shared drive.'],
		['Where are my courses stored?', 'Run it on your own computer and they’re files on your disk. On a hosted copy each person signs in and only sees their own courses.'],
		['Can learners use phones?', 'Yes. The player adapts to any screen, and SCORM packages remember where each learner left off.']
	];
</script>

<svelte:head>
	<title>Syllaro: build online courses people actually finish</title>
	<meta
		name="description"
		content="Create interactive online courses from simple blocks: text, images, flashcards and scored quizzes. Preview as a learner, then export SCORM 1.2 or a website in one click. Free while in early access."
	/>
</svelte:head>

<!-- Hero -->
<section class="relative overflow-hidden">
	<div aria-hidden="true" class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(17,17,16,0.09)_1px,transparent_0)] [background-size:28px_28px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"></div>
	<div aria-hidden="true" class="pointer-events-none absolute -top-40 -right-40 size-[38rem] rounded-full bg-zest/50 blur-[120px]"></div>

	<div class="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pt-16 pb-24 lg:grid-cols-[1.25fr_1fr] lg:px-8 lg:pt-24 lg:pb-32">
		<div>
			<p class="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/70 px-3 py-1 text-sm font-medium text-ink/75">
				<span class="size-2 animate-pulse rounded-full bg-coral"></span> Free while in early access · Open source
			</p>
			<h1 class="mt-6 font-display text-[clamp(3rem,5.3vw,5.4rem)] leading-[0.92] font-extrabold tracking-[-0.035em] text-ink">
				Build courses<br />people actually
				<span class="relative inline-block whitespace-nowrap">
					<span class="absolute inset-x-[-0.08em] bottom-[0.06em] h-[0.42em] -skew-x-6 rounded-sm bg-zest"></span>
					<span class="relative">finish.</span>
				</span>
			</h1>
			<p class="mt-7 max-w-xl text-lg leading-relaxed text-ink/70 sm:text-xl">
				Syllaro turns what you know into an interactive online course in an afternoon. Stack blocks, check understanding, export to any LMS. No designers. No plugins. No 400-page manual.
			</p>
			<div class="mt-9 flex flex-wrap items-center gap-3">
				<a href={APP_HOME} class="group inline-flex h-14 items-center gap-2 rounded-full bg-ink px-7 text-lg font-semibold text-paper transition hover:bg-coral">
					Start building free <ArrowRight size={20} class="transition-transform group-hover:translate-x-1" />
				</a>
				<a href="#playground" class="inline-flex h-14 items-center gap-2 rounded-full border border-ink/20 px-6 text-lg font-semibold text-ink transition hover:border-ink">
					See it work <ArrowDown size={18} />
				</a>
			</div>
			<dl class="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-ink/10 pt-6">
				{#each [['5', 'block types'], ['2', 'export formats'], ['0', 'lines of code']] as [value, label] (label)}
					<div>
						<dt class="sr-only">{label}</dt>
						<dd class="font-display text-4xl font-bold text-ink">{value}</dd>
						<dd class="text-sm text-ink/55">{label}</dd>
					</div>
				{/each}
			</dl>
		</div>

		<div class="relative lg:pl-6">
			<p class="absolute -top-9 right-4 hidden rotate-[-4deg] font-display text-lg font-semibold text-coral sm:block">go on, click a block ↓</p>
			<BuilderDemo />
		</div>
	</div>
</section>

<!-- Ticker -->
<div class="overflow-hidden border-y border-ink bg-ink py-4 text-paper" aria-label="Everything included">
	<div class="ticker flex w-max gap-8">
		{#each [0, 1] as copy (copy)}
			<ul class="flex shrink-0 items-center gap-8" aria-hidden={copy === 1}>
				{#each TICKER as item (item)}
					<li class="flex items-center gap-8 font-display text-2xl font-semibold whitespace-nowrap">{item}<span class="text-zest">✦</span></li>
				{/each}
			</ul>
		{/each}
	</div>
</div>

<!-- Three moves -->
<section class="mx-auto max-w-7xl px-5 py-28 lg:px-8">
	<div use:reveal class="max-w-3xl">
		<p class="text-sm font-semibold tracking-widest text-coral uppercase">How it works</p>
		<h2 class="mt-3 font-display text-5xl leading-[0.95] font-bold tracking-tight sm:text-6xl">Three moves.<br />That’s the whole job.</h2>
	</div>
	<ol class="mt-16 grid gap-5 md:grid-cols-3">
		{#each STEPS as step, index (step.number)}
			<li use:reveal={index * 120} class="group relative overflow-hidden rounded-[1.75rem] border border-ink/10 bg-white p-8 transition hover:bg-ink hover:text-paper">
				<span class="font-display text-7xl font-extrabold text-ink/10 transition group-hover:text-zest">{step.number}</span>
				<h3 class="mt-6 font-display text-3xl font-bold">{step.title}</h3>
				<p class="mt-3 leading-relaxed text-ink/65 transition group-hover:text-paper/70">{step.body}</p>
			</li>
		{/each}
	</ol>
</section>

<!-- Playground -->
<section id="playground" class="scroll-mt-20 border-t border-ink/10 bg-white/50 py-28">
	<div class="mx-auto max-w-7xl px-5 lg:px-8">
		<div use:reveal class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
			<div class="max-w-3xl">
				<p class="text-sm font-semibold tracking-widest text-coral uppercase">The block playground</p>
				<h2 class="mt-3 font-display text-5xl leading-[0.95] font-bold tracking-tight sm:text-6xl">Every block. Live.<br />Go on, click something.</h2>
			</div>
			<p class="max-w-md text-lg text-ink/65">These are the exact components your learners use. Change the colour, the font and the pass mark, and watch the course follow.</p>
		</div>
		<div use:reveal={100} class="mt-14">
			<BlockPlayground />
		</div>
	</div>
</section>

<!-- Player -->
<section id="player" class="scroll-mt-16 bg-ink py-28 text-paper">
	<div class="mx-auto max-w-7xl px-5 lg:px-8">
		<div use:reveal class="mx-auto max-w-3xl text-center">
			<p class="text-sm font-semibold tracking-widest text-zest uppercase">The learner player</p>
			<h2 class="mt-3 font-display text-5xl leading-[0.95] font-bold tracking-tight sm:text-6xl">This is what your learners get.</h2>
			<p class="mt-5 text-lg text-paper/65">Lesson menu, progress bar, instant feedback, a score and a summary screen. On a laptop or a phone, nothing to install.</p>
		</div>
		<div use:reveal={100} class="mt-12">
			<PlayerDemo />
		</div>
	</div>
</section>

<!-- Export -->
<section id="export" class="mx-auto max-w-7xl scroll-mt-16 px-5 py-28 lg:px-8">
	<div use:reveal class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
		<div class="max-w-3xl">
			<p class="text-sm font-semibold tracking-widest text-coral uppercase">Export</p>
			<h2 class="mt-3 font-display text-5xl leading-[0.95] font-bold tracking-tight sm:text-6xl">One click.<br />Any LMS. Or none.</h2>
		</div>
		<p class="max-w-md text-lg text-ink/65">SCORM 1.2 for the LMS you already have. A plain website for everywhere else. Both are zips you keep.</p>
	</div>
	<div use:reveal={100} class="mt-14">
		<ExportDemo />
	</div>
</section>

<!-- Old way vs Syllaro -->
<section class="border-y border-ink/10 bg-white/50 py-28">
	<div class="mx-auto max-w-7xl px-5 lg:px-8">
		<h2 use:reveal class="max-w-4xl font-display text-5xl leading-[0.95] font-bold tracking-tight sm:text-6xl">
			Course authoring got complicated. <span class="text-ink/35">We un-complicated it.</span>
		</h2>
		<div class="mt-14 grid gap-5 md:grid-cols-2">
			<div use:reveal class="rounded-[1.75rem] border border-ink/10 bg-paper p-8">
				<p class="font-display text-2xl font-bold text-ink/50">The old way</p>
				<ul class="mt-6 space-y-4">
					{#each OLD_WAY as line (line)}
						<li class="flex gap-3 text-ink/55"><X size={20} class="mt-0.5 shrink-0 text-coral" /><span class="line-through decoration-ink/20">{line}</span></li>
					{/each}
				</ul>
			</div>
			<div use:reveal={120} class="rounded-[1.75rem] bg-ink p-8 text-paper">
				<p class="font-display text-2xl font-bold text-zest">With Syllaro</p>
				<ul class="mt-6 space-y-4">
					{#each NEW_WAY as line (line)}
						<li class="flex gap-3"><Check size={20} class="mt-0.5 shrink-0 text-zest" /><span>{line}</span></li>
					{/each}
				</ul>
			</div>
		</div>
	</div>
</section>

<!-- Templates -->
<section class="mx-auto max-w-7xl px-5 py-28 lg:px-8">
	<div use:reveal class="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
		<div>
			<p class="text-sm font-semibold tracking-widest text-coral uppercase">Templates</p>
			<h2 class="mt-3 font-display text-5xl leading-[0.95] font-bold tracking-tight sm:text-6xl">Never start from<br />a blank page.</h2>
		</div>
		<a href="/templates" class="group inline-flex items-center gap-2 font-semibold text-ink">Browse all templates <ArrowRight size={18} class="transition-transform group-hover:translate-x-1" /></a>
	</div>
	<ul class="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
		{#each TEMPLATES as template, index (template.slug)}
			<li use:reveal={(index % 3) * 100}><TemplateCard {template} /></li>
		{/each}
	</ul>
</section>

<!-- Use cases -->
<section class="bg-coral py-28 text-ink">
	<div class="mx-auto max-w-7xl px-5 lg:px-8">
		<h2 use:reveal class="max-w-3xl font-display text-5xl leading-[0.95] font-bold tracking-tight sm:text-6xl">Built for whoever’s doing the teaching.</h2>
		<ul class="mt-14 grid gap-px overflow-hidden rounded-[1.75rem] border border-ink/15 bg-ink/15 sm:grid-cols-2 lg:grid-cols-3">
			{#each USE_CASES as useCase (useCase.slug)}
				{@const Icon = USE_CASE_ICONS[useCase.icon]}
				<li>
					<a href="/use-cases/{useCase.slug}" class="group flex h-full flex-col bg-coral p-8 transition hover:bg-ink hover:text-paper">
						<Icon size={26} class="transition group-hover:text-zest" />
						<span class="mt-8 font-display text-2xl font-bold">{useCase.title}</span>
						<span class="mt-2 text-ink/70 transition group-hover:text-paper/65">{useCase.short}</span>
						<span class="mt-6 inline-flex items-center gap-1 text-sm font-semibold opacity-0 transition group-hover:opacity-100">See how <ArrowRight size={15} /></span>
					</a>
				</li>
			{/each}
		</ul>
	</div>
</section>

<!-- FAQ -->
<section class="mx-auto grid max-w-7xl gap-12 px-5 py-28 lg:grid-cols-[1fr_1.4fr] lg:px-8">
	<div use:reveal>
		<p class="text-sm font-semibold tracking-widest text-coral uppercase">FAQ</p>
		<h2 class="mt-3 font-display text-5xl leading-[0.95] font-bold tracking-tight sm:text-6xl">Straight answers.</h2>
		<p class="mt-5 text-lg text-ink/65">Something else on your mind? <a href="/help" class="font-semibold text-ink underline decoration-zest decoration-4 underline-offset-4">Visit the help centre</a> or <a href="/contact" class="font-semibold text-ink underline decoration-zest decoration-4 underline-offset-4">ask us</a>.</p>
	</div>
	<div use:reveal={100} class="divide-y divide-ink/10 border-y border-ink/10">
		{#each FAQ as [question, answer] (question)}
			<details class="group py-2">
				<summary class="flex cursor-pointer list-none items-center justify-between gap-6 py-4 font-display text-xl font-semibold text-ink [&::-webkit-details-marker]:hidden">
					{question}
					<span class="grid size-8 shrink-0 place-items-center rounded-full border border-ink/15 text-lg transition duration-300 group-open:rotate-45 group-open:bg-ink group-open:text-paper">+</span>
				</summary>
				<p class="pb-5 text-lg leading-relaxed text-ink/65">{answer}</p>
			</details>
		{/each}
	</div>
</section>

<style>
	.ticker {
		animation: ticker 40s linear infinite;
	}
	.ticker:hover {
		animation-play-state: paused;
	}
	@keyframes ticker {
		to {
			transform: translateX(calc(-50% - 1rem));
		}
	}
</style>
