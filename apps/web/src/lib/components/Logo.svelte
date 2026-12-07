<script lang="ts">
	import mark from '#lib/assets/favicon.svg';

	let { withName = true }: { withName?: boolean } = $props();
</script>

<span class="inline-flex items-center gap-2">
	<img src={mark} alt="" class="size-7" />
	{#if withName}<span class="text-lg font-semibold tracking-tight text-stone-900">Syllaro</span>{/if}
</span>
