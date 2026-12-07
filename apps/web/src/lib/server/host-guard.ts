/**
 * There are no accounts yet, so the app must only answer requests meant for this computer.
 * Checking the Host header blocks DNS-rebinding attacks, where a web page you visit points
 * its own domain at 127.0.0.1 and then calls this server as if it were same-origin.
 *
 * To serve the app under another name on purpose, list it in ALLOWED_HOSTS (comma-separated).
 */
const LOCAL_HOSTNAMES = ['localhost', '127.0.0.1', '[::1]'];

export function parseAllowedHosts(value: string | undefined): string[] {
	const extra = (value ?? '')
		.split(',')
		.map((host) => host.trim().toLowerCase())
		.filter(Boolean);
	return [...LOCAL_HOSTNAMES, ...extra];
}

/** The hostname part of a Host header, lower-cased, without the port. */
function hostnameOf(hostHeader: string): string {
	const host = hostHeader.trim().toLowerCase();
	if (host.startsWith('[')) return host.slice(0, host.indexOf(']') + 1);
	return host.split(':')[0] ?? '';
}

export function isAllowedHost(hostHeader: string | null, allowed: readonly string[]): boolean {
	if (!hostHeader) return false;
	const hostname = hostnameOf(hostHeader);
	return allowed.includes(hostname) || hostname.endsWith('.localhost');
}
