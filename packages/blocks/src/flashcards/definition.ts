import { z } from 'zod';
import { createId, hasUniqueIds, idSchema } from '@syllaro/course-schema';
import type { BlockDefinition } from '../types';

export interface Flashcard {
	id: string;
	front: string;
	back: string;
}

export interface FlashcardsData {
	cards: Flashcard[];
}

export const createFlashcard = (front = '', back = ''): Flashcard => ({ id: createId(), front, back });

export const flashcardsBlock: BlockDefinition<FlashcardsData> = {
	type: 'flashcards',
	version: 1,
	label: 'Flashcards',
	description: 'Cards learners flip to check what they know',
	schema: z.object({
		cards: z
			.array(z.object({ id: idSchema, front: z.string().max(500), back: z.string().max(1000) }))
			.min(1)
			.max(30)
			.refine(hasUniqueIds, 'Each item needs a unique id')
	}),
	createDefault: () => ({
		cards: [createFlashcard('Term', 'Definition'), createFlashcard('Another term', 'Its definition')]
	}),
	isScored: false
};
