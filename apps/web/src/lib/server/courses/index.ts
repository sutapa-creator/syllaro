import { join } from 'node:path';
import { logger } from '../logger.ts';
import { createFileCourseRepository } from './file-repository.ts';
import { createFileAssetStore } from './asset-store.ts';

const dataDirectory = process.env.SYLLARO_DATA_DIR ?? join(process.cwd(), 'data', 'courses');

/** Local course storage, used when Supabase is not configured (see backend.ts). */
export const courses = createFileCourseRepository(dataDirectory, logger);

/** Uploaded images, in an `assets` subfolder of the course data folder. */
export const assets = createFileAssetStore(join(dataDirectory, 'assets'));

export { CourseConflictError, InvalidCourseError, type CourseRepository, type CourseSummary } from './repository.ts';
export { createSampleCourse } from './sample-course.ts';
export { AssetError, type AssetStore } from './asset-store.ts';
