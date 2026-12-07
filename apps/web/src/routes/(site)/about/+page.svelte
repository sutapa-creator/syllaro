<script lang="ts">
	import { ArrowRight } from '@lucide/svelte';
	import PageHero from '#lib/site/components/PageHero.svelte';
	import { reveal } from '#lib/site/reveal.ts';
	import { APP_HOME } from '#lib/paths.ts';

	const BELIEFS = [
		{ title: 'Teaching is the hard part.', body: 'The tool should disappear. If you’re reading a manual instead of writing a lesson, we’ve failed.' },
		{ title: 'Fewer features, finished properly.', body: 'Five block types that work everywhere beat fifty that half-work. We add things when they’re done, not when they demo well.' },
		{ title: 'Scores should mean something.', body: 'A quiz that reveals its answers measures patience, not knowledge. Ours don’t.' },
		{ title: 'You own your work.', body: 'Every export is a zip you keep. Syllaro is MIT licensed, so nobody can take your courses hostage. Including us.' }
	];
</script>

<svelte:head>
	<title>About us · Syllaro</title>
	<meta name="description" content="Syllaro is an open-source course builder for people with something to teach. Here’s why it exists." />
</svelte:head>

<PageHero eyebrow="About us" title="We build the tool. You do the teaching." intro="Syllaro exists because making a good online course shouldn’t need a specialist, a licence budget and a month." />

<section class="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8">
	<div use:reveal class="space-y-5 text-lg leading-relaxed text-ink/75">
		<h2 class="font-display text-4xl font-bold text-ink">Why “Syllaro”?</h2>
		<p>The name comes from <em>syllabus</em>: a course laid out piece by piece. In Syllaro those pieces are blocks, and you arrange them into lessons.</p>
		<p>Most authoring tools were built for full-time instructional designers. Everyone else, the team lead writing onboarding, the compliance officer with an audit coming, the teacher with tomorrow’s lesson, got the same complicated tool and a training course on how to use it.</p>
		<p>We think the person who knows the subject should be able to build the course. So we made something that takes an afternoon to learn and exports to the systems you already use.</p>
	</div>
	<div id="open-source" use:reveal={120} class="scroll-mt-24 self-start rounded-[1.75rem] bg-ink p-10 text-paper">
		<p class="text-sm font-semibold tracking-widest text-zest uppercase">Open source</p>
		<p class="mt-4 font-display text-3xl leading-tight font-bold">MIT licensed. Free while in early access. Yours to run, change and keep.</p>
		<p class="mt-4 text-paper/65">Syllaro is an independent project. It isn’t affiliated with or endorsed by any other authoring-tool vendor.</p>
	</div>
</section>

<section class="border-y border-ink/10 bg-white/50">
	<div class="mx-auto max-w-7xl px-5 py-20 lg:px-8">
		<h2 use:reveal class="font-display text-5xl font-bold tracking-tight">What we believe</h2>
		<ul class="mt-12 grid gap-5 md:grid-cols-2">
			{#each BELIEFS as belief, index (belief.title)}
				<li use:reveal={(index % 2) * 100} class="rounded-[1.75rem] border border-ink/10 bg-white p-8">
					<span class="font-display text-5xl font-extrabold text-zest [-webkit-text-stroke:1.5px_var(--color-ink)]">0{index + 1}</span>
					<h3 class="mt-4 font-display text-2xl font-bold">{belief.title}</h3>
					<p class="mt-2 text-ink/65">{belief.body}</p>
				</li>
			{/each}
		</ul>
	</div>
</section>

<section class="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-20 sm:flex-row sm:items-center lg:px-8">
	<p class="font-display text-4xl font-bold tracking-tight">Want to talk? We read everything.</p>
	<div class="flex gap-3">
		<a href="/contact" class="inline-flex h-12 items-center rounded-full border border-ink/20 px-6 font-semibold hover:border-ink">Contact us</a>
		<a href={APP_HOME} class="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 font-semibold text-paper hover:bg-coral">Start building <ArrowRight size={17} /></a>
	</div>
</section>
