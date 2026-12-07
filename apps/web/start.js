// Starts the production server (after `pnpm build`) with safe defaults.
// Any of these can be overridden with environment variables.

// There are no accounts yet, so only accept connections from this computer.
process.env.HOST ??= '127.0.0.1';
process.env.PORT ??= '3000';
// The Node adapter assumes https:// unless told otherwise, which makes SvelteKit reject
// form posts (create, delete) from http://127.0.0.1 as cross-site. Match the local address.
process.env.ORIGIN ??= `http://${process.env.HOST === '0.0.0.0' ? '127.0.0.1' : process.env.HOST}:${process.env.PORT}`;
// Autosave sends the whole course; the adapter's default is 512K.
process.env.BODY_SIZE_LIMIT ??= '25M';

await import('./build/index.js');
