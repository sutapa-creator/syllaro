import { fail, redirect } from '@sveltejs/kit';
import { createCourse } from '@syllaro/course-schema';
import type { Actions, PageServerLoad } from './$types';
import { createSampleCourse } from '#lib/server/courses/sample-course.ts';
import { coursePath } from '#lib/paths.ts';

const MAX_TITLE_LENGTH = 200;

export const load: PageServerLoad = async ({ locals }) => {
	return { courses: await locals.courses.list(), user: locals.user };
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const form = await request.formData();
		const title = String(form.get('title') ?? '').trim();

		if (!title) return fail(400, { title, message: 'Give your course a title.' });
		if (title.length > MAX_TITLE_LENGTH) {
			return fail(400, { title, message: `Keep the title under ${MAX_TITLE_LENGTH} characters.` });
		}

		const course = await locals.courses.save(createCourse({ title }));
		redirect(303, coursePath(course.id));
	},

	sample: async ({ locals }) => {
		const course = await locals.courses.save(createSampleCourse());
		redirect(303, coursePath(course.id));
	},

	delete: async ({ request, locals }) => {
		const form = await request.formData();
		const id = String(form.get('id') ?? '');
		const isDeleted = await locals.courses.delete(id);
		if (!isDeleted) return fail(404, { message: 'That course no longer exists.' });
		await locals.assets.removeAll(id);
		return { deleted: id };
	}
};
