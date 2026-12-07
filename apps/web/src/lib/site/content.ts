/**
 * Copy for the public site. Kept in one place so the nav, pages, footer and search agree.
 * Help article bodies are trusted HTML written here, never user input.
 */

export interface UseCase {
	slug: string;
	title: string;
	/** Shown in menus. */
	short: string;
	headline: string;
	intro: string;
	pains: string[];
	wins: { title: string; body: string }[];
	templates: string[];
	icon: 'briefcase' | 'shield' | 'users' | 'trending' | 'school' | 'sparkles';
}

export const USE_CASES: readonly UseCase[] = [
	{
		slug: 'employee-onboarding',
		title: 'Employee onboarding',
		short: 'Get new starters productive in days, not weeks.',
		headline: 'Stop re-explaining the same things to every new starter.',
		intro: 'Write it once as a course. Every new hire gets the same clear welcome, at their own pace, on any device, and you see who finished.',
		pains: ['Onboarding lives in twelve docs and three people’s heads', 'Every manager tells it differently', 'Nobody knows who actually read the handbook'],
		wins: [
			{ title: 'One welcome, every time', body: 'Text, images and accordions turn the handbook into something people read.' },
			{ title: 'Checks that matter', body: 'A two-question knowledge check confirms the essentials landed.' },
			{ title: 'Tracked in your LMS', body: 'Export SCORM 1.2 and completion shows up next to everything else.' }
		],
		templates: ['first-week', 'spot-the-phish'],
		icon: 'briefcase'
	},
	{
		slug: 'compliance-training',
		title: 'Compliance training',
		short: 'Pass the audit with courses people finish.',
		headline: 'Compliance training people finish, with scores auditors accept.',
		intro: 'Scenario questions, a pass mark, limited attempts and SCORM tracking. Your LMS records completion, score and pass/fail for every learner.',
		pains: ['Hour-long slideshows nobody remembers', 'Click-through quizzes that reveal the answers', 'Proving completion takes a spreadsheet and a prayer'],
		wins: [
			{ title: 'Answers stay hidden', body: 'The right answer is only shown once it can’t be used to game the score.' },
			{ title: 'Pass marks and attempts', body: 'Set the passing score per course and an attempt limit per question.' },
			{ title: 'Audit-ready records', body: 'SCORM 1.2 sends completion, score, pass/fail and time to your LMS.' }
		],
		templates: ['code-of-conduct', 'spot-the-phish'],
		icon: 'shield'
	},
	{
		slug: 'customer-education',
		title: 'Customer education',
		short: 'Turn sign-ups into confident, active customers.',
		headline: 'Your best support agent is a ten-minute course.',
		intro: 'Teach customers the three things that make them stick. Export as a plain website and link it from your welcome email, help centre or app.',
		pains: ['The same “how do I start?” tickets every day', 'Docs that explain features, not outcomes', 'Customers who churn before they see the value'],
		wins: [
			{ title: 'Publish anywhere', body: 'The website export is plain HTML. Host it on any static host or your own site.' },
			{ title: 'On brand', body: 'Pick your accent colour and font so it looks like yours.' },
			{ title: 'Works on phones', body: 'The player adapts to any screen, so customers learn where they are.' }
		],
		templates: ['customer-getting-started'],
		icon: 'users'
	},
	{
		slug: 'sales-enablement',
		title: 'Sales enablement',
		short: 'Ship the playbook reps actually use.',
		headline: 'Turn your sales playbook into practice, not a PDF.',
		intro: 'Short lessons, flip-card vocabulary and judgment-based scenarios. New reps ramp faster, and you know who is ready to take calls.',
		pains: ['Playbooks that sit unread in a shared drive', 'Ramp time measured in quarters', 'No way to tell who’s ready'],
		wins: [
			{ title: 'Practise judgment', body: 'Scenario questions test what a rep would do, not what they memorised.' },
			{ title: 'Update in minutes', body: 'Change the pitch, re-export, done. No agency, no ticket.' },
			{ title: 'Readiness you can see', body: 'Scores and pass/fail land in your LMS for every rep.' }
		],
		templates: ['discovery-calls'],
		icon: 'trending'
	},
	{
		slug: 'teachers-and-schools',
		title: 'Teachers and schools',
		short: 'Build a lesson students can do on their own.',
		headline: 'Build tomorrow’s lesson tonight. In one sitting.',
		intro: 'Make self-paced units with pictures, flip cards and friendly quizzes. Upload to your school’s LMS or share as a website.',
		pains: ['Hours lost wrestling with authoring tools', 'Worksheets that don’t check answers', 'Every platform wants a different format'],
		wins: [
			{ title: 'Built for real lessons', body: 'Flashcards and quizzes give students instant feedback.' },
			{ title: 'Any LMS', body: 'SCORM 1.2 works in the major school and university platforms.' },
			{ title: 'Free while in early access', body: 'No licence to justify, no budget to find.' }
		],
		templates: ['water-cycle'],
		icon: 'school'
	},
	{
		slug: 'course-creators',
		title: 'Independent creators',
		short: 'Package what you know into a course you own.',
		headline: 'Your expertise, packaged as a course you own outright.',
		intro: 'No platform lock-in and no revenue share. Export a self-contained website or SCORM package and put it wherever your audience is.',
		pains: ['Course platforms that take a cut forever', 'Content trapped in someone else’s format', 'Tools priced for enterprises'],
		wins: [
			{ title: 'You own the files', body: 'Every export is a zip you keep. Host it, sell it, sign it over.' },
			{ title: 'Looks like you', body: 'Your colour, your font, your voice.' },
			{ title: 'Open source', body: 'Syllaro is MIT licensed. Nothing here can be taken away from you.' }
		],
		templates: ['customer-getting-started', 'discovery-calls'],
		icon: 'sparkles'
	}
];

