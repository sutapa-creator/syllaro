<script lang="ts">
	import { CoursePlayer, createNoopTracker } from '@syllaro/player';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.title} · Syllaro demo</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#key data.course.id}
	<CoursePlayer course={data.course} tracker={createNoopTracker()} />
{/key}
