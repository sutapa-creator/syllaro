import type { BlockKind } from '../templates/index.ts';

/** How the site names each block type; matches the labels in the editor's Add block menu. */
export const BLOCK_LABELS: Readonly<Record<BlockKind, string>> = {
	text: 'Text',
	image: 'Image',
	accordion: 'Accordion',
	flashcards: 'Flashcards',
	quiz: 'Knowledge check'
};

export const BLOCK_KINDS: readonly BlockKind[] = ['text', 'image', 'accordion', 'flashcards', 'quiz'];
