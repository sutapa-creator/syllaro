import { error } from '@sveltejs/kit';
import { getTemplate } from '#lib/templates/index.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const template = getTemplate(params.slug);
	if (!template) error(404, 'We don’t have a template called that.');
	// Functions can't be sent from server to browser, so pass the plain fields.
	const { build: _build, ...details } = template;
	return { template: details };
};
