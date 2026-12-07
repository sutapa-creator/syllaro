<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import type { Course } from '@syllaro/course-schema';
	import { SCORED_BLOCK_TYPES } from '@syllaro/blocks';
	import { setAssetBase } from '@syllaro/blocks/player';
	import { PlayerSession } from './session.svelte';
	import { findLessonToReview } from './progress';
	import { themeStyle } from './theme';
	import type { Tracker } from './tracking/types';
	import LessonView from './LessonView.svelte';
	import CompletionView from './CompletionView.svelte';

	interface Props {
		course: Course;
		tracker: Tracker;
		/** Where uploaded images (asset:… references) load from. Exported packages keep them in assets/. */
		assetBase?: string;
	}

	let { course, tracker, assetBase = 'assets/' }: Props = $props();

	untrack(() => setAssetBase(assetBase));

	// A player shows one course for its whole life; mount a new player to show another.
	const session = untrack(() => new PlayerSession(course, tracker));

	let view: 'lesson' | 'summary' = $state('lesson');
	let isMenuOpen = $state(false);

	const lessons = $derived(session.course.lessons);
	const isLastLesson = $derived(session.currentIndex === lessons.length - 1);
	const percent = $derived(session.progress.percentComplete);

	function showTop() {
		isMenuOpen = false;
		window.scrollTo({ top: 0 });
	}

	function go(lessonId: string) {
		session.open(lessonId);
		view = 'lesson';
		showTop();
	}

	function goToIndex(index: number) {
		const lesson = lessons[index];
		if (lesson) go(lesson.id);
	}

	function showSummary() {
		view = 'summary';
		showTop();
	}

	function review() {
		const lessonId = findLessonToReview(session.course, session.state, SCORED_BLOCK_TYPES);
		if (lessonId) go(lessonId);
	}

	onMount(() => {
		session.begin();
		const finish = () => session.finish();
		window.addEventListener('pagehide', finish);
		return () => {
			window.removeEventListener('pagehide', finish);
			finish();
		};
	});
</script>

