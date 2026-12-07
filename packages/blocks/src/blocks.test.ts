import { describe, expect, test } from 'vitest';
import { createBlock, createCourse, createLesson } from '@syllaro/course-schema';
import {
	appendItem,
	BLOCK_DEFINITIONS,
	createDefaultBlock,
	getBlockDefinition,
	moveItem,
	removeItem,
	SCORED_BLOCK_TYPES,
	updateItem,
	parseCourseBlocks,
	referencedAssetFiles,
	resolveImageSrc,
	validateBlock
} from './index';

describe('block definitions', () => {
	test('every block type is unique', () => {
		const types = BLOCK_DEFINITIONS.map((definition) => definition.type);

		expect(new Set(types).size).toBe(types.length);
	});

	test.each(BLOCK_DEFINITIONS.map((definition) => [definition.type, definition] as const))(
		'the default %s block passes its own schema',
		(_type, definition) => {
			expect(definition.schema.safeParse(definition.createDefault()).success).toBe(true);
		}
	);

	test('only the quiz block is scored', () => {
		expect([...SCORED_BLOCK_TYPES]).toEqual(['quiz']);
	});

	test('createDefaultBlock fills in type and version', () => {
		const block = createDefaultBlock('accordion');

		expect(block.type).toBe('accordion');
		expect(block.version).toBe(getBlockDefinition('accordion')?.version);
		expect(validateBlock(block).ok).toBe(true);
	});

	test('createDefaultBlock rejects unknown types', () => {
		expect(() => createDefaultBlock('hologram')).toThrow(/Unknown block type/);
	});
});

describe('validation', () => {
	test('rejects unknown types and versions newer than the app', () => {
		expect(validateBlock(createBlock('hologram', 1, {})).ok).toBe(false);
		expect(validateBlock(createBlock('text', 99, { html: '' })).ok).toBe(false);
	});

	test('a quiz must mark an existing choice as correct', () => {
		const quiz = createDefaultBlock('quiz');
		const broken = { ...quiz, data: { ...(quiz.data as object), correctChoiceId: 'notachoice1' } };

		const result = validateBlock(broken);

		expect(result).toEqual({ ok: false, errors: ['correctChoiceId: Pick which choice is correct'] });
	});

	test('images only accept http(s) links or embedded images', () => {
		const image = (src: string) => createBlock('image', 1, { src, alt: '', caption: '' });

		expect(validateBlock(image('https://example.com/a.png')).ok).toBe(true);
		expect(validateBlock(image('data:image/png;base64,AAAA')).ok).toBe(true);
		expect(validateBlock(image('')).ok).toBe(true);
		expect(validateBlock(image('javascript:alert(1)')).ok).toBe(false);
	});

	test('parseCourseBlocks says where each problem is', () => {
		const lesson = createLesson('One', [createDefaultBlock('text'), createBlock('quiz', 1, { question: 'Q' })]);
		const course = createCourse({ title: 'C', lessons: [lesson] });

		const result = parseCourseBlocks(course);

		expect(result.ok).toBe(false);
		if (result.ok) return;
		expect(result.errors.every((e) => e.startsWith('Lesson 1, block 2 (quiz):'))).toBe(true);
	});

	test('parseCourseBlocks accepts a valid course and drops unknown fields from block data', () => {
		const blocks = BLOCK_DEFINITIONS.map((d) => createDefaultBlock(d.type));
		const withExtra = { ...blocks[0]!, data: { ...(blocks[0]!.data as object), tracker: 'https://evil.example' } };
		const course = createCourse({ title: 'C', lessons: [createLesson('One', [withExtra, ...blocks.slice(1)])] });

		const result = parseCourseBlocks(course);

		expect(result.ok).toBe(true);
		if (!result.ok) return;
		expect(result.value.lessons[0]!.blocks[0]!.data).toEqual(blocks[0]!.data);
		expect(result.value.lessons[0]!.blocks).toHaveLength(blocks.length);
	});

	test('item lists must not repeat ids', () => {
		const accordion = createDefaultBlock('accordion');
		const [first] = (accordion.data as { items: { id: string }[] }).items;
		const repeated = { ...accordion, data: { items: [first, first] } };

		expect(validateBlock(repeated)).toEqual({ ok: false, errors: ['items: Each item needs a unique id'] });
	});
});

