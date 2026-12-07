<script lang="ts">
	import { page } from '$app/state';
	import Logo from '#lib/components/Logo.svelte';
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
		<a href="/" class="mt-6 inline-block rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700"
			>Back to your courses</a
		>
	</div>
</div>
