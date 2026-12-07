import { error } from '@sveltejs/kit';
import { EXPORTERS } from '@syllaro/exporters';
import type { PageServerLoad } from './$types';

// The editor is fully interactive and uses browser-only libraries (Tiptap), so it renders in the browser.
export const ssr = false;

export const load: PageServerLoad = async ({ params, locals }) => {
	const course = await locals.courses.get(params.id);
	if (!course) error(404, 'Course not found');

	// Only labels go to the browser; the exporters themselves run on the server.
	const exportOptions = EXPORTERS.map(({ format, label, description }) => ({ format, label, description }));
	return { course, exportOptions };
};
