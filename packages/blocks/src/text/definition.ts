import { z } from 'zod';
import type { BlockDefinition } from '../types';

export interface TextData {
	html: string;
}

export const textBlock: BlockDefinition<TextData> = {
	type: 'text',
	version: 1,
	label: 'Text',
	description: 'Paragraphs, headings and lists',
	schema: z.object({ html: z.string().max(50_000) }),
	createDefault: () => ({ html: '<p>Start writing here.</p>' }),
	isScored: false
};