export interface Feature {
	id: string;
	title: string;
	short: string;
	body: string;
	href: string;
}

export const FEATURES: readonly Feature[] = [
	{ id: 'blocks', title: 'Block editor', short: 'Text, images, accordions, flashcards, quizzes.', body: 'Lessons are stacks of blocks. Add, reorder and duplicate them; every change autosaves and undo works everywhere.', href: '/features#blocks' },
	{ id: 'quizzes', title: 'Knowledge checks', short: 'Scored questions that can’t be gamed.', body: 'Multiple choice with feedback, an optional attempt limit, and answers that stay hidden until they can’t help a guess.', href: '/features#quizzes' },
	{ id: 'player', title: 'Learner player', short: 'Progress, scoring, pass/fail, summary.', body: 'What learners see: a clean player with a progress bar, lesson menu, score and a summary screen. Works on phones.', href: '/features#player' },
	{ id: 'themes', title: 'Themes', short: 'Your colour, your font, your pass mark.', body: 'Pick an accent colour, one of three type styles and the passing score. The whole course follows.', href: '/features#themes' },
	{ id: 'export', title: 'SCORM and web export', short: 'One click to any LMS or website.', body: 'SCORM 1.2 tracks completion, score, pass/fail, time and resume position. The website export is plain HTML.', href: '/features#export' },
	{ id: 'templates', title: 'Templates', short: 'Finished courses you can make your own.', body: 'Start from a complete course for onboarding, compliance, customers, classrooms or sales.', href: '/templates' }
];

export interface HelpArticle {
	slug: string;
	title: string;
	summary: string;
	section: 'Getting started' | 'Building' | 'Publishing' | 'Account';
	html: string;
}

