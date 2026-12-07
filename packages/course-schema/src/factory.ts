import { nanoid } from 'nanoid';
import { CURRENT_SCHEMA_VERSION, type Block, type Course, type CourseSettings, type Lesson, type Theme } from './schema';

const ID_LENGTH = 12;

export const DEFAULT_THEME: Theme = { accentColor: '#0f766e', fontFamily: 'sans' };
export const DEFAULT_SETTINGS: CourseSettings = { passingScore: 80 };

export const createId = (): string => nanoid(ID_LENGTH);

export function createLesson(title = 'Untitled lesson', blocks: Block[] = []): Lesson {
	return { id: createId(), kind: 'blocks', title, blocks };
}

export function createBlock<TData>(type: string, version: number, data: TData): Block<TData> {
	return { id: createId(), type, version, data };
}

export interface CreateCourseInput {
	title: string;
	description?: string;
	lessons?: Lesson[];
	now?: Date;
}

export function createCourse({ title, description = '', lessons, now = new Date() }: CreateCourseInput): Course {
	const timestamp = now.toISOString();
	return {
		schemaVersion: CURRENT_SCHEMA_VERSION,
		id: createId(),
		title: title.trim(),
		description,
		theme: DEFAULT_THEME,
		settings: DEFAULT_SETTINGS,
		lessons: lessons ?? [createLesson('Introduction')],
		createdAt: timestamp,
		updatedAt: timestamp
	};
}
