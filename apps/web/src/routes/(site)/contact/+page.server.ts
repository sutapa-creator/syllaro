import { fail } from '@sveltejs/kit';
import { logger } from '#lib/server/logger.ts';
import type { Actions, PageServerLoad } from './$types';

const TOPICS = ['Question', 'Feedback', 'Bug report', 'Partnership', 'Something else'] as const;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const load: PageServerLoad = () => ({
	topics: TOPICS,
	/** Set CONTACT_EMAIL to show a direct address next to the form. */
	contactEmail: process.env.CONTACT_EMAIL?.trim() || null
});

export const actions: Actions = {
	default: async ({ request }) => {
		const form = await request.formData();
		const values = {
			name: String(form.get('name') ?? '').trim().slice(0, 200),
			email: String(form.get('email') ?? '').trim().slice(0, 320),
			topic: String(form.get('topic') ?? ''),
			message: String(form.get('message') ?? '').trim().slice(0, 5000)
		};

		// Bots fill in every field, including this one that people never see.
		if (String(form.get('website') ?? '')) return { sent: true };

		if (!values.name) return fail(400, { ...values, error: 'Tell us your name.' });
		if (!EMAIL_PATTERN.test(values.email)) return fail(400, { ...values, error: 'Enter an email address we can reply to.' });
		if (values.message.length < 10) return fail(400, { ...values, error: 'Tell us a little more, at least a sentence.' });
		const topic = (TOPICS as readonly string[]).includes(values.topic) ? values.topic : 'Something else';

		// Messages go to the server log until an inbox or email service is connected.
		logger.info({ contact: { ...values, topic } }, 'Contact form message');
		return { sent: true };
	}
};
