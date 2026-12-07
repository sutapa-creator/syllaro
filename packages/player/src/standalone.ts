/**
 * Entry point of the player bundle that ships inside every exported course.
 * index.html loads course.js (which sets window.SYLLARO_PACKAGE) and then this file.
 */
import { mount } from 'svelte';
import { parseCourse } from '@syllaro/course-schema';
import CoursePlayer from './CoursePlayer.svelte';
import { createTracker, TRACKING_KINDS, type TrackingKind } from './tracking';

interface CoursePackage {
	course: unknown;
	tracking: unknown;
}

declare global {
	interface Window {
		SYLLARO_PACKAGE?: CoursePackage;
	}
}

const isTrackingKind = (value: unknown): value is TrackingKind =>
	(TRACKING_KINDS as readonly unknown[]).includes(value);

function showError(target: HTMLElement, message: string): void {
	target.textContent = message;
	target.setAttribute('role', 'alert');
	target.style.cssText = 'font: 16px system-ui, sans-serif; padding: 2rem; color: #7f1d1d;';
}

function boot(): void {
	const target = document.getElementById('syllaro-root');
	if (!target) return;

	const coursePackage = window.SYLLARO_PACKAGE;
	const parsed = parseCourse(coursePackage?.course);
	if (!coursePackage || !parsed.ok) {
		showError(target, 'This course package is incomplete or damaged. Please export it again.');
		return;
	}

	const tracking = isTrackingKind(coursePackage.tracking) ? coursePackage.tracking : 'none';
	mount(CoursePlayer, { target, props: { course: parsed.value, tracker: createTracker(tracking, window) } });
}

boot();
