import { TEMPLATES } from '../templates/index.ts';
import { FEATURES, HELP_ARTICLES, USE_CASES } from './content.ts';

export type SearchKind = 'Page' | 'Feature' | 'Template' | 'Use case' | 'Help';

export interface SearchEntry {
	title: string;
	description: string;
	href: string;
	kind: SearchKind;
	/** Extra words people might type that aren't in the title or description. */
	keywords?: string;
}

const PAGES: SearchEntry[] = [
	{ title: 'Start building', description: 'Open the course builder and make a course.', href: '/create', kind: 'Page', keywords: 'create new course editor dashboard app sign in' },
	{ title: 'Features', description: 'Everything Syllaro does, in one place.', href: '/features', kind: 'Page', keywords: 'product' },
	{ title: 'Templates', description: 'Finished courses to start from.', href: '/templates', kind: 'Page' },
	{ title: 'Use cases', description: 'How teams use Syllaro.', href: '/use-cases', kind: 'Page' },
	{ title: 'Help centre', description: 'Guides for building and publishing courses.', href: '/help', kind: 'Page', keywords: 'support docs faq' },
	{ title: 'About us', description: 'Why Syllaro exists and what we believe.', href: '/about', kind: 'Page', keywords: 'company team mission open source mit' },
	{ title: 'Contact', description: 'Questions, ideas or partnerships.', href: '/contact', kind: 'Page', keywords: 'email message talk sales support' },
	{ title: 'Sign in', description: 'Sign in or create an account.', href: '/create/login', kind: 'Page', keywords: 'login account register sign up' }
];

export const SEARCH_INDEX: readonly SearchEntry[] = [
	...PAGES,
	...FEATURES.filter((feature) => !feature.href.startsWith('/templates')).map((feature) => ({ title: feature.title, description: feature.body, href: feature.href, kind: 'Feature' as const, keywords: feature.short })),
	...TEMPLATES.map((template) => ({
		title: template.title,
		description: template.tagline,
		href: `/templates/${template.slug}`,
		kind: 'Template' as const,
		keywords: `${template.category} ${template.description}`
	})),
	...USE_CASES.map((useCase) => ({ title: useCase.title, description: useCase.short, href: `/use-cases/${useCase.slug}`, kind: 'Use case' as const, keywords: useCase.intro })),
	...HELP_ARTICLES.map((article) => ({
		title: article.title,
		description: article.summary,
		href: `/help/${article.slug}`,
		kind: 'Help' as const,
		keywords: article.html.replace(/<[^>]+>/g, ' ')
	}))
];

const words = (text: string) => text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);

/** Every word typed must appear somewhere; title hits rank above description and keyword hits. */
export function searchSite(query: string, index: readonly SearchEntry[] = SEARCH_INDEX, limit = 8): SearchEntry[] {
	const terms = words(query);
	if (terms.length === 0) return [];

	const scored: { entry: SearchEntry; score: number }[] = [];
	for (const entry of index) {
		const title = words(entry.title);
		const description = words(entry.description);
		const keywords = words(entry.keywords ?? '');
		let score = 0;
		let isMatch = true;
		for (const term of terms) {
			const hit = (list: string[]) => list.some((word) => word.startsWith(term));
			if (hit(title)) score += 10;
			else if (hit(description)) score += 4;
			else if (hit(keywords)) score += 1;
			else {
				isMatch = false;
				break;
			}
		}
		if (isMatch) scored.push({ entry, score: score + (entry.kind === 'Page' ? 1 : 0) });
	}
	return scored
		.sort((a, b) => b.score - a.score)
		.slice(0, limit)
		.map(({ entry }) => entry);
}
