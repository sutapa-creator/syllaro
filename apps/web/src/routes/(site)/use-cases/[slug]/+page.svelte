<script lang="ts">
	import { ArrowRight, Check, X } from '@lucide/svelte';
	import PageHero from '#lib/site/components/PageHero.svelte';
	import TemplateCard from '#lib/site/components/TemplateCard.svelte';
	import { reveal } from '#lib/site/reveal.ts';
	import { USE_CASES } from '#lib/site/content.ts';
	import { getTemplate, type CourseTemplate } from '#lib/templates/index.ts';
	import { APP_HOME } from '#lib/paths.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const useCase = $derived(data.useCase);
	const templates = $derived(useCase.templates.map((slug) => getTemplate(slug)).filter((template): template is CourseTemplate => Boolean(template)));
	const others = $derived(USE_CASES.filter((other) => other.slug !== useCase.slug));
</script>

<svelte:head>
	<title>{useCase.title} · Syllaro</title>
	<meta name="description" content={useCase.intro} />
</svelte:head>

<PageHero eyebrow={useCase.title} title={useCase.headline} intro={useCase.intro}>
	<a href={APP_HOME} class="mt-9 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 font-semibold text-paper transition hover:bg-coral">Start building free <ArrowRight size={17} /></a>
</PageHero>

<section class="mx-auto grid max-w-7xl gap-5 px-5 py-20 lg:grid-cols-[1fr_2fr] lg:px-8">
	<div use:reveal class="rounded-[1.75rem] border border-ink/10 bg-white p-8">
		<h2 class="font-display text-2xl font-bold text-ink/50">Sound familiar?</h2>
		<ul class="mt-6 space-y-4">
			{#each useCase.pains as pain (pain)}
				<li class="flex gap-3 text-ink/70"><X size={20} class="mt-0.5 shrink-0 text-coral" />{pain}</li>
			{/each}
		</ul>
	</div>
	<ul class="grid gap-5 sm:grid-cols-3">
		{#each useCase.wins as win, index (win.title)}
			<li use:reveal={index * 100} class="rounded-[1.75rem] bg-ink p-8 text-paper">
				<Check size={22} class="text-zest" />
				<h3 class="mt-6 font-display text-2xl font-bold">{win.title}</h3>
				<p class="mt-2 text-paper/65">{win.body}</p>
			</li>
		{/each}
	</ul>
</section>

{#if templates.length}
	<section class="border-t border-ink/10 bg-white/50">
		<div class="mx-auto max-w-7xl px-5 py-20 lg:px-8">
			<h2 class="font-display text-4xl font-bold tracking-tight">Start from a template</h2>
			<ul class="mt-10 grid gap-5 md:grid-cols-3">
				{#each templates as template (template.slug)}
					<li><TemplateCard {template} /></li>
				{/each}
			</ul>
		</div>
	</section>
{/if}

<section class="mx-auto max-w-7xl px-5 py-20 lg:px-8">
	<h2 class="text-xs font-semibold tracking-widest text-ink/45 uppercase">Other use cases</h2>
	<ul class="mt-5 flex flex-wrap gap-2">
		{#each others as other (other.slug)}
			<li><a href="/use-cases/{other.slug}" class="inline-block rounded-full border border-ink/15 px-4 py-2 font-medium text-ink transition hover:border-ink hover:bg-ink hover:text-paper">{other.title}</a></li>
		{/each}
	</ul>
</section>
