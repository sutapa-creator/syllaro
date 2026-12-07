<script lang="ts">
	import { ArrowRight, Mail, Search } from '@lucide/svelte';
	import PageHero from '#lib/site/components/PageHero.svelte';
	import { HELP_ARTICLES } from '#lib/site/content.ts';

	const SECTIONS = ['Getting started', 'Building', 'Publishing', 'Account'] as const;
</script>

<svelte:head>
	<title>Help centre · Syllaro</title>
	<meta name="description" content="Short, practical guides to building, previewing and exporting courses with Syllaro." />
</svelte:head>

<PageHero eyebrow="Help centre" title="Answers in under a minute." intro="Short guides for every part of Syllaro, from your first block to your first SCORM upload.">
	<form action="/search" method="GET" class="mt-9 flex max-w-xl items-center gap-3 rounded-full border border-ink/15 bg-white py-2 pr-2 pl-5 focus-within:border-ink">
		<Search size={19} class="shrink-0 text-ink/40" />
		<label class="sr-only" for="help-search">Search help</label>
		<input id="help-search" name="q" type="search" placeholder="Try “SCORM” or “undo”" class="min-w-0 flex-1 bg-transparent text-lg outline-none" />
		<button class="rounded-full bg-ink px-5 py-2 font-semibold text-paper hover:bg-coral">Search</button>
	</form>
</PageHero>

<section class="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-2 lg:px-8">
	{#each SECTIONS as section (section)}
		<div>
			<h2 class="font-display text-3xl font-bold">{section}</h2>
			<ul class="mt-5 divide-y divide-ink/10 border-y border-ink/10">
				{#each HELP_ARTICLES.filter((article) => article.section === section) as article (article.slug)}
					<li>
						<a href="/help/{article.slug}" class="group flex items-center justify-between gap-4 py-4">
							<span>
								<span class="block font-semibold text-ink group-hover:underline group-hover:decoration-zest group-hover:decoration-4 group-hover:underline-offset-4">{article.title}</span>
								<span class="block text-sm text-ink/55">{article.summary}</span>
							</span>
							<ArrowRight size={18} class="shrink-0 text-ink/30 transition group-hover:translate-x-1 group-hover:text-ink" />
						</a>
					</li>
				{/each}
			</ul>
		</div>
	{/each}
</section>

<section class="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
	<div class="flex flex-col items-start justify-between gap-6 rounded-[1.75rem] bg-ink p-10 text-paper sm:flex-row sm:items-center">
		<div>
			<p class="font-display text-3xl font-bold">Still stuck?</p>
			<p class="mt-1 text-paper/65">Tell us what you’re trying to do and we’ll help you get there.</p>
		</div>
		<a href="/contact" class="inline-flex h-12 items-center gap-2 rounded-full bg-zest px-6 font-semibold text-ink hover:bg-white"><Mail size={17} /> Contact us</a>
	</div>
</section>
