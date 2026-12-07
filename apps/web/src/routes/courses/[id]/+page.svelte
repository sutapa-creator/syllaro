<script lang="ts">
	import CourseEditor from '#lib/editor/CourseEditor.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

{#key data.course.id}
	<CourseEditor course={data.course} exportOptions={data.exportOptions} />
{/key}
