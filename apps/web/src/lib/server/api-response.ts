import { json } from '@sveltejs/kit';
import type { ApiResponse } from '../api-types.ts';

export function apiOk<T>(data: T, status = 200): Response {
	return json({ success: true, data } satisfies ApiResponse<T>, { status });
}

export function apiError(status: number, error: string, details?: readonly string[]): Response {
	return json({ success: false, error, details } satisfies ApiResponse<never>, { status });
}
