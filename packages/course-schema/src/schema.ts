import { z } from 'zod';

/** Bump this and add a migration in migrate.ts whenever the course shape changes. */
export const CURRENT_SCHEMA_VERSION = 1;

export const ID_PATTERN = /^[A-Za-z0-9_-]{8,32}$/;
export const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_LESSONS = 200;
const MAX_BLOCKS_PER_LESSON = 500;

export const idSchema = z.string().regex(ID_PATTERN, 'Invalid id');

/** Lists are rendered and edited by id, so ids must not repeat. */
export function hasUniqueIds(items: readonly { readonly id: string }[]): boolean {
	return new Set(items.map((item) => item.id)).size === items.length;
}

/**
 * The block envelope. `data` is validated by the block's own plugin
 * (see @syllaro/blocks), so new block types never require a change here.
 */
export const blockSchema = z.object({
	id: idSchema,
	type: z.string().min(1).max(64),
	version: z.number().int().min(1),
	data: z.unknown()
});

/**
 * Only block-based lessons exist today. A future `slides` lesson kind
 * (Storyline-style canvas) becomes a discriminated union on `kind`.
 */
export const lessonSchema = z.object({
	id: idSchema,
	kind: z.literal('blocks'),
	title: z.string().max(MAX_TITLE_LENGTH),
	blocks: z.array(blockSchema).max(MAX_BLOCKS_PER_LESSON)
});

export const FONT_FAMILIES = ['sans', 'serif', 'rounded'] as const;

export const themeSchema = z.object({
	accentColor: z.string().regex(HEX_COLOR_PATTERN, 'Use a hex color like #0f766e'),
	fontFamily: z.enum(FONT_FAMILIES)
});

export const courseSettingsSchema = z.object({
	passingScore: z.number().int().min(0).max(100)
});

export const courseSchema = z
	.object({
		schemaVersion: z.literal(CURRENT_SCHEMA_VERSION),
		id: idSchema,
		title: z.string().trim().min(1, 'Title is required').max(MAX_TITLE_LENGTH),
		description: z.string().max(MAX_DESCRIPTION_LENGTH),
		theme: themeSchema,
		settings: courseSettingsSchema,
		lessons: z.array(lessonSchema).max(MAX_LESSONS).refine(hasUniqueIds, 'Lesson ids must be unique'),
		createdAt: z.iso.datetime(),
		updatedAt: z.iso.datetime()
	})
	// Block ids must be unique across the whole course: learner answers are stored by block id.
	.refine((course) => hasUniqueIds(course.lessons.flatMap((lesson) => lesson.blocks)), {
		message: 'Block ids must be unique',
		path: ['lessons']
	});

export type Block<TData = unknown> = Omit<z.infer<typeof blockSchema>, 'data'> & { data: TData };
export type Lesson = z.infer<typeof lessonSchema>;
export type FontFamily = (typeof FONT_FAMILIES)[number];
export type Theme = z.infer<typeof themeSchema>;
export type CourseSettings = z.infer<typeof courseSettingsSchema>;
export type Course = z.infer<typeof courseSchema>;
