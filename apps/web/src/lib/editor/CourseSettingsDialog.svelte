<script lang="ts">
	import { X } from '@lucide/svelte';
	import { FONT_FAMILIES, HEX_COLOR_PATTERN, type FontFamily } from '@syllaro/course-schema';
	import type { EditorStore } from './editor-store.svelte.ts';

	interface Props {
		store: EditorStore;
		isOpen: boolean;
	}

	let { store, isOpen = $bindable(false) }: Props = $props();

	let dialog: HTMLDialogElement | undefined = $state();

	const SWATCHES = ['#0f766e', '#4338ca', '#be123c', '#b45309', '#334155', '#7e22ce'];
	const FONT_LABELS: Record<FontFamily, { label: string; style: string }> = {
		sans: { label: 'Modern', style: 'font-family: system-ui, sans-serif' },
		serif: { label: 'Classic', style: "font-family: 'Iowan Old Style', Georgia, serif" },
		rounded: { label: 'Friendly', style: "font-family: ui-rounded, 'SF Pro Rounded', system-ui, sans-serif" }
	};

	const theme = $derived(store.course.theme);
	const fieldClass =
		'mt-1 block rounded-md border border-stone-300 px-3 py-2 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none';

	$effect(() => {
		if (!dialog) return;
		if (isOpen && !dialog.open) dialog.showModal();
		if (!isOpen && dialog.open) dialog.close();
	});

	function setAccent(color: string) {
		if (HEX_COLOR_PATTERN.test(color)) store.dispatch({ type: 'theme/update', changes: { accentColor: color.toLowerCase() } });
	}

	function setPassingScore(value: string) {
		const score = Number.parseInt(value, 10);
		if (Number.isInteger(score) && score >= 0 && score <= 100) {
			store.dispatch({ type: 'settings/update', changes: { passingScore: score } });
		}
	}
</script>

<dialog
	bind:this={dialog}
	onclose={() => (isOpen = false)}
	class="m-auto w-full max-w-lg rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-stone-900/40"
	aria-labelledby="settings-title"
>
	<div class="flex items-center justify-between border-b border-stone-200 px-6 py-4">
		<h2 id="settings-title" class="text-lg font-semibold text-stone-900">Course settings</h2>
		<button
			type="button"
			class="inline-flex size-8 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100"
			aria-label="Close settings"
			onclick={() => (isOpen = false)}><X size={18} /></button
		>
	</div>

	<div class="space-y-6 px-6 py-5">
		<label class="block text-sm font-medium text-stone-700">
			Description
			<textarea
				class="{fieldClass} min-h-20 w-full"
				maxlength="2000"
				value={store.course.description}
				oninput={(e) => store.dispatch({ type: 'course/update', changes: { description: e.currentTarget.value } })}
			></textarea>
		</label>

		<fieldset>
			<legend class="text-sm font-medium text-stone-700">Accent color</legend>
			<div class="mt-2 flex items-center gap-2">
				{#each SWATCHES as color (color)}
					<button
						type="button"
						class="size-8 rounded-full ring-offset-2 {theme.accentColor === color ? 'ring-2 ring-stone-900' : ''}"
						style="background: {color}"
						aria-label="Use color {color}"
						aria-pressed={theme.accentColor === color}
						onclick={() => setAccent(color)}
					></button>
				{/each}
				<label class="ml-2 inline-flex items-center gap-2 text-xs text-stone-500">
					Custom
					<input type="color" class="h-8 w-10 cursor-pointer rounded border border-stone-300" value={theme.accentColor} oninput={(e) => setAccent(e.currentTarget.value)} />
				</label>
			</div>
		</fieldset>

		<fieldset>
			<legend class="text-sm font-medium text-stone-700">Font</legend>
			<div class="mt-2 grid grid-cols-3 gap-2">
				{#each FONT_FAMILIES as family (family)}
					<label
						class="cursor-pointer rounded-lg border p-3 text-center has-checked:border-teal-600 has-checked:bg-teal-50 {theme.fontFamily ===
						family
							? ''
							: 'border-stone-200 hover:border-stone-300'}"
					>
						<input
							class="sr-only"
							type="radio"
							name="font"
							value={family}
							checked={theme.fontFamily === family}
							onchange={() => store.dispatch({ type: 'theme/update', changes: { fontFamily: family } })}
						/>
						<span class="block text-xl" style={FONT_LABELS[family].style}>Aa</span>
						<span class="mt-1 block text-xs text-stone-600">{FONT_LABELS[family].label}</span>
					</label>
				{/each}
			</div>
		</fieldset>

		<label class="block text-sm font-medium text-stone-700">
			Passing score (%)
			<input
				class="{fieldClass} w-28"
				type="number"
				min="0"
				max="100"
				step="5"
				value={store.course.settings.passingScore}
				oninput={(e) => setPassingScore(e.currentTarget.value)}
			/>
			<span class="mt-1 block text-xs font-normal text-stone-500">Learners need this score across all knowledge checks to pass.</span>
		</label>
	</div>

	<div class="flex justify-end border-t border-stone-200 px-6 py-4">
		<button
			type="button"
			class="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700"
			onclick={() => (isOpen = false)}>Done</button
		>
	</div>
</dialog>
