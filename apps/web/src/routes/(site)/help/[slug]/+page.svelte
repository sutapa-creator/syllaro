<script lang="ts">
	import { ArrowLeft, ArrowRight } from '@lucide/svelte';
	import { HELP_ARTICLES } from '#lib/site/content.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const article = $derived(data.article);
	const related = $derived(HELP_ARTICLES.filter((other) => other.section === article.section && other.slug !== article.slug).slice(0, 3));
</script>

<svelte:head>
	<title>{article.title} · Syllaro help</title>
	<meta name="description" content={article.summary} />
</svelte:head>

<article class="mx-auto max-w-3xl px-5 pt-14 pb-20">
	<a href="/help" class="inline-flex items-center gap-1 text-sm font-medium text-ink/60 hover:text-ink"><ArrowLeft size={15} /> Help centre</a>
	<p class="mt-10 text-sm font-semibold tracking-widest text-coral uppercase">{article.section}</p>
	<h1 class="mt-3 font-display text-5xl leading-[0.95] font-extrabold tracking-tight">{article.title}</h1>
	<p class="mt-4 text-xl text-ink/60">{article.summary}</p>
	<!-- Article bodies are written in lib/site/content.ts, never user input. -->
	<div class="help-body mt-10 text-lg leading-relaxed text-ink/80">{@html article.html}</div>

	{#if related.length}
		<aside class="mt-16 border-t border-ink/10 pt-8">
			<h2 class="text-xs font-semibold tracking-widest text-ink/45 uppercase">Related</h2>
			<ul class="mt-4 space-y-2">
				{#each related as other (other.slug)}
					<li><a href="/help/{other.slug}" class="inline-flex items-center gap-2 font-semibold text-ink hover:underline">{other.title} <ArrowRight size={15} /></a></li>
				{/each}
			</ul>
		</aside>
	{/if}
</article>

<style>
	.help-body :global(ol),
	.help-body :global(ul) {
		margin: 1rem 0;
		padding-left: 1.5rem;
		list-style: decimal;
	}
	.help-body :global(li) {
		margin: 0.6rem 0;
		padding-left: 0.25rem;
	}
	.help-body :global(p) {
		margin: 1rem 0;
	}
	.help-body :global(a) {
		font-weight: 600;
		text-decoration: underline;
		text-decoration-color: var(--color-zest);
		text-decoration-thickness: 4px;
		text-underline-offset: 4px;
	}
	.help-body :global(dt) {
		margin-top: 1.25rem;
		font-family: var(--font-display);
		font-size: 1.35rem;
		font-weight: 700;
		color: var(--color-ink);
	}
	.help-body :global(kbd),
	.help-body :global(code) {
		border: 1px solid rgb(17 17 16 / 0.15);
		border-radius: 0.35rem;
		background: white;
		padding: 0.05rem 0.4rem;
		font-size: 0.9em;
	}
</style>
