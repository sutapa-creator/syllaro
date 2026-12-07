import type { RequestEvent } from '@sveltejs/kit';
import { LOCAL_ACCOUNT } from '@syllaro/entitlements';
import { logger } from './logger.ts';
import { assets as localAssets, courses as localCourses } from './courses/index.ts';
import { readSupabaseConfig } from './supabase/config.ts';
import { createRequestClient } from './supabase/client.ts';
import { createSupabaseCourseRepository } from './supabase/course-repository.ts';
import { createSupabaseAssetStore } from './supabase/asset-store.ts';
import { loadAccount } from './supabase/account.ts';

/** Read once at startup: Supabase if configured, otherwise local files for a single user. */
const supabaseConfig = readSupabaseConfig(process.env);
if (supabaseConfig) logger.info({ url: supabaseConfig.url }, 'Using Supabase for accounts and storage');

export const hasAccounts = supabaseConfig !== null;

/**
 * Fills `event.locals` for one request: who is signed in, and where their courses and images live.
 * Routes only use `locals.courses` / `locals.assets`, never a storage backend directly.
 */
export async function attachBackend(event: RequestEvent): Promise<void> {
	if (!supabaseConfig) {
		Object.assign(event.locals, {
			user: null,
			account: LOCAL_ACCOUNT,
			courses: localCourses,
			assets: localAssets,
			hasAccounts: false,
			supabase: null
		} satisfies App.Locals);
		return;
	}

	const supabase = createRequestClient(event, supabaseConfig);
	// getUser() asks Supabase to verify the session, so a forged or revoked cookie is never trusted.
	const { data } = await supabase.auth.getUser();
	const user = data.user ? { id: data.user.id, email: data.user.email ?? null } : null;

	event.locals.user = user;
	event.locals.hasAccounts = true;
	event.locals.supabase = supabase;
	event.locals.courses = createSupabaseCourseRepository(supabase, logger);
	event.locals.assets = createSupabaseAssetStore(supabase, user?.id ?? 'signed-out');
	event.locals.account = user ? await loadAccount(supabase, user.id) : { id: 'signed-out', plan: 'free' };
}

/** Pages anyone may open without signing in. */
export function isPublicPath(pathname: string): boolean {
	return pathname === '/login' || pathname.startsWith('/auth/');
}

/** Only allows redirects to this site's own pages after sign-in. */
export function safeRedirectTarget(value: string | null): string {
	return value && value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\') ? value : '/';
}
