<script lang="ts">
	import { ArrowLeft, Download, Wand } from '@lucide/svelte';
	import BlockIcon from '#lib/site/components/BlockIcon.svelte';
	import TemplateCard from '#lib/site/components/TemplateCard.svelte';
	import { BLOCK_LABELS } from '#lib/site/blocks.ts';
	import { getUseCase } from '#lib/site/content.ts';
	import { newFromTemplatePath } from '#lib/paths.ts';
	import { TEMPLATES } from '#lib/templates/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const template = $derived(data.template);
	const others = $derived(TEMPLATES.filter((other) => other.slug !== template.slug).slice(0, 3));
	const blockCount = $derived(template.outline.reduce((total, lesson) => total + lesson.blocks.length, 0));
</script>

<svelte:head>
	<title>{template.title} template · Syllaro</title>
	<meta name="description" content={template.description} />
</svelte:head>

<section class="border-b border-ink/10">
	<div class="mx-auto grid max-w-7xl gap-12 px-5 pt-12 pb-20 lg:grid-cols-[1fr_1.15fr] lg:px-8">
		<div>
			<a href="/templates" class="inline-flex items-center gap-1 text-sm font-medium text-ink/60 hover:text-ink"><ArrowLeft size={15} /> All templates</a>
			<p class="mt-8 text-sm font-semibold tracking-widest uppercase" style="color: {template.accent}">{template.category} · {template.minutes} minutes</p>
			<h1 class="mt-3 font-display text-6xl leading-[0.92] font-extrabold tracking-tight text-ink">{template.title}</h1>
			<p class="mt-5 text-xl text-ink/70">{template.tagline}</p>
			<p class="mt-4 leading-relaxed text-ink/60">{template.description}</p>

			<div class="mt-8 flex flex-wrap gap-3">
				<a href={newFromTemplatePath(template.slug)} class="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 font-semibold text-paper transition hover:bg-coral">
					<Wand size={17} /> Use this template
				</a>
				<a href="/templates/{template.slug}/download/scorm12" download class="inline-flex h-12 items-center gap-2 rounded-full border border-ink/20 px-5 font-semibold text-ink hover:border-ink">
					<Download size={16} /> SCORM 1.2
				</a>
				<a href="/templates/{template.slug}/download/web" download class="inline-flex h-12 items-center gap-2 rounded-full border border-ink/20 px-5 font-semibold text-ink hover:border-ink">
					<Download size={16} /> Website
				</a>
			</div>

			<h2 class="mt-12 text-xs font-semibold tracking-widest text-ink/45 uppercase">What’s inside · {template.outline.length} lessons, {blockCount} blocks</h2>
			<ol class="mt-4 space-y-3">
				{#each template.outline as lesson, index (lesson.title)}
					<li class="rounded-2xl border border-ink/10 bg-white p-4">
						<p class="font-semibold text-ink"><span class="mr-2 text-ink/35 tabular-nums">{index + 1}</span>{lesson.title}</p>
						<ul class="mt-2 flex flex-wrap gap-1.5">
							{#each lesson.blocks as kind, blockIndex (blockIndex)}
								<li class="inline-flex items-center gap-1 rounded-full bg-paper px-2.5 py-1 text-xs font-medium text-ink/70"><BlockIcon {kind} size={12} /> {BLOCK_LABELS[kind]}</li>
							{/each}
						</ul>
					</li>
				{/each}
			</ol>
			{#if template.useCases.length}
				<p class="mt-8 text-sm text-ink/60">
					Made for
					{#each template.useCases as slug, index (slug)}{#if index > 0}{index === template.useCases.length - 1 ? ' and ' : ', '}{/if}<a class="font-semibold text-ink underline decoration-zest decoration-4 underline-offset-4" href="/use-cases/{slug}">{getUseCase(slug)?.title.toLowerCase()}</a>{/each}.
				</p>
			{/if}
		</div>

		<div class="lg:sticky lg:top-24 lg:self-start">
			<div class="overflow-hidden rounded-[1.75rem] border-[6px] border-ink bg-stone-50 shadow-[0_40px_100px_-30px_rgba(17,17,16,0.5)]">
				<div class="flex items-center gap-2 bg-ink px-4 pb-2 text-xs text-paper/60">
					<span class="size-2 rounded-full bg-coral"></span><span class="size-2 rounded-full bg-amber-400"></span><span class="size-2 rounded-full bg-emerald-400"></span>
					<span class="ml-2">Live preview · try it</span>
				</div>
				<iframe title="{template.title} preview" src="/demo/{template.slug}" class="h-[38rem] w-full bg-stone-50"></iframe>
			</div>
		</div>
	</div>
</section>

<section class="mx-auto max-w-7xl px-5 py-20 lg:px-8">
	<h2 class="font-display text-4xl font-bold tracking-tight">More templates</h2>
	<ul class="mt-10 grid gap-5 md:grid-cols-3">
		{#each others as other (other.slug)}
			<li><TemplateCard template={other} /></li>
		{/each}
	</ul>
</section>
