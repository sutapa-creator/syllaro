<script lang="ts">
	import { Monitor, Smartphone } from '@lucide/svelte';
	import { TEMPLATES } from '#lib/templates/index.ts';

	/** The real course player, running a real template inside a frame so it scrolls on its own. */
	let slug = $state('spot-the-phish');
	let device: 'desktop' | 'phone' = $state('desktop');
	const choices = TEMPLATES.slice(0, 4);
</script>

<div class="flex flex-col items-center">
	<div class="flex flex-wrap items-center justify-center gap-2">
		<div class="flex flex-wrap justify-center gap-1 rounded-full bg-paper/10 p-1">
			{#each choices as template (template.slug)}
				<button
					type="button"
					aria-pressed={slug === template.slug}
					class="rounded-full px-3.5 py-1.5 text-sm font-medium transition {slug === template.slug ? 'bg-zest text-ink' : 'text-paper/70 hover:text-paper'}"
					onclick={() => (slug = template.slug)}>{template.title}</button
				>
			{/each}
		</div>
		<div class="flex gap-1 rounded-full bg-paper/10 p-1">
			<button type="button" aria-label="Desktop view" aria-pressed={device === 'desktop'} class="grid size-8 place-items-center rounded-full {device === 'desktop' ? 'bg-paper text-ink' : 'text-paper/70'}" onclick={() => (device = 'desktop')}><Monitor size={16} /></button>
			<button type="button" aria-label="Phone view" aria-pressed={device === 'phone'} class="grid size-8 place-items-center rounded-full {device === 'phone' ? 'bg-paper text-ink' : 'text-paper/70'}" onclick={() => (device = 'phone')}><Smartphone size={16} /></button>
		</div>
	</div>

	<div
		class="mt-8 overflow-hidden border-paper/20 bg-stone-50 shadow-[0_40px_120px_-30px_rgba(217,255,74,0.35)] transition-all duration-700 ease-swift {device === 'desktop'
			? 'h-[36rem] w-full rounded-2xl border-[6px]'
			: 'h-[40rem] w-[22rem] rounded-[2.6rem] border-[12px]'}"
	>
		<iframe title="Syllaro course player demo" src="/demo/{slug}" loading="lazy" class="size-full bg-stone-50"></iframe>
	</div>
	<p class="mt-4 text-sm text-paper/50">This is the real player, not a video. Click through, answer the questions, see your score.</p>
</div>
