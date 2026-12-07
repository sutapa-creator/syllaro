<script lang="ts">
	import type { Progress } from './progress';

	interface Props {
		progress: Progress;
		passingScore: number;
		onReview: () => void;
	}

	let { progress, passingScore, onReview }: Props = $props();

	const missingLessons = $derived(progress.lessonsTotal - progress.lessonsVisited);
	const missingQuestions = $derived(progress.questionsTotal - progress.questionsAnswered);

	const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

	const remaining = $derived(
		[
			missingLessons > 0 ? `open ${plural(missingLessons, 'lesson')}` : null,
			missingQuestions > 0 ? `answer ${plural(missingQuestions, 'knowledge check')}` : null
		]
			.filter(Boolean)
			.join(' and ')
	);
</script>

<section class="summary" aria-labelledby="summary-title">
	{#if progress.status === 'passed'}
		<p class="badge ok">Passed</p>
		<h2 id="summary-title">Well done, you passed.</h2>
		<p>You scored <strong>{progress.scorePercent}%</strong> ({progress.questionsCorrect} of {progress.questionsTotal} correct).</p>
	{:else if progress.status === 'failed'}
		<p class="badge warn">Not passed yet</p>
		<h2 id="summary-title">You scored {progress.scorePercent}%.</h2>
		<p>You need {passingScore}% to pass. Go back to the knowledge checks you missed and try them again.</p>
		<button type="button" onclick={onReview}>Review the course</button>
	{:else if progress.status === 'completed'}
		<p class="badge ok">Complete</p>
		<h2 id="summary-title">You’ve finished the course.</h2>
		<p>Every lesson is done. Thanks for taking part.</p>
	{:else}
		<p class="badge">In progress</p>
		<h2 id="summary-title">Almost there.</h2>
		<p>To finish, you still need to {remaining}.</p>
		<button type="button" onclick={onReview}>Keep going</button>
	{/if}
</section>

<style>
	.summary {
		padding: 2.5rem;
		border: 1px solid var(--syllaro-border);
		border-radius: var(--syllaro-radius);
		background: var(--syllaro-surface);
		text-align: center;
	}
	h2 {
		margin: 0.75rem 0 0.75rem;
		font-size: 1.9rem;
		letter-spacing: -0.02em;
	}
	p {
		margin: 0 auto;
		max-width: 34rem;
		line-height: 1.6;
		color: var(--syllaro-muted);
	}
	.badge {
		display: inline-block;
		padding: 0.3rem 0.8rem;
		border-radius: 999px;
		font-size: 0.8rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		background: var(--syllaro-border);
		color: var(--syllaro-text);
	}
	.badge.ok {
		background: #dcfce7;
		color: #14532d;
	}
	.badge.warn {
		background: #fef3c7;
		color: #78350f;
	}
	button {
		margin-top: 1.5rem;
		padding: 0.7rem 1.6rem;
		border: 0;
		border-radius: 999px;
		background: var(--syllaro-accent);
		color: white;
		font: inherit;
		font-weight: 650;
		cursor: pointer;
	}
	button:focus-visible {
		outline: 2px solid var(--syllaro-accent);
		outline-offset: 3px;
	}
</style>
