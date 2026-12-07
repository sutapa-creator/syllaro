import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

// The player sanitizes HTML with DOMPurify, which needs a real browser DOM.
export const ssr = false;

export const load: PageServerLoad = async ({ params, locals }) => {
	const course = await locals.courses.get(params.id);
	if (!course) error(404, 'Course not found');
	return { course };
};
