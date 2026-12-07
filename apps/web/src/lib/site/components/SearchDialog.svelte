<script lang="ts">
	import { goto } from '$app/navigation';
	import { ArrowRight, CornerDownLeft, Search, X } from '@lucide/svelte';
	import { SEARCH_INDEX, searchSite, type SearchEntry } from '#lib/site/search.ts';

	let { isOpen = $bindable(false) }: { isOpen: boolean } = $props();

	let dialog: HTMLDialogElement | undefined = $state();
	let input: HTMLInputElement | undefined = $state();
	let query = $state('');
	let selected = $state(0);

	const SUGGESTED = ['/create', '/templates', '/help/export-to-your-lms', '/features#quizzes', '/contact'];
	const suggestions = SUGGESTED.map((href) => SEARCH_INDEX.find((entry) => entry.href === href)).filter(
		(entry): entry is SearchEntry => Boolean(entry)
	);

	const results = $derived(query.trim() ? searchSite(query) : suggestions);

	$effect(() => {
		if (!dialog) return;
		if (isOpen && !dialog.open) {
			dialog.showModal();
			query = '';
			selected = 0;
			input?.focus();
		} else if (!isOpen && dialog.open) {
			dialog.close();
		}
	});

	// Keep the highlighted row inside the list as results change.
	$effect(() => {
		void results;
		selected = 0;
	});

	function choose(entry: SearchEntry | undefined) {
		if (!entry) return;
		isOpen = false;
		void goto(entry.href);
	}

	function onKeydown(event: KeyboardEvent) {
		// A search field's own Escape only clears the text; here it should close the dialog.
		if (event.key === 'Escape') {
			event.preventDefault();
			isOpen = false;
		} else if (event.key === 'ArrowDown') {
			event.preventDefault();
			selected = (selected + 1) % Math.max(results.length, 1);
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			selected = (selected - 1 + results.length) % Math.max(results.length, 1);
		}
	}

	function onWindowKeydown(event: KeyboardEvent) {
		const isTyping = event.target instanceof HTMLElement && (event.target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName));
		if ((event.key === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !isTyping)) {
			event.preventDefault();
			isOpen = true;
		}
	}
</script>

<svelte:window onkeydown={onWindowKeydown} />

<dialog
	bind:this={dialog}
	aria-label="Search the site"
	class="search-dialog m-0 mx-auto mt-[12vh] w-[min(640px,calc(100vw-2rem))] max-w-none overflow-hidden rounded-2xl border border-ink/10 bg-white p-0 shadow-[0_40px_120px_-20px_rgba(17,17,16,0.5)]"
	onclose={() => (isOpen = false)}
	onclick={(event) => {
		if (event.target === dialog) isOpen = false;
	}}
>
	<form
		method="GET"
		action="/search"
		onsubmit={(event) => {
			event.preventDefault();
			if (results[selected]) choose(results[selected]);
			else {
				isOpen = false;
				void goto(`/search?q=${encodeURIComponent(query)}`);
			}
		}}
	>
		<div class="flex items-center gap-3 border-b border-ink/10 px-5">
			<Search size={20} class="shrink-0 text-ink/40" />
			<input
				bind:this={input}
				bind:value={query}
				onkeydown={onKeydown}
				name="q"
				type="search"
				autocomplete="off"
				placeholder="Search templates, features, help…"
				aria-label="Search"
				aria-controls="search-results"
				aria-activedescendant={results[selected] ? `search-result-${selected}` : undefined}
				class="h-16 w-full bg-transparent text-lg text-ink outline-none placeholder:text-ink/35"
			/>
			<button type="button" class="grid size-8 shrink-0 place-items-center rounded-full text-ink/50 hover:bg-ink/5" aria-label="Close search" onclick={() => (isOpen = false)}>
				<X size={18} />
			</button>
		</div>
	</form>

	<div class="max-h-[50vh] overflow-y-auto p-2">
		<p class="px-3 pt-2 pb-1 text-xs font-semibold tracking-widest text-ink/40 uppercase">
			{query.trim() ? (results.length ? 'Results' : 'No matches') : 'Popular'}
		</p>
		{#if results.length === 0}
			<p class="px-3 pb-4 text-sm text-ink/60">
				Nothing matches “{query}”. Try a feature like <em>quiz</em> or <em>SCORM</em>, or <a class="underline" href="/contact" onclick={() => (isOpen = false)}>ask us</a>.
			</p>
		{/if}
		<ul id="search-results" role="listbox" aria-label="Search results">
			{#each results as entry, index (entry.href)}
				<li id="search-result-{index}" role="option" aria-selected={index === selected}>
					<a
						href={entry.href}
						onclick={() => (isOpen = false)}
						onpointermove={() => (selected = index)}
						class="flex items-center gap-4 rounded-xl px-3 py-3 {index === selected ? 'bg-paper' : ''}"
					>
						<span class="w-20 shrink-0 text-xs font-semibold tracking-wide text-coral uppercase">{entry.kind}</span>
						<span class="min-w-0 flex-1">
							<span class="block truncate font-medium text-ink">{entry.title}</span>
							<span class="block truncate text-sm text-ink/55">{entry.description}</span>
						</span>
						{#if index === selected}<CornerDownLeft size={16} class="shrink-0 text-ink/40" />{:else}<ArrowRight size={16} class="shrink-0 text-ink/20" />{/if}
					</a>
				</li>
			{/each}
		</ul>
	</div>
	<p class="flex gap-4 border-t border-ink/10 px-5 py-3 text-xs text-ink/45">
		<span><kbd class="font-sans">↑</kbd> <kbd class="font-sans">↓</kbd> to move</span>
		<span><kbd class="font-sans">Enter</kbd> to open</span>
		<span><kbd class="font-sans">Esc</kbd> to close</span>
	</p>
</dialog>

<style>
	.search-dialog[open] {
		animation: search-in 280ms var(--ease-swift);
	}
	.search-dialog::backdrop {
		background: rgb(17 17 16 / 0.45);
		backdrop-filter: blur(6px);
		animation: fade-in 280ms ease-out;
	}
	@keyframes search-in {
		from {
			opacity: 0;
			transform: translateY(-12px) scale(0.98);
		}
	}
	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}
</style>
