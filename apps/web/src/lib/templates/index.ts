import type { Course } from '@syllaro/course-schema';
import { createSampleCourse } from './phishing.ts';
import { accordion, flashcards, image, lesson, quiz, scene, templateCourse, text } from './build.ts';

export type BlockKind = 'text' | 'image' | 'accordion' | 'flashcards' | 'quiz';

export interface CourseTemplate {
	slug: string;
	title: string;
	/** One line that sells it. */
	tagline: string;
	description: string;
	category: 'Workplace' | 'Compliance' | 'Customers' | 'Education' | 'Sales';
	minutes: number;
	accent: string;
	/** The lesson outline shown on the site before anyone opens it. */
	outline: { title: string; blocks: BlockKind[] }[];
	/** Who it's for, by use-case slug. */
	useCases: string[];
	build: () => Course;
}

const onboarding = (): Course =>
	templateCourse({
		title: 'Your First Week',
		description: 'Everything a new starter needs before Friday: who we are, how we work, and where to get help.',
		theme: { accentColor: '#4f46e5', fontFamily: 'rounded' },
		passingScore: 70,
		lessons: [
			lesson('Welcome aboard', [
				text(
					'<h2>You made it. Here’s what this week looks like.</h2><p>This short course gets you from “where’s the kitchen?” to “I know who to ask” in about fifteen minutes.</p><ul><li>Who we are and what we care about</li><li>The tools you’ll use every day</li><li>Where to go when you’re stuck</li></ul>'
				),
				image(
					scene('#eef2ff', '#4f46e5', '<rect x="250" y="110" width="300" height="200" rx="20" fill="#fff" stroke="#4f46e5" stroke-width="8"/><circle cx="350" cy="190" r="30" fill="#c7d2fe"/><circle cx="450" cy="190" r="30" fill="#a5b4fc"/><path d="M310 270 q40 -40 80 0 M410 270 q40 -40 80 0" fill="none" stroke="#4f46e5" stroke-width="8" stroke-linecap="round"/>'),
					'Two smiling faces in a welcome card',
					'Day one: names, faces and a fresh laptop.'
				)
			]),
			lesson('How we work', [
				accordion([
					['Our hours', 'Core hours are 10:00 to 16:00 in your time zone. Outside them, work when you work best.'],
					['Meetings', 'Every meeting has an agenda and an owner. No agenda? Decline it, politely.'],
					['Writing things down', 'Decisions live in the shared handbook, not in chat. If it isn’t written down, it didn’t happen.']
				]),
				flashcards([
					['Handbook', 'The single source of truth for policies, processes and decisions.'],
					['Buddy', 'A teammate outside your team who answers the questions you feel silly asking.'],
					['Help desk', 'Laptop, access or password problems. Open a ticket; don’t wait it out.']
				])
			]),
			lesson('Quick check', [
				quiz(
					'You can’t open a tool you need for your first task. What do you do?',
					['Open a help desk ticket', 'Wait until someone notices', 'Borrow a colleague’s login'],
					0,
					'The help desk fixes access fast, and sharing logins breaks our security rules.'
				),
				quiz(
					'Where is a team decision recorded?',
					['In a direct message', 'In the shared handbook', 'Nowhere, everyone remembers'],
					1,
					'If it isn’t in the handbook, the next new starter can’t find it.'
				)
			])
		]
	});

const conduct = (): Course =>
	templateCourse({
		title: 'Code of Conduct Refresher',
		description: 'The annual refresher, without the hour-long slideshow. Real situations, clear answers, a score your auditors can see.',
		theme: { accentColor: '#b91c1c', fontFamily: 'serif' },
		passingScore: 80,
		lessons: [
			lesson('Why this matters', [
				text(
					'<h2>Rules are easy. Grey areas are hard.</h2><p>Most conduct problems don’t start with bad people. They start with a small decision made in a hurry. This refresher walks through the moments that trip people up.</p>'
				),
				accordion([
					['Gifts and hospitality', 'Accept nothing that could make someone think you owe them. If in doubt, declare it.'],
					['Conflicts of interest', 'A friend’s company bidding for work? Tell your manager before the decision, not after.'],
					['Speaking up', 'You can raise a concern anonymously, and retaliation against anyone who does is itself a breach.']
				])
			]),
			lesson('Scenarios', [
				quiz(
					'A supplier offers you concert tickets the week before contracts are signed. What do you do?',
					['Accept, it’s only one evening', 'Decline and log the offer', 'Accept and give them to a friend'],
					1,
					'Timing matters. Anything offered during a decision is a red flag, so decline and record it.',
					2
				),
				quiz(
					'You notice a colleague altering expense receipts. What is the right first step?',
					['Confront them in public', 'Ignore it, it’s not your job', 'Report it through the speak-up channel'],
					2,
					'The speak-up channel protects you and makes sure it’s looked at properly.',
					2
				)
			])
		]
	});

