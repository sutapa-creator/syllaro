import { error, redirect } from '@sveltejs/kit';
import { getTemplate } from '#lib/templates/index.ts';
import { coursePath } from '#lib/paths.ts';
import type { Actions, PageServerLoad } from './$types';

/** "Use this template" on the public site lands here, after sign-in when accounts are on. */
export const load: PageServerLoad = ({ params }) => {
	const template = getTemplate(params.slug);
	if (!template) error(404, 'We don’t have a template called that.');
	const { build: _build, ...details } = template;
	return { template: details };
};

export const actions: Actions = {
	default: async ({ params, locals }) => {
		const template = getTemplate(params.slug);
		if (!template) error(404, 'We don’t have a template called that.');
		const course = await locals.courses.save(template.build());
		redirect(303, coursePath(course.id));
	}
};
