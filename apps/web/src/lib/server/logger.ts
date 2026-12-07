import pino from 'pino';

/** Minimal logging interface so server modules can be tested without pino. */
export interface AppLogger {
	info(details: object, message: string): void;
	warn(details: object, message: string): void;
	error(details: object, message: string): void;
}

export const logger: AppLogger = pino({ name: 'syllaro', level: process.env.LOG_LEVEL ?? 'info' });
