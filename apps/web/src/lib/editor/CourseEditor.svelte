<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import { beforeNavigate, goto } from '$app/navigation';
	import { X } from '@lucide/svelte';
	import { setAssetBase, setImageUploader } from '@syllaro/blocks/editor';
	import type { Course } from '@syllaro/course-schema';
	import { EditorStore } from './editor-store.svelte.ts';
	import { saveCourse } from './save-course.ts';
	import { uploadImage } from './upload-image.ts';
	import type { ExportOption } from './types.ts';
	import EditorTopBar from './EditorTopBar.svelte';
	import LessonSidebar from './LessonSidebar.svelte';
	import LessonCanvas from './LessonCanvas.svelte';
	import CourseSettingsDialog from './CourseSettingsDialog.svelte';

	interface Props {
		course: Course;
		exportOptions: readonly ExportOption[];
	}

	let { course, exportOptions }: Props = $props();

	// The editor owns the course from here on; the page remounts this component for a different course.
	const store = untrack(() => new EditorStore(course, saveCourse));
	let isSettingsOpen = $state(false);

	// Image blocks upload to, and load from, this course's asset store.
	untrack(() => {
		const courseId = course.id;
		setAssetBase(`/api/courses/${encodeURIComponent(courseId)}/assets/`);
		setImageUploader((file) => uploadImage(courseId, file));
	});

	// Leaving the editor waits for the save. If saving fails, the author stays here and sees the error.
	beforeNavigate((navigation) => {
		if (!store.hasUnsavedChanges || !navigation.to || navigation.type === 'leave') return;
		navigation.cancel();
		const destination = navigation.to.url;
		void store.flush().then((isSaved) => {
			// Re-run the destination's load so it shows what was just saved.
			if (isSaved) void goto(destination, { invalidateAll: true });
		});
	});
	onDestroy(() => store.dispose());

	// Plain fields keep the browser's own undo. Rich text (contenteditable) uses the app's undo,
	// so text and block changes share one history.
	const hasNativeUndo = (target: EventTarget | null) =>
		target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);

	function handleKeydown(event: KeyboardEvent) {
		if (!(event.metaKey || event.ctrlKey)) return;
		const key = event.key.toLowerCase();

		if (key === 's') {
			event.preventDefault();
			void store.flush();
			return;
		}
		if ((key !== 'z' && key !== 'y') || hasNativeUndo(event.target)) return;
		event.preventDefault();
		if (key === 'y' || event.shiftKey) store.redo();
		else store.undo();
	}

	function handleBeforeUnload(event: BeforeUnloadEvent) {
		if (store.hasUnsavedChanges) event.preventDefault();
	}
</script>

<svelte:window onkeydown={handleKeydown} onbeforeunload={handleBeforeUnload} />
<svelte:head><title>{store.course.title || 'Untitled course'} · Syllaro</title></svelte:head>

<!-- No hover preloading here: a preload made before the save finishes would show stale data. -->
<div class="flex h-screen flex-col bg-stone-50" data-sveltekit-preload-data="off">
	<EditorTopBar {store} {exportOptions} onOpenSettings={() => (isSettingsOpen = true)} />
	{#if store.errorMessage && store.saveState !== 'error'}
		<div class="flex items-center gap-3 bg-amber-50 px-4 py-2 text-sm text-amber-900" role="alert">
			{store.errorMessage}
			<button type="button" class="ml-auto" aria-label="Dismiss" onclick={() => (store.errorMessage = null)}><X size={16} /></button>
		</div>
	{/if}
	<div class="flex min-h-0 flex-1">
		<LessonSidebar {store} />
		<main class="min-w-0 flex-1 overflow-y-auto">
			<LessonCanvas {store} />
		</main>
	</div>
</div>

<CourseSettingsDialog {store} bind:isOpen={isSettingsOpen} />
