/** Every JSON API response uses this envelope. Shared by server routes and browser code. */
export interface ApiResponse<T> {
	success: boolean;
	data?: T;
	error?: string;
	details?: readonly string[];
}
