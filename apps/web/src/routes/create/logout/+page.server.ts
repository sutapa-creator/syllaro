import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { APP_HOME, LOGIN_PATH } from '#lib/paths.ts';

export const load: PageServerLoad = async () => redirect(303, APP_HOME);

export const actions: Actions = {
	default: async ({ locals }) => {
		await locals.supabase?.auth.signOut();
		redirect(303, locals.hasAccounts ? LOGIN_PATH : APP_HOME);
	}
};
