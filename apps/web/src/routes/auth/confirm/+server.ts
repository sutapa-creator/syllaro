import { redirect } from '@sveltejs/kit';
import type { EmailOtpType } from '@supabase/supabase-js';
import type { RequestHandler } from './$types';
import { safeRedirectTarget } from '#lib/server/backend.ts';
import { APP_HOME, LOGIN_PATH } from '#lib/paths.ts';

/**
 * Where the link in Supabase's confirmation email lands. Supports both the token-hash link
 * (recommended email template) and the PKCE code link, then signs the user in.
 */
export const GET: RequestHandler = async ({ url, locals }) => {
	if (!locals.supabase) redirect(303, APP_HOME);
	const next = safeRedirectTarget(url.searchParams.get('next'));

	const tokenHash = url.searchParams.get('token_hash');
	const type = url.searchParams.get('type') as EmailOtpType | null;
	const code = url.searchParams.get('code');

	const { error } = tokenHash && type
		? await locals.supabase.auth.verifyOtp({ token_hash: tokenHash, type })
		: code
			? await locals.supabase.auth.exchangeCodeForSession(code)
			: { error: new Error('Missing confirmation token') };

	redirect(303, error ? `${LOGIN_PATH}?confirmFailed=1` : next);
};