describe('list helpers', () => {
	const items = [
		{ id: 'a', v: 1 },
		{ id: 'b', v: 2 },
		{ id: 'c', v: 3 }
	];

	test('never change the input list', () => {
		const frozen = Object.freeze([...items]);

		appendItem(frozen, { id: 'd', v: 4 });
		updateItem(frozen, 'a', { v: 9 });
		removeItem(frozen, 'a');
		moveItem(frozen, 'a', 1);

		expect(frozen).toEqual(items);
	});

	test('update, remove and append', () => {
		expect(updateItem(items, 'b', { v: 20 }).map((i) => i.v)).toEqual([1, 20, 3]);
		expect(removeItem(items, 'b').map((i) => i.id)).toEqual(['a', 'c']);
		expect(appendItem(items, { id: 'd', v: 4 }).map((i) => i.id)).toEqual(['a', 'b', 'c', 'd']);
	});

	test('move stays inside the list', () => {
		expect(moveItem(items, 'a', 1).map((i) => i.id)).toEqual(['b', 'a', 'c']);
		expect(moveItem(items, 'a', -1).map((i) => i.id)).toEqual(['a', 'b', 'c']);
		expect(moveItem(items, 'missing', 1).map((i) => i.id)).toEqual(['a', 'b', 'c']);
	});
});

describe('quiz attempts', () => {
	test('courses saved before the attempt limit existed default to unlimited', () => {
		const quiz = createDefaultBlock('quiz');
		const { maxAttempts: _dropped, ...legacy } = quiz.data as Record<string, unknown>;

		const result = validateBlock({ ...quiz, data: legacy });

		expect(result.ok && (result.value as { maxAttempts: number }).maxAttempts).toBe(0);
	});

	test('rejects attempt limits outside 0 to 10', () => {
		const quiz = createDefaultBlock('quiz');

		expect(validateBlock({ ...quiz, data: { ...(quiz.data as object), maxAttempts: 11 } }).ok).toBe(false);
		expect(validateBlock({ ...quiz, data: { ...(quiz.data as object), maxAttempts: -1 } }).ok).toBe(false);
	});
});

describe('image assets', () => {
	test('asset references are valid image sources, made-up ones are not', () => {
		const image = createDefaultBlock('image');
		const withSrc = (src: string) => validateBlock({ ...image, data: { ...(image.data as object), src } }).ok;

		expect(withSrc('asset:abcdefgh1234.png')).toBe(true);
		expect(withSrc('asset:../../etc/passwd')).toBe(false);
		expect(withSrc('asset:abcdefgh1234.exe')).toBe(false);
		expect(withSrc('javascript:alert(1)')).toBe(false);
	});

	test('resolve against wherever the course is shown; links pass through', () => {
		expect(resolveImageSrc('asset:abcdefgh1234.png', 'assets/')).toBe('assets/abcdefgh1234.png');
		expect(resolveImageSrc('asset:abcdefgh1234.png', '/api/courses/c1/assets/')).toBe('/api/courses/c1/assets/abcdefgh1234.png');
		expect(resolveImageSrc('https://example.com/a.png', 'assets/')).toBe('https://example.com/a.png');
	});

	test('lists each asset a course uses once', () => {
		const image = (src: string) => createBlock('image', 1, { src, alt: '', caption: '' });
		const course = createCourse({
			title: 'C',
			lessons: [
				createLesson('One', [image('asset:abcdefgh1234.png'), image('https://example.com/x.png')]),
				createLesson('Two', [image('asset:abcdefgh1234.png'), image('asset:zyxwvuts9876.svg')])
			]
		});

		expect(referencedAssetFiles(course).sort()).toEqual(['abcdefgh1234.png', 'zyxwvuts9876.svg']);
	});
});
