import { json, redirect, type RequestEvent } from '@sveltejs/kit';
import { sequence, type Handle, type HandleServerError } from '@sveltejs/kit/hooks';
import { logger } from '#lib/server/logger.ts';
import { isAllowedHost, parseAllowedHosts } from '#lib/server/host-guard.ts';
import { attachBackend, hasAccounts, isPublicPath, legacyRedirect } from '#lib/server/backend.ts';
import { LOGIN_PATH } from '#lib/paths.ts';

const allowedHosts = parseAllowedHosts(process.env.ALLOWED_HOSTS);
/**
 * Where the app is hosted, if anywhere. Vercel sets VERCEL=1 at runtime; Cloudflare Workers
 * identify themselves through navigator.userAgent. Both only route the project's own domains here.
 */
const host: 'Vercel' | 'Cloudflare' | null = process.env.VERCEL
	? 'Vercel'
	: globalThis.navigator?.userAgent === 'Cloudflare-Workers'
		? 'Cloudflare'
		: null;

/**
 * When hosted, the local file storage would vanish between requests, and with no sign-in anyone
 * on the internet could edit courses. So a hosted copy only runs the builder with Supabase
 * switched on. The public site works either way.
 */
const requireSupabaseWhenHosted: Handle = async ({ event, resolve }) => {
	if (host && !hasAccounts && !isPublicPath(event.url.pathname)) {
		logger.error({ path: event.url.pathname, host }, 'Hosted without SUPABASE_URL and SUPABASE_ANON_KEY');
		const where = host === 'Vercel' ? 'the Vercel project settings' : 'the Cloudflare Worker settings (Variables and Secrets)';
		return new Response(
			`Syllaro needs Supabase when hosted on ${host}. Set SUPABASE_URL and SUPABASE_ANON_KEY in ${where}, then redeploy.`,
			{ status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } }
		);
	}
	return resolve(event);
};

/** Refuses requests addressed to any host but this computer (see host-guard.ts). */
const guardHost: Handle = async ({ event, resolve }) => {
	// DNS rebinding only threatens a server on someone's own computer. Vercel and Cloudflare already route by domain.
	if (host) return resolve(event);
	const requestHost = event.request.headers.get('host');
	if (!isAllowedHost(requestHost, allowedHosts)) {
		logger.warn({ host: requestHost, path: event.url.pathname }, 'Refused request for an unknown host');
		return new Response('This server only accepts requests addressed to this computer.', {
			status: 421,
			headers: { 'content-type': 'text/plain; charset=utf-8' }
		});
	}
	return resolve(event);
};

const isApi = (event: RequestEvent) => event.url.pathname.startsWith('/api/');

/** Works out who is signed in and where their data lives; sends signed-out visitors to /login. */
const requireUser: Handle = async ({ event, resolve }) => {
	await attachBackend(event);

	if (event.locals.hasAccounts && !event.locals.user && !isPublicPath(event.url.pathname)) {
		if (isApi(event)) return json({ success: false, error: 'Sign in to continue.' }, { status: 401 });
		redirect(303, `${LOGIN_PATH}?redirectTo=${encodeURIComponent(event.url.pathname + event.url.search)}`);
	}

	return resolve(event, {
		// Lets Supabase responses made during load functions be serialized for the browser.
		filterSerializedResponseHeaders: (name) => name === 'content-range' || name === 'x-supabase-api-version'
	});
};

/** The builder moved from `/` to `/create`; old links keep working. */
const redirectLegacyPaths: Handle = async ({ event, resolve }) => {
	const target = legacyRedirect(event.url.pathname);
	// 308 keeps the method, so an old sign-out form still signs out.
	if (target) redirect(event.request.method === 'GET' ? 301 : 308, target + event.url.search);
	return resolve(event);
};

export const handle: Handle = sequence(guardHost, redirectLegacyPaths, requireSupabaseWhenHosted, requireUser);

/** Logs unexpected errors with context, and never shows their details to the user. */
export const handleError: HandleServerError = ({ kind, error, event }) => {
	if (kind !== 'unknown') return;

	logger.error({ err: error, method: event.request.method, path: event.url.pathname }, 'Unhandled server error');
	return { message: 'Something went wrong on our side. Please try again.' };
};
