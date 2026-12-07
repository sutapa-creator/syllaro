import { error } from '@sveltejs/kit';
import { getTemplate } from '#lib/templates/index.ts';
import type { PageLoad } from './$types';

// The player sanitizes HTML with DOMPurify, which needs a real browser DOM.
export const ssr = false;

/** A template running in the real player, for the public site's demos. Nothing is saved. */
export const load: PageLoad = ({ params }) => {
	const template = getTemplate(params.slug);
	if (!template) error(404, 'Template not found');
	return { title: template.title, course: template.build() };
};
