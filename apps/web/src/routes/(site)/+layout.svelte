<script lang="ts">
	import '@fontsource-variable/bricolage-grotesque';
	import SiteHeader from '#lib/site/components/SiteHeader.svelte';
	import SiteFooter from '#lib/site/components/SiteFooter.svelte';
	import SearchDialog from '#lib/site/components/SearchDialog.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	let isSearchOpen = $state(false);
</script>

<div id="top" class="min-h-screen bg-paper text-ink antialiased selection:bg-zest selection:text-ink">
	<a href="#main" class="sr-only z-50 rounded-full bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
	<SiteHeader onSearch={() => (isSearchOpen = true)} />
	<main id="main">
		{@render children()}
	</main>
	<SiteFooter />
	<SearchDialog bind:isOpen={isSearchOpen} />
</div>
