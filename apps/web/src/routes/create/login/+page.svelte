<script lang="ts">
	import { enhance } from '$app/forms';
	import Logo from '#lib/components/Logo.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let isWorking = $state(false);
	const fieldClass =
		'mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm shadow-xs focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none';
</script>

<svelte:head><title>Sign in · Syllaro</title></svelte:head>

<div class="grid min-h-screen place-items-center bg-stone-50 p-6">
	<div class="w-full max-w-sm">
		<Logo />
		<h1 class="mt-8 text-2xl font-bold tracking-tight text-stone-900">Sign in to Syllaro</h1>
		<p class="mt-1 text-sm text-stone-600">New here? Enter an email and password, then choose Create account.</p>

		{#if data.confirmFailed}
			<p class="mt-6 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-900" role="alert">
				That confirmation link didn’t work. It may have expired; sign in, or create the account again.
			</p>
		{/if}
		{#if form && 'sent' in form && form.sent}
			<p class="mt-6 rounded-lg bg-teal-50 px-4 py-3 text-sm text-teal-900" role="status">
				Check {form.email} for a link to confirm your account, then sign in.
			</p>
		{/if}
		{#if form && 'message' in form && form.message}
			<p class="mt-6 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-800" role="alert">{form.message}</p>
		{/if}

		<form
			method="POST"
			action="?/signIn"
			class="mt-6 space-y-4"
			use:enhance={() => {
				isWorking = true;
				return async ({ update }) => {
					await update();
					isWorking = false;
				};
			}}
		>
			<input type="hidden" name="redirectTo" value={data.redirectTo} />
			<label class="block text-sm font-medium text-stone-700">
				Email
				<input class={fieldClass} type="email" name="email" autocomplete="email" required value={form?.email ?? ''} />
			</label>
			<label class="block text-sm font-medium text-stone-700">
				Password
				<input class={fieldClass} type="password" name="password" autocomplete="current-password" required minlength="8" />
			</label>
			<div class="flex gap-2 pt-2">
				<button
					class="flex-1 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50"
					disabled={isWorking}>Sign in</button
				>
				<button
					class="flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
					formaction="?/signUp"
					disabled={isWorking}>Create account</button
				>
			</div>
		</form>
	</div>
</div>
