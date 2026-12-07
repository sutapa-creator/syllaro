<script lang="ts">
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import PageHero from '#lib/site/components/PageHero.svelte';
	import TemplateCard from '#lib/site/components/TemplateCard.svelte';
	import { TEMPLATES } from '#lib/templates/index.ts';

	const CATEGORIES = ['All', ...new Set(TEMPLATES.map((template) => template.category))];
	let category = $state('All');
	const shown = $derived(category === 'All' ? TEMPLATES : TEMPLATES.filter((template) => template.category === category));
</script>

<svelte:head>
	<title>Course templates · Syllaro</title>
	<meta name="description" content="Finished, ready-to-edit online course templates for onboarding, compliance, customer education, classrooms and sales." />
</svelte:head>

<PageHero eyebrow="Templates" title="Finished courses. Make them yours in minutes." intro="Every template is a complete course with real content, real questions and a theme. Preview it, download it, or open it in the builder and change whatever you like." />

<section class="mx-auto max-w-7xl px-5 py-16 lg:px-8">
	<div class="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
		{#each CATEGORIES as option (option)}
			<button
				type="button"
				aria-pressed={category === option}
				class="rounded-full border px-4 py-2 text-sm font-semibold transition {category === option ? 'border-ink bg-ink text-paper' : 'border-ink/15 text-ink/70 hover:border-ink'}"
				onclick={() => (category = option)}>{option}</button
			>
		{/each}
	</div>
	<ul class="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
		{#each shown as template (template.slug)}
			<li animate:flip={{ duration: 400 }} in:fade={{ duration: 250 }}><TemplateCard {template} /></li>
		{/each}
	</ul>
</section>
