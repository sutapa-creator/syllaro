import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { safeRedirectTarget } from '#lib/server/backend.ts';
import { APP_HOME } from '#lib/paths.ts';

const MIN_PASSWORD_LENGTH = 8;

export const load: PageServerLoad = async ({ locals, url }) => {
	// Without accounts, or when already signed in, there is nothing to do here.
	if (!locals.hasAccounts || locals.user) redirect(303, safeRedirectTarget(url.searchParams.get('redirectTo')));
	return {
		redirectTo: safeRedirectTarget(url.searchParams.get('redirectTo')),
		confirmFailed: url.searchParams.has('confirmFailed')
	};
};

function readForm(form: FormData) {
	return {
		email: String(form.get('email') ?? '').trim(),
		password: String(form.get('password') ?? ''),
		redirectTo: safeRedirectTarget(String(form.get('redirectTo') ?? APP_HOME))
	};
}

export const actions: Actions = {
	signIn: async ({ request, locals }) => {
		const { email, password, redirectTo } = readForm(await request.formData());
		if (!locals.supabase) redirect(303, APP_HOME);
		if (!email || !password) return fail(400, { email, message: 'Enter your email and password.' });

		const { error } = await locals.supabase.auth.signInWithPassword({ email, password });
		if (error) return fail(400, { email, message: 'That email and password don’t match an account.' });
		redirect(303, redirectTo);
	},

	signUp: async ({ request, locals, url }) => {
		const { email, password } = readForm(await request.formData());
		if (!locals.supabase) redirect(303, APP_HOME);
		if (!email) return fail(400, { email, message: 'Enter your email address.' });
		if (password.length < MIN_PASSWORD_LENGTH) {
			return fail(400, { email, message: `Use a password of at least ${MIN_PASSWORD_LENGTH} characters.` });
		}

		const { data, error } = await locals.supabase.auth.signUp({
			email,
			password,
			options: { emailRedirectTo: `${url.origin}/auth/confirm` }
		});
		if (error) return fail(400, { email, message: error.message });
		// With email confirmation on (Supabase's default), there is no session until the link is clicked.
		if (!data.session) return { email, sent: true };
		redirect(303, APP_HOME);
	}
};
