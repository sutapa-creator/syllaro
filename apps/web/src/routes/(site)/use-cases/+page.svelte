<script lang="ts">
	import { ArrowRight, Briefcase, School, ShieldCheck, Sparkles, TrendingUp, Users } from '@lucide/svelte';
	import PageHero from '#lib/site/components/PageHero.svelte';
	import { reveal } from '#lib/site/reveal.ts';
	import { USE_CASES } from '#lib/site/content.ts';

	const ICONS = { briefcase: Briefcase, shield: ShieldCheck, users: Users, trending: TrendingUp, school: School, sparkles: Sparkles };
</script>

<svelte:head>
	<title>Use cases · Syllaro</title>
	<meta name="description" content="How teams use Syllaro for onboarding, compliance, customer education, sales enablement, classrooms and independent courses." />
</svelte:head>

<PageHero eyebrow="Use cases" title="Whatever you teach, ship it this week." intro="Six ways people use Syllaro today. Each one comes with a template you can open and change." />

<section class="mx-auto max-w-7xl px-5 py-16 lg:px-8">
	<ul class="grid gap-5 md:grid-cols-2">
		{#each USE_CASES as useCase, index (useCase.slug)}
			{@const Icon = ICONS[useCase.icon]}
			<li use:reveal={(index % 2) * 100}>
				<a href="/use-cases/{useCase.slug}" class="group flex h-full flex-col rounded-[1.75rem] border border-ink/10 bg-white p-8 transition duration-500 ease-swift hover:-translate-y-1 hover:border-ink">
					<span class="grid size-12 place-items-center rounded-2xl bg-ink text-zest"><Icon size={22} /></span>
					<span class="mt-8 text-sm font-semibold tracking-widest text-coral uppercase">{useCase.title}</span>
					<span class="mt-2 font-display text-3xl leading-tight font-bold text-ink">{useCase.headline}</span>
					<span class="mt-3 text-ink/60">{useCase.intro}</span>
					<span class="mt-6 inline-flex items-center gap-1 font-semibold text-ink">Read more <ArrowRight size={16} class="transition-transform group-hover:translate-x-1" /></span>
				</a>
			</li>
		{/each}
	</ul>
</section>
