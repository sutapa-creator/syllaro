<script lang="ts">
	import { enhance } from '$app/forms';
	import { fly } from 'svelte/transition';
	import { BookOpen, Check, Mail, Send } from '@lucide/svelte';
	import PageHero from '#lib/site/components/PageHero.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let isSending = $state(false);
	const field = 'mt-2 block w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-lg outline-none transition focus:border-ink focus:ring-4 focus:ring-zest/60';
	const value = (key: 'name' | 'email' | 'message' | 'topic') => (form && key in form ? String(form[key as keyof typeof form] ?? '') : '');
</script>

<svelte:head>
	<title>Contact · Syllaro</title>
	<meta name="description" content="Questions, feedback, bug reports or partnerships: get in touch with the Syllaro team." />
</svelte:head>

<PageHero eyebrow="Contact" title="Say hello. We answer like humans." intro="Questions, feedback, a bug, a big idea. Tell us what’s on your mind and we’ll get back to you." />

<section class="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-[1.4fr_1fr] lg:px-8">
	{#if form && 'sent' in form && form.sent}
		<div in:fly={{ y: 16 }} class="rounded-[1.75rem] bg-ink p-10 text-paper" role="status">
			<span class="grid size-12 place-items-center rounded-full bg-zest text-ink"><Check size={24} /></span>
			<p class="mt-6 font-display text-4xl font-bold">Got it. Thank you.</p>
			<p class="mt-3 text-lg text-paper/65">Your message is with us. We reply to the email you gave us.</p>
		</div>
	{:else}
		<form
			method="POST"
			class="space-y-5"
			use:enhance={() => {
				isSending = true;
				return async ({ update }) => {
					await update({ reset: false });
					isSending = false;
				};
			}}
		>
			{#if form && 'error' in form && form.error}
				<p class="rounded-2xl bg-coral/15 px-5 py-3 font-medium text-ink" role="alert">{form.error}</p>
			{/if}
			<div class="grid gap-5 sm:grid-cols-2">
				<label class="block font-semibold">Your name<input class={field} name="name" autocomplete="name" required maxlength="200" value={value('name')} /></label>
				<label class="block font-semibold">Email<input class={field} name="email" type="email" autocomplete="email" required value={value('email')} /></label>
			</div>
			<fieldset>
				<legend class="font-semibold">What’s it about?</legend>
				<div class="mt-2 flex flex-wrap gap-2">
					{#each data.topics as topic, index (topic)}
						<label class="cursor-pointer">
							<input class="peer sr-only" type="radio" name="topic" value={topic} checked={value('topic') ? value('topic') === topic : index === 0} />
							<span class="inline-block rounded-full border border-ink/15 px-4 py-2 font-medium transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:ring-4 peer-focus-visible:ring-zest">{topic}</span>
						</label>
					{/each}
				</div>
			</fieldset>
			<label class="block font-semibold">Message<textarea class="{field} min-h-44" name="message" required minlength="10" maxlength="5000">{value('message')}</textarea></label>
			<label class="hidden" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off" /></label>
			<button class="inline-flex h-14 items-center gap-2 rounded-full bg-ink px-7 text-lg font-semibold text-paper transition hover:bg-coral disabled:opacity-50" disabled={isSending}>
				<Send size={18} /> {isSending ? 'Sending…' : 'Send message'}
			</button>
		</form>
	{/if}

	<aside class="space-y-4">
		<a href="/help" class="group block rounded-[1.75rem] border border-ink/10 bg-white p-7 transition hover:border-ink">
			<BookOpen size={22} class="text-coral" />
			<p class="mt-4 font-display text-2xl font-bold">Need an answer now?</p>
			<p class="mt-1 text-ink/60">The help centre covers building, previewing and exporting step by step.</p>
		</a>
		{#if data.contactEmail}
			<a href="mailto:{data.contactEmail}" class="block rounded-[1.75rem] border border-ink/10 bg-white p-7 transition hover:border-ink">
				<Mail size={22} class="text-coral" />
				<p class="mt-4 font-display text-2xl font-bold">Prefer email?</p>
				<p class="mt-1 text-ink/60">{data.contactEmail}</p>
			</a>
		{/if}
	</aside>
</section>
