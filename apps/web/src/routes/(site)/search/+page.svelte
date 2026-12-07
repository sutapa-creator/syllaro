<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { ArrowRight, Search } from '@lucide/svelte';
	import { searchSite } from '#lib/site/search.ts';

	let query = $state(page.url.searchParams.get('q') ?? '');
	const results = $derived(searchSite(query, undefined, 30));
</script>

<svelte:head>
	<title>{query ? `“${query}” · ` : ''}Search · Syllaro</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="mx-auto max-w-3xl px-5 pt-16 pb-24">
	<h1 class="font-display text-5xl font-extrabold tracking-tight">Search</h1>
	<form
		method="GET"
		class="mt-8 flex items-center gap-3 rounded-full border border-ink/15 bg-white py-2 pr-2 pl-5 focus-within:border-ink"
		onsubmit={(event) => {
			event.preventDefault();
			void goto(`/search?q=${encodeURIComponent(query)}`, { replace: true, reset: false });
		}}
	>
		<Search size={19} class="shrink-0 text-ink/40" />
		<label class="sr-only" for="site-search">Search the site</label>
		<!-- svelte-ignore a11y_autofocus -->
		<input id="site-search" name="q" type="search" bind:value={query} autofocus placeholder="Templates, features, help…" class="min-w-0 flex-1 bg-transparent text-lg outline-none" />
		<button class="rounded-full bg-ink px-5 py-2 font-semibold text-paper hover:bg-coral">Search</button>
	</form>

	{#if query.trim()}
		<p class="mt-8 text-sm text-ink/50" aria-live="polite">{results.length} {results.length === 1 ? 'result' : 'results'}</p>
		<ul class="mt-3 divide-y divide-ink/10 border-y border-ink/10">
			{#each results as entry (entry.href)}
				<li>
					<a href={entry.href} class="group flex items-center gap-4 py-4">
						<span class="w-20 shrink-0 text-xs font-semibold tracking-wide text-coral uppercase">{entry.kind}</span>
						<span class="min-w-0 flex-1">
							<span class="block font-semibold text-ink group-hover:underline">{entry.title}</span>
							<span class="block text-sm text-ink/55">{entry.description}</span>
						</span>
						<ArrowRight size={17} class="shrink-0 text-ink/30" />
					</a>
				</li>
			{:else}
				<li class="py-6 text-ink/60">Nothing matches. Try a feature like “quiz” or “SCORM”, or <a class="font-semibold underline" href="/contact">ask us</a>.</li>
			{/each}
		</ul>
	{/if}
</section>
