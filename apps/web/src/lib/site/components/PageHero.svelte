<script lang="ts">
	import type { Snippet } from 'svelte';

	let { eyebrow, title, intro, children }: { eyebrow: string; title: string; intro?: string; children?: Snippet } = $props();
</script>

<section class="relative overflow-hidden border-b border-ink/10">
	<div aria-hidden="true" class="pointer-events-none absolute -top-48 -right-32 size-[32rem] rounded-full bg-zest/40 blur-[120px]"></div>
	<div class="relative mx-auto max-w-7xl px-5 pt-20 pb-16 lg:px-8 lg:pt-28">
		<p class="text-sm font-semibold tracking-widest text-coral uppercase">{eyebrow}</p>
		<h1 class="mt-4 max-w-4xl font-display text-[clamp(2.75rem,6vw,5.25rem)] leading-[0.92] font-extrabold tracking-[-0.03em] text-ink">{title}</h1>
		{#if intro}<p class="mt-6 max-w-2xl text-xl leading-relaxed text-ink/65">{intro}</p>{/if}
		{@render children?.()}
	</div>
</section>
