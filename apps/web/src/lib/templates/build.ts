import { createBlock, createCourse, createLesson, type Block, type Course, type Lesson, type Theme } from '@syllaro/course-schema';
import {
	accordionBlock,
	createAccordionItem,
	createFlashcard,
	createQuizChoice,
	flashcardsBlock,
	imageBlock,
	quizBlock,
	textBlock,
	type BlockDefinition,
	type QuizData
} from '@syllaro/blocks';

/** Small helpers so template courses read like an outline rather than plumbing. */
const block = <T>(definition: BlockDefinition<T>, data: T): Block => createBlock(definition.type, definition.version, data);

export const text = (html: string) => block(textBlock, { html });

export const svgDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export const image = (svg: string, alt: string, caption = '') => block(imageBlock, { src: svgDataUrl(svg), alt, caption });

export const accordion = (items: [title: string, body: string][]) =>
	block(accordionBlock, { items: items.map(([title, body]) => createAccordionItem(title, body)) });

export const flashcards = (cards: [front: string, back: string][]) =>
	block(flashcardsBlock, { cards: cards.map(([front, back]) => createFlashcard(front, back)) });

export function quiz(question: string, answers: string[], correctIndex: number, why: string, maxAttempts = 0): Block {
	const choices = answers.map((answer) => createQuizChoice(answer));
	const data: QuizData = {
		question,
		choices,
		correctChoiceId: choices[correctIndex]!.id,
		feedbackCorrect: why,
		feedbackIncorrect: why,
		maxAttempts
	};
	return block(quizBlock, data);
}

export const lesson = (title: string, blocks: Block[]): Lesson => createLesson(title, blocks);

export interface TemplateCourseInput {
	title: string;
	description: string;
	theme: Theme;
	passingScore: number;
	lessons: Lesson[];
	now?: Date;
}

export function templateCourse({ theme, passingScore, now, ...input }: TemplateCourseInput): Course {
	return { ...createCourse({ ...input, now }), theme, settings: { passingScore } };
}

/** A simple flat illustration: a soft background, a sun, and a framed picture of the topic. */
export function scene(background: string, ink: string, shapes: string): string {
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><rect width="800" height="400" fill="${background}"/><path d="M0 330 Q200 290 400 320 T800 300 V400 H0Z" fill="${ink}" opacity=".18"/>${shapes}</svg>`;
}