<div class="syllaro-player" style={themeStyle(session.course.theme)}>
	<header class="topbar">
		<button
			type="button"
			class="menu-button"
			aria-expanded={isMenuOpen}
			aria-controls="syllaro-lessons"
			onclick={() => (isMenuOpen = !isMenuOpen)}>Lessons</button
		>
		<h1>{session.course.title}</h1>
		<div class="progress" role="progressbar" aria-label="Course progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
			<span class="track"><span class="fill" style="width: {percent}%"></span></span>
			<span class="percent">{percent}%</span>
		</div>
	</header>

	{#if tracker.kind !== 'none' && !tracker.isConnected}
		<p class="notice" role="status">This course isn’t connected to an LMS, so your progress won’t be saved.</p>
	{/if}

	<div class="layout">
		<nav id="syllaro-lessons" class="sidebar" class:open={isMenuOpen} aria-label="Lessons">
			<ol>
				{#each lessons as lesson, index (lesson.id)}
					{@const isCurrent = view === 'lesson' && lesson.id === session.state.currentLessonId}
					{@const isVisited = session.state.visitedLessonIds.includes(lesson.id)}
					<li>
						<button
							type="button"
							class="lesson-link"
							class:current={isCurrent}
							aria-current={isCurrent ? 'step' : undefined}
							onclick={() => go(lesson.id)}
						>
							<span class="marker" class:done={isVisited} aria-hidden="true">{isVisited ? '✓' : index + 1}</span>
							<span class="label">{lesson.title || 'Untitled lesson'}</span>
							{#if isVisited}<span class="sr-only">(opened)</span>{/if}
						</button>
					</li>
				{/each}
			</ol>
			<button type="button" class="lesson-link summary-link" class:current={view === 'summary'} onclick={showSummary}>
				Course summary
			</button>
		</nav>

		<main class="content">
			{#if view === 'summary'}
				<CompletionView progress={session.progress} passingScore={session.course.settings.passingScore} onReview={review} />
			{:else if session.currentLesson}
				<LessonView
					lesson={session.currentLesson}
					index={session.currentIndex}
					total={lessons.length}
					resultFor={(blockId) => session.resultFor(blockId)}
					attemptsFor={(blockId) => session.attemptsFor(blockId)}
					onInteraction={(blockId, interaction) => session.interact(blockId, interaction)}
				/>
				<footer class="pager">
					<button
						type="button"
						class="ghost"
						disabled={session.currentIndex === 0}
						onclick={() => goToIndex(session.currentIndex - 1)}>← Previous</button
					>
					{#if isLastLesson}
						<button type="button" class="primary" onclick={showSummary}>Finish course</button>
					{:else}
						<button type="button" class="primary" onclick={() => goToIndex(session.currentIndex + 1)}>Next lesson →</button>
					{/if}
				</footer>
			{:else}
				<p class="empty">This course doesn’t have any lessons yet.</p>
			{/if}
		</main>
	</div>
</div>

<style>
	.syllaro-player {
		min-height: 100%;
		background: var(--syllaro-bg);
		color: var(--syllaro-text);
		font-family: var(--syllaro-font);
		-webkit-font-smoothing: antialiased;
	}
	.syllaro-player :global(*),
	.syllaro-player :global(*::before),
	.syllaro-player :global(*::after) {
		box-sizing: border-box;
	}
	.topbar {
		position: sticky;
		top: 0;
		z-index: 20;
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.9rem 1.5rem;
		background: var(--syllaro-surface);
		border-bottom: 1px solid var(--syllaro-border);
	}
	h1 {
		flex: 1;
		margin: 0;
		min-width: 0;
		font-size: 1rem;
		font-weight: 650;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.progress {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}
	.track {
		display: block;
		width: 9rem;
		height: 0.45rem;
		border-radius: 999px;
		background: var(--syllaro-border);
		overflow: hidden;
	}
	.fill {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: var(--syllaro-accent);
		transition: width 300ms ease;
	}
	.percent {
		min-width: 2.6rem;
		font-size: 0.85rem;
		font-variant-numeric: tabular-nums;
		color: var(--syllaro-muted);
	}
	.notice {
		margin: 0;
		padding: 0.6rem 1.5rem;
		background: #fef3c7;
		color: #78350f;
		font-size: 0.9rem;
	}
	.layout {
		display: grid;
		grid-template-columns: 18rem minmax(0, 1fr);
	}
	.sidebar {
		position: sticky;
		top: 3.6rem;
		align-self: start;
		max-height: calc(100vh - 3.6rem);
		overflow-y: auto;
		padding: 1.5rem 1rem;
		border-right: 1px solid var(--syllaro-border);
	}
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.lesson-link {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		padding: 0.6rem 0.7rem;
		border: 0;
		border-radius: 10px;
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: 0.95rem;
		text-align: left;
		cursor: pointer;
	}
	.lesson-link:hover {
		background: var(--syllaro-accent-soft);
	}
	.lesson-link.current {
		background: var(--syllaro-accent-soft);
		font-weight: 650;
	}
	.lesson-link:focus-visible,
	.menu-button:focus-visible,
	.pager button:focus-visible {
		outline: 2px solid var(--syllaro-accent);
		outline-offset: 2px;
	}
	.marker {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 1.6rem;
		height: 1.6rem;
		border-radius: 999px;
		border: 1.5px solid var(--syllaro-border);
		font-size: 0.75rem;
		font-weight: 700;
		color: var(--syllaro-muted);
		background: var(--syllaro-surface);
	}
	.marker.done {
		border-color: var(--syllaro-accent);
		background: var(--syllaro-accent);
		color: white;
	}
	.summary-link {
		margin-top: 0.75rem;
		padding-left: 0.9rem;
		color: var(--syllaro-muted);
	}
	.content {
		width: 100%;
		max-width: 48rem;
		margin: 0 auto;
		padding: 3rem 1.5rem 5rem;
	}
	.pager {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 3.5rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--syllaro-border);
	}
	.pager button {
		padding: 0.7rem 1.4rem;
		border-radius: 999px;
		font: inherit;
		font-weight: 650;
		cursor: pointer;
	}
	.primary {
		border: 0;
		background: var(--syllaro-accent);
		color: white;
	}
	.ghost {
		border: 1.5px solid var(--syllaro-border);
		background: var(--syllaro-surface);
		color: var(--syllaro-text);
	}
	.ghost:disabled {
		visibility: hidden;
	}
	.menu-button {
		display: none;
		padding: 0.4rem 0.8rem;
		border: 1.5px solid var(--syllaro-border);
		border-radius: 999px;
		background: var(--syllaro-surface);
		color: inherit;
		font: inherit;
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
	}
	.empty {
		color: var(--syllaro-muted);
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	@media (max-width: 860px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}
		.menu-button {
			display: inline-block;
		}
		.track {
			width: 5rem;
		}
		.sidebar {
			display: none;
			position: fixed;
			inset: 3.6rem 0 auto 0;
			z-index: 15;
			max-height: calc(100vh - 3.6rem);
			background: var(--syllaro-surface);
			border-right: 0;
			border-bottom: 1px solid var(--syllaro-border);
			box-shadow: 0 12px 24px rgb(0 0 0 / 0.08);
		}
		.sidebar.open {
			display: block;
		}
		.content {
			padding-top: 2rem;
		}
	}
</style>