const customerOnboarding = (): Course =>
	templateCourse({
		title: 'Get Started With Your Account',
		description: 'Customer education that turns sign-ups into active users: the three things to set up first, and how to know it worked.',
		theme: { accentColor: '#0369a1', fontFamily: 'sans' },
		passingScore: 0,
		lessons: [
			lesson('Set up in three steps', [
				text('<h2>Ten minutes now saves you hours later.</h2><p>Follow these three steps in order. Each one unlocks the next.</p><ol><li>Invite your team</li><li>Connect your data</li><li>Build your first report</li></ol>'),
				accordion([
					['1. Invite your team', 'Settings, then People, then Invite. Teammates get an email and join your workspace.'],
					['2. Connect your data', 'Pick a source from Integrations. Most connect in under a minute.'],
					['3. Build your first report', 'Start from a report template and change one thing. You can’t break anything.']
				])
			]),
			lesson('Make it stick', [
				flashcards([
					['Workspace', 'Your team’s shared home. Everything you build lives here.'],
					['Integration', 'A live connection to another tool, so your data stays up to date.'],
					['Report', 'A saved view of your data you can share with a link.']
				]),
				quiz('What should you do first?', ['Build a report', 'Invite your team', 'Change the colour scheme'], 1, 'Reports are more useful when the people who need them are already in.')
			])
		]
	});

const waterCycle = (): Course =>
	templateCourse({
		title: 'The Water Cycle',
		description: 'A ready-to-teach science unit for ages 10 to 12: evaporation, condensation, precipitation and collection.',
		theme: { accentColor: '#0e7490', fontFamily: 'rounded' },
		passingScore: 60,
		lessons: [
			lesson('Where does rain come from?', [
				text('<h2>The same water, going round and round</h2><p>The water in your glass might once have been in a cloud, an ocean or a glacier. It keeps moving in a loop called the <strong>water cycle</strong>.</p>'),
				image(
					scene('#ecfeff', '#0e7490', '<circle cx="660" cy="90" r="46" fill="#fde68a"/><ellipse cx="300" cy="110" rx="90" ry="40" fill="#fff" stroke="#0e7490" stroke-width="6"/><path d="M260 170 v30 M300 170 v30 M340 170 v30" stroke="#0e7490" stroke-width="8" stroke-linecap="round"/><path d="M560 300 q20 -60 40 -120 M600 300 q20 -60 40 -120" stroke="#0e7490" stroke-width="6" stroke-dasharray="10 12" fill="none"/>'),
					'A sun warms the sea, water rises, a cloud forms and rain falls',
					'Sun, cloud, rain, sea. Then round again.'
				)
			]),
			lesson('The four stages', [
				flashcards([
					['Evaporation', 'The sun heats water and it rises into the air as water vapour.'],
					['Condensation', 'Vapour cools high up and turns into tiny droplets that form clouds.'],
					['Precipitation', 'Droplets join together and fall as rain, snow, sleet or hail.'],
					['Collection', 'Water gathers in rivers, lakes, oceans and underground, ready to start again.']
				])
			]),
			lesson('Show what you know', [
				quiz('What makes water evaporate?', ['Wind', 'Heat from the sun', 'The moon'], 1, 'The sun’s heat turns liquid water into vapour.'),
				quiz('Clouds form during which stage?', ['Condensation', 'Collection', 'Precipitation'], 0, 'Cooling vapour condenses into droplets, and droplets make clouds.')
			])
		]
	});

const discovery = (): Course =>
	templateCourse({
		title: 'Discovery Calls That Close',
		description: 'A sales playbook in course form: the questions that uncover real pain, and the mistakes that kill deals early.',
		theme: { accentColor: '#c2410c', fontFamily: 'sans' },
		passingScore: 80,
		lessons: [
			lesson('Talk less, learn more', [
				text('<h2>The best discovery calls are 70% listening.</h2><p>Your job on a first call isn’t to pitch. It’s to find out whether there’s a problem worth solving, and who feels it most.</p>'),
				accordion([
					['Open with their world', '“Walk me through how you handle this today.” Then stop talking.'],
					['Find the cost', '“What happens if this doesn’t get fixed this quarter?” Pain without cost isn’t urgent.'],
					['Map the decision', '“Who else will want a say in this?” Find the buying group before it finds you.']
				])
			]),
			lesson('Practice', [
				flashcards([
					['Pain', 'A problem the buyer admits to, in their own words.'],
					['Impact', 'What the pain costs in money, time or risk.'],
					['Champion', 'Someone inside who wants you to win and will tell you how.']
				]),
				quiz(
					'Ten minutes in, the buyer asks for pricing. Best response?',
					['Give the full price list', 'Give a range, then ask what budget they’ve set aside', 'Refuse to discuss price'],
					1,
					'A range keeps trust, and the question tells you whether the deal is real.'
				)
			])
		]
	});

