<script lang="ts">
	import { ArrowUpRight } from '@lucide/svelte';
	import BlockIcon from './BlockIcon.svelte';
	import type { CourseTemplate } from '#lib/templates/index.ts';

	let { template }: { template: CourseTemplate } = $props();
</script>

<a
	href="/templates/{template.slug}"
	class="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-ink/10 bg-white p-6 transition duration-500 ease-swift hover:-translate-y-1 hover:shadow-[0_30px_60px_-25px_rgba(17,17,16,0.35)]"
>
	<span class="absolute inset-x-0 top-0 h-1.5 origin-left scale-x-[0.25] transition-transform duration-500 ease-swift group-hover:scale-x-100" style="background: {template.accent}"></span>
	<span class="flex items-center justify-between text-xs font-semibold tracking-widest text-ink/45 uppercase">
		{template.category} · {template.minutes} min
		<ArrowUpRight size={18} class="text-ink/30 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
	</span>
	<span class="mt-4 font-display text-2xl leading-tight font-bold text-ink">{template.title}</span>
	<span class="mt-2 text-ink/60">{template.tagline}</span>
	<span class="mt-auto space-y-1.5 pt-6">
		{#each template.outline as lesson, index (lesson.title)}
			<span class="flex items-center gap-2 text-sm text-ink/70">
				<span class="w-4 text-xs text-ink/35 tabular-nums">{index + 1}</span>
				<span class="min-w-0 flex-1 truncate">{lesson.title}</span>
				<span class="flex gap-1" style="color: {template.accent}">
					{#each lesson.blocks as kind, blockIndex (blockIndex)}<BlockIcon {kind} size={13} />{/each}
				</span>
			</span>
		{/each}
	</span>
</a>
