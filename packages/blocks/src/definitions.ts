import { createBlock, err, formatIssues, ok, type Block, type Course, type Result } from '@syllaro/course-schema';
import type { BlockDefinition } from './types';
import { textBlock } from './text/definition';
import { imageBlock } from './image/definition';
import { accordionBlock } from './accordion/definition';
import { flashcardsBlock } from './flashcards/definition';
import { quizBlock } from './quiz/definition';

/** To add a block type: create its folder, then list its definition here and in both registries. */
export const BLOCK_DEFINITIONS: readonly BlockDefinition[] = [
	textBlock,
	imageBlock,
	accordionBlock,
	flashcardsBlock,
	quizBlock
];

const definitionsByType: ReadonlyMap<string, BlockDefinition> = new Map(
	BLOCK_DEFINITIONS.map((definition) => [definition.type, definition])
);

export const SCORED_BLOCK_TYPES: ReadonlySet<string> = new Set(
	BLOCK_DEFINITIONS.filter((definition) => definition.isScored).map((definition) => definition.type)
);

export function getBlockDefinition(type: string): BlockDefinition | undefined {
	return definitionsByType.get(type);
}

export function createDefaultBlock(type: string): Block {
	const definition = getBlockDefinition(type);
	if (!definition) throw new Error(`Unknown block type "${type}"`);
	return createBlock(definition.type, definition.version, definition.createDefault());
}

/** Checks a block's data against its plugin's schema. */
export function validateBlock(block: Block): Result<unknown> {
	const definition = getBlockDefinition(block.type);
	if (!definition) return err([`Unknown block type "${block.type}"`]);
	if (block.version > definition.version) {
		return err([`"${block.type}" block version ${block.version} is newer than this app supports`]);
	}

	const parsed = definition.schema.safeParse(block.data);
	return parsed.success ? ok(parsed.data) : err(formatIssues(parsed.error));
}

/**
 * Validates every block in a course and returns a copy whose block data is exactly
 * what each schema accepts (unknown fields are dropped). Errors say where each problem is.
 */
export function parseCourseBlocks(course: Course): Result<Course> {
	const parsed = course.lessons.map((lesson, lessonIndex) =>
		lesson.blocks.map((block, blockIndex) => ({
			block,
			where: `Lesson ${lessonIndex + 1}, block ${blockIndex + 1} (${block.type})`,
			result: validateBlock(block)
		}))
	);

	const errors = parsed
		.flat()
		.flatMap(({ where, result }) => (result.ok ? [] : result.errors.map((message) => `${where}: ${message}`)));
	if (errors.length > 0) return err(errors);

	const lessons = course.lessons.map((lesson, lessonIndex) => ({
		...lesson,
		blocks: (parsed[lessonIndex] ?? []).map(({ block, result }) => ({ ...block, data: result.ok ? result.value : block.data }))
	}));
	return ok({ ...course, lessons });
}
