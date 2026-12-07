<script lang="ts">
	import { page } from '$app/state';
	import Logo from '#lib/components/Logo.svelte';
	import { APP_HOME } from '#lib/paths.ts';
</script>

<svelte:head><title>{page.status} · Syllaro</title></svelte:head>

<div class="grid min-h-screen place-items-center bg-stone-50 p-6">
	<div class="max-w-md text-center">
		<Logo withName={false} />
		<p class="mt-6 text-sm font-semibold text-teal-700">{page.status}</p>
		<h1 class="mt-1 text-2xl font-bold tracking-tight text-stone-900">
			{page.status === 404 ? 'We couldn’t find that page' : 'Something went wrong'}
		</h1>
		<p class="mt-2 text-stone-600">{page.error?.message}</p>
		<div class="mt-6 flex justify-center gap-2">
			<a href={APP_HOME} class="inline-block rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700"
				>Back to your courses</a
			>
			<a href="/" class="inline-block rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-white">Home</a>
		</div>
	</div>
</div>
