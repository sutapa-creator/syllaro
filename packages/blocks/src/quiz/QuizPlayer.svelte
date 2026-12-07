<script lang="ts">
	import type { BlockPlayerProps } from '../types';
	import type { QuizData } from './definition';

	let { data, blockId, priorResult, attemptsUsed, onInteraction }: BlockPlayerProps<QuizData> = $props();

	let selected: string | null = $state(null);
	let submitted = $state(false);

	const isCorrect = $derived(selected === data.correctChoiceId);
	const isLimited = $derived(data.maxAttempts > 0);
	const attemptsLeft = $derived(isLimited ? Math.max(0, data.maxAttempts - attemptsUsed) : Infinity);
	/** Out of attempts with an answer on record (e.g. after resuming): the question is closed. */
	const isLocked = $derived(!submitted && priorResult !== null && attemptsLeft === 0);
	// The right answer is only shown once it can no longer be used to game the score.
	const revealAnswer = $derived(submitted && (isCorrect || attemptsLeft === 0));

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!selected || isLocked) return;
		submitted = true;
		onInteraction({ kind: 'answered', correct: isCorrect });
	}

	function retry() {
		if (attemptsLeft === 0) return;
		selected = null;
		submitted = false;
		onInteraction({ kind: 'cleared' });
	}

	const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
</script>

<form class="syllaro-quiz" onsubmit={submit}>
	<fieldset disabled={submitted || isLocked}>
		<legend>{data.question}</legend>
		{#each data.choices as choice (choice.id)}
			<label
				class="choice"
				class:selected={selected === choice.id}
				class:correct={revealAnswer && choice.id === data.correctChoiceId}
				class:incorrect={submitted && selected === choice.id && !isCorrect}
			>
				<input type="radio" name="quiz-{blockId}" value={choice.id} bind:group={selected} />
				<span>{choice.text}</span>
			</label>
		{/each}
	</fieldset>

	{#if submitted}
		<div class="feedback" class:ok={isCorrect} role="status">
			<strong>{isCorrect ? 'Correct' : 'Not quite'}</strong>
			<p>{isCorrect ? data.feedbackCorrect : data.feedbackIncorrect}</p>
			{#if attemptsLeft > 0}
				{#if isLimited && !isCorrect}
					<p class="attempts">You have {plural(attemptsLeft, 'attempt')} left.</p>
				{/if}
				<button type="button" class="secondary" onclick={retry}>Try again</button>
			{:else if !isCorrect}
				<p class="attempts">You’ve used all your attempts for this question.</p>
			{/if}
		</div>
	{:else if isLocked}
		<p class="prior">
			You answered this {priorResult ? 'correctly' : 'incorrectly'} and have used all your attempts.
		</p>
	{:else}
		{#if priorResult !== null}
			<p class="prior">You answered this {priorResult ? 'correctly' : 'incorrectly'} last time. Answer again to update your score.</p>
		{/if}
		{#if isLimited}
			<p class="prior">{plural(attemptsLeft, 'attempt')} left.</p>
		{/if}
		<button type="submit" class="primary" disabled={!selected}>Submit</button>
	{/if}
</form>

<style>
	.syllaro-quiz {
		padding: 1.5rem;
		border: 1px solid var(--syllaro-border);
		border-radius: var(--syllaro-radius);
		background: var(--syllaro-surface);
	}
	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		display: grid;
		gap: 0.6rem;
	}
	legend {
		margin-bottom: 1rem;
		padding: 0;
		font-size: 1.15rem;
		font-weight: 650;
		line-height: 1.4;
		white-space: pre-line;
	}
	.choice {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.8rem 1rem;
		border: 1.5px solid var(--syllaro-border);
		border-radius: calc(var(--syllaro-radius) - 4px);
		cursor: pointer;
		transition: border-color 120ms ease, background 120ms ease;
	}
	.choice:hover {
		border-color: var(--syllaro-accent);
	}
	.choice.selected {
		border-color: var(--syllaro-accent);
		background: var(--syllaro-accent-soft);
	}
	.choice.correct {
		border-color: #15803d;
		background: #f0fdf4;
	}
	.choice.incorrect {
		border-color: #b91c1c;
		background: #fef2f2;
	}
	fieldset:disabled .choice {
		cursor: default;
	}
	input {
		accent-color: var(--syllaro-accent);
		width: 1.1rem;
		height: 1.1rem;
	}
	.feedback {
		margin-top: 1rem;
		padding: 1rem 1.1rem;
		border-radius: calc(var(--syllaro-radius) - 4px);
		background: #fef2f2;
		color: #7f1d1d;
	}
	.feedback.ok {
		background: #f0fdf4;
		color: #14532d;
	}
	.feedback p {
		margin: 0.3rem 0 0.8rem;
		line-height: 1.55;
	}
	.attempts {
		font-size: 0.9rem;
	}
	.prior {
		margin: 1rem 0 0;
		font-size: 0.9rem;
		color: var(--syllaro-muted);
	}
	button {
		font: inherit;
		font-weight: 600;
		border-radius: 999px;
		padding: 0.6rem 1.4rem;
		cursor: pointer;
	}
	.primary {
		margin-top: 1rem;
		border: 0;
		background: var(--syllaro-accent);
		color: white;
	}
	.primary:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}
	.secondary {
		border: 1.5px solid currentColor;
		background: transparent;
		color: inherit;
	}
	button:focus-visible {
		outline: 2px solid var(--syllaro-accent);
		outline-offset: 2px;
	}
</style>
