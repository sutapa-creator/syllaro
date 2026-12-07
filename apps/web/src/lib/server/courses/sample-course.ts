import { createBlock, createCourse, createLesson, type Block, type Course } from '@syllaro/course-schema';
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

const block = <T>(definition: BlockDefinition<T>, data: T): Block => createBlock(definition.type, definition.version, data);

const ILLUSTRATION = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400">
<rect width="800" height="400" fill="#ecfdf5"/>
<circle cx="640" cy="90" r="46" fill="#fde68a"/>
<path d="M0 330 Q200 290 400 320 T800 300 V400 H0Z" fill="#a7f3d0"/>
<rect x="250" y="120" width="300" height="190" rx="18" fill="#fff" stroke="#0f766e" stroke-width="8"/>
<path d="M258 132 L400 230 L542 132" fill="none" stroke="#0f766e" stroke-width="8" stroke-linejoin="round"/>
<path d="M560 40 V170 a34 34 0 1 1 -68 0" fill="none" stroke="#334155" stroke-width="8" stroke-linecap="round"/>
<path d="M492 170 l-14 -16 M492 170 l18 -10" stroke="#334155" stroke-width="8" stroke-linecap="round"/>
</svg>`;

const svgDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

function quiz(question: string, answers: string[], correctIndex: number, why: string): Block {
	const choices = answers.map((text) => createQuizChoice(text));
	const data: QuizData = {
		question,
		choices,
		correctChoiceId: choices[correctIndex]!.id,
		// The player already shows "Correct" / "Not quite" above the feedback.
		feedbackCorrect: why,
		feedbackIncorrect: why,
		maxAttempts: 0
	};
	return block(quizBlock, data);
}

/** A short, realistic course so there's something to click through straight away. */
export function createSampleCourse(now: Date = new Date()): Course {
	const welcome = createLesson('Why phishing matters', [
		block(textBlock, {
			html: '<p>Most security breaches start with a single email. Phishing messages pretend to come from someone you trust so that you’ll click a link, open a file or share a password.</p><p>In the next ten minutes you’ll learn to:</p><ul><li>recognise the most common kinds of phishing</li><li>spot the red flags in a suspicious message</li><li>know exactly what to do when you find one</li></ul>'
		}),
		block(imageBlock, {
			src: svgDataUrl(ILLUSTRATION),
			alt: 'An envelope with a fishing hook hanging over it',
			caption: 'Phishing: a message baited to make you act before you think.'
		}),
		block(accordionBlock, {
			items: [
				createAccordionItem('Email phishing', 'A message sent to many people at once, usually pretending to be a bank, a delivery company or a popular service.'),
				createAccordionItem('Spear phishing', 'A message written for you personally. It may use your name, your manager’s name or a real project to look convincing.'),
				createAccordionItem('Smishing and vishing', 'The same trick by text message (smishing) or phone call (vishing). Urgency and authority are the giveaways.')
			]
		})
	]);

	const redFlags = createLesson('Red flags to look for', [
		block(textBlock, {
			html: '<h2>Slow down when a message pushes you to act fast</h2><p>Attackers rely on urgency. If an email makes you feel rushed, worried or excited, that’s your cue to look more closely.</p>'
		}),
		block(flashcardsBlock, {
			cards: [
				createFlashcard('Mismatched sender', 'The display name says “IT Support” but the address is a random outside domain.'),
				createFlashcard('Urgent deadline', '“Your account will be closed in 2 hours” is designed to stop you thinking.'),
				createFlashcard('Odd links', 'Hover before you click. The real address often doesn’t match the text.'),
				createFlashcard('Unexpected attachment', 'Invoices, voicemails or “shared documents” you weren’t expecting.')
			]
		})
	]);

	const check = createLesson('Check your understanding', [
		block(textBlock, { html: '<p>Answer both questions to finish the course. You need 80% to pass, and you can try again as many times as you like.</p>' }),
		quiz(
			'An email from “IT Support” asks you to confirm your password within the hour. What should you do?',
			['Report it using the Report Phishing button', 'Reply and ask if it’s genuine', 'Click the link but don’t enter anything'],
			0,
			'Reporting it protects your colleagues too. Replying or clicking tells the attacker your address is active.'
		),
		quiz(
			'Which of these is the strongest sign that a message is phishing?',
			['It has a company logo', 'The sender’s address doesn’t match the organisation it claims to be from', 'It was sent on a Monday'],
			1,
			'Logos are easy to copy; a mismatched sender address is much harder to fake.'
		)
	]);

	return createCourse({
		title: 'Spotting Phishing Emails',
		description: 'A ten-minute introduction to recognising and reporting phishing.',
		lessons: [welcome, redFlags, check],
		now
	});
}
