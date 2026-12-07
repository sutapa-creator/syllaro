import { error } from '@sveltejs/kit';
import { getHelpArticle } from '#lib/site/content.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const article = getHelpArticle(params.slug);
	if (!article) error(404, 'We couldn’t find that help article.');
	return { article };
};
