import type { RequestEvent } from '@sveltejs/kit';
import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { SupabaseConfig } from './config.ts';

/** A Supabase client for one request, acting as whoever the request's session cookies say. */
export function createRequestClient(event: RequestEvent, config: SupabaseConfig): SupabaseClient {
	return createServerClient(config.url, config.anonKey, {
		cookies: {
			getAll: () => event.cookies.getAll(),
			setAll: (cookiesToSet, headers) => {
				for (const { name, value, options } of cookiesToSet) {
					// The browser never talks to Supabase directly, so session cookies can be hidden from scripts.
					event.cookies.set(name, value, { ...options, path: options.path ?? '/', httpOnly: true });
				}
				// Responses that set session cookies must never be cached and served to someone else.
				try {
					event.setHeaders(headers);
				} catch {
					// Already set by an earlier cookie write in this request.
				}
			}
		}
	});
}