export const HELP_ARTICLES: readonly HelpArticle[] = [
	{
		slug: 'getting-started',
		title: 'Make your first course in five minutes',
		summary: 'Create a course, add a lesson, add blocks, preview.',
		section: 'Getting started',
		html: `<ol><li>Open <a href="/create">the course builder</a> and type a title, then choose <strong>Create</strong>. Or start from a <a href="/templates">template</a>.</li><li>Name the first lesson in the left sidebar. Add more lessons with <strong>Add lesson</strong>.</li><li>Choose <strong>Add block</strong> and pick a block type. Fill it in right where it appears.</li><li>Choose <strong>Preview</strong> to click through as a learner.</li><li>When it looks right, choose <strong>Export</strong>.</li></ol><p>Everything saves as you type. You’ll see <em>Saved</em> in the top bar.</p>`
	},
	{
		slug: 'blocks',
		title: 'The five block types',
		summary: 'What each block does and when to use it.',
		section: 'Building',
		html: `<dl><dt>Text</dt><dd>Rich text with headings and lists. The backbone of most lessons.</dd><dt>Image</dt><dd>Paste a link or upload a picture. Always add alt text so screen readers can describe it.</dd><dt>Accordion</dt><dd>Expandable sections. Great for detail that not everyone needs.</dd><dt>Flashcards</dt><dd>Cards learners flip. Use them for terms, definitions and quick recall.</dd><dt>Knowledge check</dt><dd>A scored multiple-choice question. It counts toward the learner’s score.</dd></dl><p>Reorder blocks with the arrows on each block, or duplicate one to reuse its layout.</p>`
	},
	{
		slug: 'knowledge-checks',
		title: 'Knowledge checks and scoring',
		summary: 'How scores, pass marks and attempt limits work.',
		section: 'Building',
		html: `<p>Every knowledge check counts equally toward the score. The learner passes when their score reaches the course’s passing score (80% by default; change it in <strong>Course settings</strong>).</p><p>Set <strong>Attempts</strong> on a question to limit retries. The correct answer is only revealed once the learner can’t use it to change their score, so the score reflects what they know.</p>`
	},
	{
		slug: 'themes',
		title: 'Change colours, fonts and the pass mark',
		summary: 'Make a course look like it belongs to you.',
		section: 'Building',
		html: `<p>Open <strong>Course settings</strong> from the gear icon in the editor’s top bar. Choose an accent colour, a type style (sans, serif or rounded) and the passing score. The preview and every export follow the theme.</p>`
	},
	{
		slug: 'preview',
		title: 'Preview like a learner',
		summary: 'See progress, scoring and the summary screen before you publish.',
		section: 'Building',
		html: `<p>Choose <strong>Preview</strong> in the editor. You get exactly what learners get: lesson menu, progress bar, scoring and the summary screen. Progress isn’t saved in preview, and <strong>Restart</strong> starts over.</p>`
	},
	{
		slug: 'export-to-your-lms',
		title: 'Export to your LMS with SCORM 1.2',
		summary: 'Download a SCORM package and upload it to any SCORM 1.2 LMS.',
		section: 'Publishing',
		html: `<ol><li>In the editor, choose <strong>Export</strong>, then <strong>SCORM 1.2</strong>. A zip downloads.</li><li>In your LMS, add a new SCORM course or activity and upload the zip as it is. Don’t unzip it.</li><li>Launch it once as a test learner to check it records progress.</li></ol><p>The package reports completion, score, pass/fail, time spent and the learner’s place, so they can pick up where they left off.</p>`
	},
	{
		slug: 'publish-as-a-website',
		title: 'Publish as a website',
		summary: 'Put a course on any web host with no LMS at all.',
		section: 'Publishing',
		html: `<p>Choose <strong>Export</strong>, then <strong>Website</strong>. Unzip the download and upload the folder to any static web host. Open <code>index.html</code> and the course runs. There’s no tracking in this format, so it suits public and customer-facing courses.</p>`
	},
	{
		slug: 'images',
		title: 'Images and uploads',
		summary: 'Upload pictures, add alt text, and how they’re stored.',
		section: 'Building',
		html: `<p>In an image block, paste a link or choose <strong>Upload</strong>. Uploaded images are stored as files next to the course, not inside it, so courses stay fast. Exports include every image the course uses.</p>`
	},
	{
		slug: 'undo-and-autosave',
		title: 'Undo, redo and autosave',
		summary: 'Shortcuts, and what happens with two tabs open.',
		section: 'Building',
		html: `<p>Press <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>Z</kbd> to undo and <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> to redo. Changes save automatically. If the same course is saved from another tab, the editor stops and asks you to reload instead of overwriting newer work.</p>`
	},
	{
		slug: 'accounts',
		title: 'Accounts and signing in',
		summary: 'When Syllaro asks you to sign in, and why.',
		section: 'Account',
		html: `<p>On your own computer Syllaro runs for one person and needs no account. Hosted copies use accounts so each person sees only their own courses. Create one from the <a href="/create/login">sign-in page</a> with an email and password, then confirm it from the email we send.</p>`
	}
];

export function getHelpArticle(slug: string): HelpArticle | undefined {
	return HELP_ARTICLES.find((article) => article.slug === slug);
}

export function getUseCase(slug: string): UseCase | undefined {
	return USE_CASES.find((useCase) => useCase.slug === slug);
}
