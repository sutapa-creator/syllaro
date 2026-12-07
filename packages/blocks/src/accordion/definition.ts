import { z } from 'zod';
import { createId, hasUniqueIds, idSchema } from '@syllaro/course-schema';
import type { BlockDefinition } from '../types';

export interface AccordionItem {
	id: string;
	title: string;
	body: string;
}

export interface AccordionData {
	items: AccordionItem[];
}

export const createAccordionItem = (title = '', body = ''): AccordionItem => ({ id: createId(), title, body });

export const accordionBlock: BlockDefinition<AccordionData> = {
	type: 'accordion',
	version: 1,
	label: 'Accordion',
	description: 'Expandable sections learners open one at a time',
	schema: z.object({
		items: z
			.array(z.object({ id: idSchema, title: z.string().max(200), body: z.string().max(5000) }))
			.min(1)
			.max(30)
			.refine(hasUniqueIds, 'Each item needs a unique id')
	}),
	createDefault: () => ({
		items: [
			createAccordionItem('First section', 'Explain the first idea here.'),
			createAccordionItem('Second section', 'Explain the second idea here.')
		]
	}),
	isScored: false
};
