// See https://svelte.dev/docs/kit/types#app.d.ts
import type { Account } from '@syllaro/entitlements';
import type { AssetStore } from '#lib/server/courses/asset-store.ts';
import type { CourseRepository } from '#lib/server/courses/repository.ts';

declare global {
	namespace App {
		interface Locals {
			/** The signed-in user, or null when signed out or when running locally without accounts. */
			user: { readonly id: string; readonly email: string | null } | null;
			/** The account whose plan decides which features are available. */
			account: Account;
			/** This user's courses. */
			courses: CourseRepository;
			/** This user's uploaded images. */
			assets: AssetStore;
			/** False when running locally without Supabase (one user, no sign-in). */
			hasAccounts: boolean;
			/** Present when accounts are on: a Supabase client acting as this request's user. */
			supabase: import('@supabase/supabase-js').SupabaseClient | null;
		}
		// interface Error {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
