/**
 * Where the course builder lives. The marketing site owns `/`; everything an author
 * works in sits under `/create`. Keep every app link going through these helpers.
 */
export const APP_HOME = '/create';
export const LOGIN_PATH = `${APP_HOME}/login`;
export const LOGOUT_PATH = `${APP_HOME}/logout`;

export const coursePath = (id: string) => `${APP_HOME}/courses/${id}`;
export const previewPath = (id: string) => `${coursePath(id)}/preview`;
export const newFromTemplatePath = (slug: string) => `${APP_HOME}/new/${slug}`;
