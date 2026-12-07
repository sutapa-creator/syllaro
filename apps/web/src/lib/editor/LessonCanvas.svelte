<script lang="ts">
	import { createLesson } from '@syllaro/course-schema';
	import { createDefaultBlock } from '@syllaro/blocks';
	import type { EditorStore } from './editor-store.svelte.ts';
	import AddBlockMenu from './AddBlockMenu.svelte';
	import BlockFrame from './BlockFrame.svelte';

	let { store }: { store: EditorStore } = $props();

	const lesson = $derived(store.selectedLesson);

	function addBlock(lessonId: string, type: string, index: number) {
		store.dispatch({ type: 'block/add', lessonId, block: createDefaultBlock(type), index });
	}

	function addFirstLesson() {
		const fresh = createLesson('Introduction');
		store.dispatch({ type: 'lesson/add', lesson: fresh });
		store.selectLesson(fresh.id);
	}
</script>

{#if lesson}
	<div class="mx-auto max-w-3xl px-6 pt-10 pb-24">
		<label class="text-xs font-semibold tracking-wide text-teal-700 uppercase" for="lesson-title">Lesson title</label>
		<input
			id="lesson-title"
			class="mt-1 w-full rounded-md bg-transparent py-1 text-3xl font-bold tracking-tight text-stone-900 placeholder:text-stone-300 focus:bg-white focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
			placeholder="Untitled lesson"
			value={lesson.title}
			oninput={(e) => store.dispatch({ type: 'lesson/rename', lessonId: lesson.id, title: e.currentTarget.value })}
		/>

		<div class="mt-8">
			{#each lesson.blocks as block, index (block.id)}
				{#if index > 0}
					<div class="py-1">
						<AddBlockMenu compact onAdd={(type) => addBlock(lesson.id, type, index)} />
					</div>
				{/if}
				<BlockFrame {store} lessonId={lesson.id} {block} {index} count={lesson.blocks.length} />
			{/each}
			<div class:mt-6={lesson.blocks.length > 0}>
				<AddBlockMenu onAdd={(type) => addBlock(lesson.id, type, lesson.blocks.length)} />
			</div>
		</div>
	</div>
{:else}
	<div class="mx-auto max-w-md px-6 py-24 text-center">
		<h2 class="text-lg font-semibold text-stone-900">This course has no lessons</h2>
		<p class="mt-1 text-stone-600">Lessons hold your content. Add one to get started.</p>
		<button
			type="button"
			class="mt-6 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700"
			onclick={addFirstLesson}>Add a lesson</button
		>
	</div>
{/if}
