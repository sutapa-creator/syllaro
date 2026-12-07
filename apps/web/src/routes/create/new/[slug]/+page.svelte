<script lang="ts">
	import { enhance } from '$app/forms';
	import { ChevronLeft, Wand } from '@lucide/svelte';
	import Logo from '#lib/components/Logo.svelte';
	import { APP_HOME } from '#lib/paths.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let isCreating = $state(false);
</script>

<svelte:head><title>New course from {data.template.title} · Syllaro</title></svelte:head>

<div class="grid min-h-screen place-items-center bg-stone-50 p-6">
	<div class="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
		<Logo />
		<p class="mt-8 text-sm font-semibold" style="color: {data.template.accent}">{data.template.category} template</p>
		<h1 class="mt-1 text-2xl font-bold tracking-tight text-stone-900">{data.template.title}</h1>
		<p class="mt-2 text-stone-600">{data.template.description}</p>
		<p class="mt-4 text-sm text-stone-500">
			We’ll add a copy to your courses. Change anything you like; the template stays as it is.
		</p>
		<form
			method="POST"
			class="mt-6"
			use:enhance={() => {
				isCreating = true;
				return async ({ update }) => {
					await update();
					isCreating = false;
				};
			}}
		>
			<button class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50" disabled={isCreating}>
				<Wand size={16} /> Create my copy
			</button>
		</form>
		<a href={APP_HOME} class="mt-4 inline-flex items-center gap-1 text-sm text-stone-600 hover:text-stone-900"><ChevronLeft size={14} /> Back to your courses</a>
	</div>
</div>
