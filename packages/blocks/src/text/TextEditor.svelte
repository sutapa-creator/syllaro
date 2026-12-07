<script lang="ts">
	import { onMount } from 'svelte';
	import { Editor } from '@tiptap/core';
	import StarterKit from '@tiptap/starter-kit';
	import { Bold, Heading2, Heading3, Italic, List, ListOrdered } from '@lucide/svelte';
	import type { BlockEditorProps } from '../types';
	import type { TextData } from './definition';
	import { ICON_BUTTON_CLASS } from '../editor/styles';

	let { data, onChange }: BlockEditorProps<TextData> = $props();

	const TOOLS = [
		{ id: 'bold', label: 'Bold', Icon: Bold, isActive: (e: Editor) => e.isActive('bold'), run: (e: Editor) => e.chain().focus().toggleBold().run() },
		{ id: 'italic', label: 'Italic', Icon: Italic, isActive: (e: Editor) => e.isActive('italic'), run: (e: Editor) => e.chain().focus().toggleItalic().run() },
		{ id: 'h2', label: 'Heading', Icon: Heading2, isActive: (e: Editor) => e.isActive('heading', { level: 2 }), run: (e: Editor) => e.chain().focus().toggleHeading({ level: 2 }).run() },
		{ id: 'h3', label: 'Subheading', Icon: Heading3, isActive: (e: Editor) => e.isActive('heading', { level: 3 }), run: (e: Editor) => e.chain().focus().toggleHeading({ level: 3 }).run() },
		{ id: 'ul', label: 'Bulleted list', Icon: List, isActive: (e: Editor) => e.isActive('bulletList'), run: (e: Editor) => e.chain().focus().toggleBulletList().run() },
		{ id: 'ol', label: 'Numbered list', Icon: ListOrdered, isActive: (e: Editor) => e.isActive('orderedList'), run: (e: Editor) => e.chain().focus().toggleOrderedList().run() }
	] as const;

	let element: HTMLDivElement | undefined = $state();
	let editor: Editor | null = $state.raw(null);
	let active: Readonly<Record<string, boolean>> = $state.raw({});

	const readActive = (e: Editor) => Object.fromEntries(TOOLS.map((tool) => [tool.id, tool.isActive(e)]));

	onMount(() => {
		if (!element) return;
		const instance = new Editor({
			element,
			// Tiptap's own undo is off: the editor's app-wide undo (⌘Z) covers text too, so there's one history.
			extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false }, undoRedo: false })],
			content: data.html,
			onUpdate: ({ editor: e }) => onChange({ html: e.getHTML() }),
			onTransaction: ({ editor: e }) => {
				active = readActive(e);
			}
		});
		editor = instance;
		return () => instance.destroy();
	});

	// Keep the editor in step when the data changes from outside (undo/redo).
	$effect(() => {
		const html = data.html;
		if (editor && html !== editor.getHTML()) {
			editor.commands.setContent(html, { emitUpdate: false });
		}
	});
</script>

<div class="rounded-md border border-stone-300 bg-white focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-600/20">
	<div class="flex gap-0.5 border-b border-stone-200 px-1.5 py-1" role="toolbar" aria-label="Text formatting">
		{#each TOOLS as tool (tool.id)}
			<button
				type="button"
				class="{ICON_BUTTON_CLASS} {active[tool.id] ? 'bg-stone-200 text-stone-900' : ''}"
				aria-label={tool.label}
				aria-pressed={active[tool.id] ?? false}
				title={tool.label}
				disabled={!editor}
				onclick={() => editor && tool.run(editor)}
			>
				<tool.Icon size={15} />
			</button>
		{/each}
	</div>
	<div class="text-surface" bind:this={element}></div>
</div>

<style>
	.text-surface :global(.tiptap) {
		min-height: 6rem;
		padding: 0.75rem 1rem;
		outline: none;
		font-size: 0.95rem;
		line-height: 1.6;
		color: #1c1917;
	}
	.text-surface :global(.tiptap > * + *) {
		margin-top: 0.6em;
	}
	.text-surface :global(.tiptap h2) {
		font-size: 1.35rem;
		font-weight: 700;
	}
	.text-surface :global(.tiptap h3) {
		font-size: 1.1rem;
		font-weight: 600;
	}
	.text-surface :global(.tiptap ul) {
		list-style: disc;
		padding-left: 1.4rem;
	}
	.text-surface :global(.tiptap ol) {
		list-style: decimal;
		padding-left: 1.4rem;
	}
	.text-surface :global(.tiptap a) {
		color: #0f766e;
		text-decoration: underline;
	}
</style>
