import type { z } from 'zod';

export type Result<T> = { ok: true; value: T } | { ok: false; errors: string[] };

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });
export const err = <T>(errors: string[]): Result<T> => ({ ok: false, errors });

/** Turns zod issues into short "path: message" strings for UI and API responses. */
export function formatIssues(error: z.ZodError, prefix = ''): string[] {
	return error.issues.map((issue) => {
		const path = [prefix, ...issue.path.map(String)].filter(Boolean).join('.');
		return path ? `${path}: ${issue.message}` : issue.message;
	});
}
