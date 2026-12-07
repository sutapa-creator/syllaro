import { CircleQuestionMark, Image, Layers, ListCollapse, Type } from '@lucide/svelte';
import type { EditorBlockPlugin } from './types';
import { textBlock } from './text/definition';
import { imageBlock } from './image/definition';
import { accordionBlock } from './accordion/definition';
import { flashcardsBlock } from './flashcards/definition';
import { quizBlock } from './quiz/definition';
import TextEditor from './text/TextEditor.svelte';
import ImageEditor from './image/ImageEditor.svelte';
import AccordionEditor from './accordion/AccordionEditor.svelte';
import FlashcardsEditor from './flashcards/FlashcardsEditor.svelte';
import QuizEditor from './quiz/QuizEditor.svelte';

/**
 * Erases the data type so plugins can share one list. Safe because the editor
 * validates block data with `definition.schema` before rendering `Editor`.
 */
function defineEditorPlugin<TData>(plugin: EditorBlockPlugin<TData>): EditorBlockPlugin {
	return plugin as unknown as EditorBlockPlugin;
}

export const EDITOR_PLUGINS: readonly EditorBlockPlugin[] = [
	defineEditorPlugin({ definition: textBlock, Editor: TextEditor, Icon: Type }),
	defineEditorPlugin({ definition: imageBlock, Editor: ImageEditor, Icon: Image }),
	defineEditorPlugin({ definition: accordionBlock, Editor: AccordionEditor, Icon: ListCollapse }),
	defineEditorPlugin({ definition: flashcardsBlock, Editor: FlashcardsEditor, Icon: Layers }),
	defineEditorPlugin({ definition: quizBlock, Editor: QuizEditor, Icon: CircleQuestionMark })
];

const pluginsByType = new Map(EDITOR_PLUGINS.map((plugin) => [plugin.definition.type, plugin]));

export function getEditorPlugin(type: string): EditorBlockPlugin | undefined {
	return pluginsByType.get(type);
}

export type { EditorBlockPlugin, BlockEditorProps } from './types';
export { setAssetBase, setImageUploader, type ImageUploader } from './assets-context';
