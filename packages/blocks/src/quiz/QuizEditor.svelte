<script lang="ts">
	import { CircleCheckBig } from '@lucide/svelte';
	import type { BlockEditorProps } from '../types';
	import { createQuizChoice, MAX_QUIZ_ATTEMPTS, type QuizChoice, type QuizData } from './definition';
	import ItemList from '../editor/ItemList.svelte';
	import { ICON_BUTTON_CLASS, INPUT_CLASS, LABEL_CLASS, TEXTAREA_CLASS } from '../editor/styles';

	let { data, onChange }: BlockEditorProps<QuizData> = $props();

	/** If the correct choice was removed, fall back to the first remaining one. */
	function changeChoices(choices: QuizChoice[]) {
		const stillThere = choices.some((choice) => choice.id === data.correctChoiceId);
		onChange({ ...data, choices, correctChoiceId: stillThere ? data.correctChoiceId : (choices[0]?.id ?? '') });
	}
</script>

<div class="space-y-4">
	<label class={LABEL_CLASS}>
		Question
		<textarea class={TEXTAREA_CLASS} value={data.question} oninput={(e) => onChange({ ...data, question: e.currentTarget.value })}
		></textarea>
	</label>

	<div>
		<p class="{LABEL_CLASS} mb-2">Choices <span class="font-normal text-stone-400">(mark the correct one)</span></p>
		<ItemList items={data.choices} onChange={changeChoices} createItem={() => createQuizChoice()} itemLabel="Choice" minItems={2} maxItems={8}>
			{#snippet actions(choice)}
				{@const isCorrect = choice.id === data.correctChoiceId}
				<button
					type="button"
					class="{ICON_BUTTON_CLASS} {isCorrect ? 'bg-teal-100 text-teal-800 hover:bg-teal-100 hover:text-teal-800' : ''}"
					aria-label={isCorrect ? 'Correct answer' : 'Mark as correct answer'}
					aria-pressed={isCorrect}
					title={isCorrect ? 'Correct answer' : 'Mark as correct'}
					onclick={() => onChange({ ...data, correctChoiceId: choice.id })}><CircleCheckBig size={14} /></button
				>
			{/snippet}
			{#snippet item(choice, update)}
				<input
					class={INPUT_CLASS}
					aria-label="Choice text"
					value={choice.text}
					oninput={(e) => update({ text: e.currentTarget.value })}
				/>
			{/snippet}
		</ItemList>
	</div>

	<label class="{LABEL_CLASS} max-w-56">
		Attempts allowed
		<select
			class={INPUT_CLASS}
			value={String(data.maxAttempts)}
			onchange={(e) => onChange({ ...data, maxAttempts: Number(e.currentTarget.value) })}
		>
			<option value="0">Unlimited</option>
			{#each Array.from({ length: MAX_QUIZ_ATTEMPTS }, (_, i) => i + 1) as count (count)}
				<option value={String(count)}>{count}</option>
			{/each}
		</select>
	</label>

	<div class="grid gap-3 sm:grid-cols-2">
		<label class={LABEL_CLASS}>
			Feedback when correct
			<textarea
				class={TEXTAREA_CLASS}
				value={data.feedbackCorrect}
				oninput={(e) => onChange({ ...data, feedbackCorrect: e.currentTarget.value })}
			></textarea>
		</label>
		<label class={LABEL_CLASS}>
			Feedback when incorrect
			<textarea
				class={TEXTAREA_CLASS}
				value={data.feedbackIncorrect}
				oninput={(e) => onChange({ ...data, feedbackIncorrect: e.currentTarget.value })}
			></textarea>
		</label>
	</div>
</div>
