import { z } from 'zod';
import { createId, hasUniqueIds, idSchema } from '@syllaro/course-schema';
import type { BlockDefinition } from '../types';

export interface QuizChoice {
	id: string;
	text: string;
}

export interface QuizData {
	question: string;
	choices: QuizChoice[];
	correctChoiceId: string;
	feedbackCorrect: string;
	feedbackIncorrect: string;
	/** How many answers a learner may submit. 0 means unlimited. */
	maxAttempts: number;
}

export const MAX_QUIZ_ATTEMPTS = 10;

export const createQuizChoice = (text = ''): QuizChoice => ({ id: createId(), text });

const quizSchema = z
	.object({
		question: z.string().max(1000),
		choices: z
			.array(z.object({ id: idSchema, text: z.string().max(500) }))
			.min(2)
			.max(8)
			.refine(hasUniqueIds, 'Each choice needs a unique id'),
		correctChoiceId: idSchema,
		feedbackCorrect: z.string().max(1000),
		feedbackIncorrect: z.string().max(1000),
		// Added after version 1 shipped; older courses simply get "unlimited".
		maxAttempts: z.number().int().min(0).max(MAX_QUIZ_ATTEMPTS).default(0)
	})
	.refine((quiz) => quiz.choices.some((choice) => choice.id === quiz.correctChoiceId), {
		message: 'Pick which choice is correct',
		path: ['correctChoiceId']
	});

export const quizBlock: BlockDefinition<QuizData> = {
	type: 'quiz',
	version: 1,
	label: 'Knowledge check',
	description: 'A multiple-choice question that counts toward the score',
	schema: quizSchema,
	createDefault: () => {
		const correct = createQuizChoice('The right answer');
		return {
			question: 'Write your question here.',
			choices: [correct, createQuizChoice('A wrong answer'), createQuizChoice('Another wrong answer')],
			correctChoiceId: correct.id,
			feedbackCorrect: 'You’ve got it.',
			feedbackIncorrect: 'Review the lesson and try again.',
			maxAttempts: 0
		};
	},
	isScored: true
};