export const TEMPLATES: readonly CourseTemplate[] = [
	{
		slug: 'spot-the-phish',
		title: 'Spotting Phishing Emails',
		tagline: 'Security awareness people actually finish.',
		description: 'Ten minutes on recognising and reporting phishing, with an illustrated intro, flip cards for red flags and a scored knowledge check.',
		category: 'Compliance',
		minutes: 10,
		accent: '#0f766e',
		outline: [
			{ title: 'Why phishing matters', blocks: ['text', 'image', 'accordion'] },
			{ title: 'Red flags to look for', blocks: ['text', 'flashcards'] },
			{ title: 'Check your understanding', blocks: ['text', 'quiz', 'quiz'] }
		],
		useCases: ['compliance-training', 'employee-onboarding'],
		build: () => createSampleCourse()
	},
	{
		slug: 'first-week',
		title: 'Your First Week',
		tagline: 'Onboarding that answers the question before it’s asked.',
		description: 'A warm, practical welcome: how the team works, the tools to know, and where to get help. Ends with a two-question check.',
		category: 'Workplace',
		minutes: 15,
		accent: '#4f46e5',
		outline: [
			{ title: 'Welcome aboard', blocks: ['text', 'image'] },
			{ title: 'How we work', blocks: ['accordion', 'flashcards'] },
			{ title: 'Quick check', blocks: ['quiz', 'quiz'] }
		],
		useCases: ['employee-onboarding'],
		build: onboarding
	},
	{
		slug: 'code-of-conduct',
		title: 'Code of Conduct Refresher',
		tagline: 'The annual refresher, minus the hour-long slideshow.',
		description: 'Grey-area scenarios with limited attempts and an 80% pass mark, so completion and scores land in your LMS for the audit.',
		category: 'Compliance',
		minutes: 12,
		accent: '#b91c1c',
		outline: [
			{ title: 'Why this matters', blocks: ['text', 'accordion'] },
			{ title: 'Scenarios', blocks: ['quiz', 'quiz'] }
		],
		useCases: ['compliance-training'],
		build: conduct
	},
	{
		slug: 'customer-getting-started',
		title: 'Get Started With Your Account',
		tagline: 'Turn sign-ups into active customers.',
		description: 'Customer education in three steps, with a glossary of flip cards. Export it as a website and link it from your welcome email.',
		category: 'Customers',
		minutes: 8,
		accent: '#0369a1',
		outline: [
			{ title: 'Set up in three steps', blocks: ['text', 'accordion'] },
			{ title: 'Make it stick', blocks: ['flashcards', 'quiz'] }
		],
		useCases: ['customer-education'],
		build: customerOnboarding
	},
	{
		slug: 'water-cycle',
		title: 'The Water Cycle',
		tagline: 'A science unit you can teach tomorrow.',
		description: 'Evaporation to collection for ages 10 to 12, with an illustration, four flip cards and a friendly quiz.',
		category: 'Education',
		minutes: 10,
		accent: '#0e7490',
		outline: [
			{ title: 'Where does rain come from?', blocks: ['text', 'image'] },
			{ title: 'The four stages', blocks: ['flashcards'] },
			{ title: 'Show what you know', blocks: ['quiz', 'quiz'] }
		],
		useCases: ['teachers-and-schools'],
		build: waterCycle
	},
	{
		slug: 'discovery-calls',
		title: 'Discovery Calls That Close',
		tagline: 'Your sales playbook, finally in a format reps finish.',
		description: 'The questions that uncover real pain, the vocabulary every rep needs, and a scenario that tests judgment, not memory.',
		category: 'Sales',
		minutes: 12,
		accent: '#c2410c',
		outline: [
			{ title: 'Talk less, learn more', blocks: ['text', 'accordion'] },
			{ title: 'Practice', blocks: ['flashcards', 'quiz'] }
		],
		useCases: ['sales-enablement'],
		build: discovery
	}
];

export function getTemplate(slug: string): CourseTemplate | undefined {
	return TEMPLATES.find((template) => template.slug === slug);
}
