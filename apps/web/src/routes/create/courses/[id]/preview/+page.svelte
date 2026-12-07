<script lang="ts">
	import { ChevronLeft, RotateCcw } from '@lucide/svelte';
	import { CoursePlayer, createNoopTracker } from '@syllaro/player';
	import type { PageProps } from './$types';
	import { coursePath } from '#lib/paths.ts';

	let { data }: PageProps = $props();

	let run = $state(0);
</script>

<svelte:head><title>Preview: {data.course.title} · Syllaro</title></svelte:head>

<div class="flex items-center gap-3 bg-stone-900 px-4 py-2 text-sm text-stone-200">
	<a href={coursePath(data.course.id)} class="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-white/10">
		<ChevronLeft size={16} /> Back to editor
	</a>
	<span class="hidden text-stone-400 sm:inline">Preview · progress isn’t saved here</span>
	<button type="button" class="ml-auto inline-flex items-center gap-1.5 rounded-md px-2 py-1 hover:bg-white/10" onclick={() => run++}>
		<RotateCcw size={14} /> Restart
	</button>
</div>

{#key run}
	<CoursePlayer
		course={data.course}
		tracker={createNoopTracker()}
		assetBase="/api/courses/{encodeURIComponent(data.course.id)}/assets/"
	/>
{/key}
