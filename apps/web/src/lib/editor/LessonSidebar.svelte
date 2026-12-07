<script lang="ts">
	import { ArrowDown, ArrowUp, Plus, Trash } from '@lucide/svelte';
	import { createLesson, type Lesson } from '@syllaro/course-schema';
	import { plural } from '#lib/format.ts';
	import type { EditorStore } from './editor-store.svelte.ts';

	let { store }: { store: EditorStore } = $props();

	const lessons = $derived(store.course.lessons);

	const iconButton =
		'inline-flex size-6 items-center justify-center rounded text-stone-400 hover:bg-stone-200 hover:text-stone-900 disabled:pointer-events-none disabled:opacity-0';

	function addLesson() {
		const lesson = createLesson(`Lesson ${lessons.length + 1}`);
		store.dispatch({ type: 'lesson/add', lesson });
		store.selectLesson(lesson.id);
	}

	function removeLesson(lesson: Lesson) {
		const hasContent = lesson.blocks.length > 0;
		const label = lesson.title || 'this lesson';
		if (hasContent && !confirm(`Delete “${label}” and its ${plural(lesson.blocks.length, 'block')}? You can undo this.`)) return;
		store.dispatch({ type: 'lesson/remove', lessonId: lesson.id });
	}
</script>

<nav class="flex w-72 shrink-0 flex-col border-r border-stone-200 bg-white" aria-label="Lessons">
	<p class="px-4 pt-5 pb-2 text-xs font-semibold tracking-wide text-stone-500 uppercase">Lessons</p>
	<ol class="flex-1 space-y-0.5 overflow-y-auto px-2">
		{#each lessons as lesson, index (lesson.id)}
			{@const isSelected = lesson.id === store.selectedLessonId}
			<li class="group flex items-center gap-1 rounded-lg pr-1 {isSelected ? 'bg-teal-50' : 'hover:bg-stone-100'}">
				<button
					type="button"
					class="flex min-w-0 flex-1 items-center gap-2.5 px-2 py-2 text-left text-sm"
					aria-current={isSelected ? 'true' : undefined}
					onclick={() => store.selectLesson(lesson.id)}
				>
					<span
						class="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold {isSelected
							? 'bg-teal-700 text-white'
							: 'bg-stone-200 text-stone-600'}">{index + 1}</span
					>
					<span class="truncate {isSelected ? 'font-medium text-teal-900' : 'text-stone-700'}">
						{lesson.title || 'Untitled lesson'}
					</span>
				</button>
				<div class="flex opacity-0 group-focus-within:opacity-100 group-hover:opacity-100">
					<button
						type="button"
						class={iconButton}
						aria-label="Move {lesson.title || 'lesson'} up"
						disabled={index === 0}
						onclick={() => store.dispatch({ type: 'lesson/move', lessonId: lesson.id, toIndex: index - 1 })}
						><ArrowUp size={13} /></button
					>
					<button
						type="button"
						class={iconButton}
						aria-label="Move {lesson.title || 'lesson'} down"
						disabled={index === lessons.length - 1}
						onclick={() => store.dispatch({ type: 'lesson/move', lessonId: lesson.id, toIndex: index + 1 })}
						><ArrowDown size={13} /></button
					>
					<button
						type="button"
						class="{iconButton} hover:bg-red-50 hover:text-red-700"
						aria-label="Delete {lesson.title || 'lesson'}"
						onclick={() => removeLesson(lesson)}><Trash size={13} /></button
					>
				</div>
			</li>
		{/each}
	</ol>
	<div class="border-t border-stone-200 p-3">
		<button
			type="button"
			class="flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-300 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
			onclick={addLesson}><Plus size={15} /> Add lesson</button
		>
	</div>
</nav>
