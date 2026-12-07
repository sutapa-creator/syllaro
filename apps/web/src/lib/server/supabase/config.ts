/**
 * Supabase is switched on by setting SUPABASE_URL and SUPABASE_ANON_KEY (the project's
 * anon or publishable key). Without them the app runs as before: one local user, courses
 * in JSON files. All Supabase calls happen on the server, so neither key reaches the browser.
 */
export interface SupabaseConfig {
	readonly url: string;
	readonly anonKey: string;
}

export function readSupabaseConfig(env: Record<string, string | undefined>): SupabaseConfig | null {
	const url = env.SUPABASE_URL?.trim();
	const anonKey = (env.SUPABASE_ANON_KEY ?? env.SUPABASE_PUBLISHABLE_KEY)?.trim();
	if (!url && !anonKey) return null;
	if (!url || !anonKey) {
		throw new Error('Set both SUPABASE_URL and SUPABASE_ANON_KEY to use Supabase, or neither to run locally.');
	}
	if (!/^https?:\/\//.test(url)) throw new Error(`SUPABASE_URL must start with https:// (got "${url}")`);
	return { url: url.replace(/\/+$/, ''), anonKey };
}

/** Name of the private Storage bucket for uploaded images (created by the migration). */
export const ASSET_BUCKET = 'course-assets';
