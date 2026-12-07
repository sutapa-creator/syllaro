import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import JSZip from 'jszip';

async function createCourse(page: Page, title: string) {
	await page.goto('/create');
	await page.getByLabel('Course title').fill(title);
	await page.getByRole('button', { name: 'Create' }).click();
	await expect(page).toHaveURL(/\/create\/courses\/[A-Za-z0-9_-]+$/);
	await expect(page.getByLabel('Course title')).toHaveValue(title);
}

const saved = (page: Page) => expect(page.getByText('Saved', { exact: true })).toBeVisible();

test('create, edit, autosave and delete a course', async ({ page }) => {
	await createCourse(page, 'Fire safety');

	await page.getByLabel('Lesson title').fill('Before you start');
	await page.getByRole('button', { name: 'Add block' }).click();
	await page.getByRole('button', { name: /^Accordion/ }).click();
	await saved(page);

	// A reload shows what the server stored.
	await page.reload();
	await expect(page.getByLabel('Lesson title')).toHaveValue('Before you start');
	await expect(page.getByRole('region', { name: 'Accordion block' })).toBeVisible();

	await page.getByRole('link', { name: 'Back to your courses' }).click();
	await expect(page.getByRole('heading', { name: 'Fire safety' })).toBeVisible();

	page.once('dialog', (dialog) => dialog.accept());
	await page.getByRole('button', { name: 'Delete Fire safety' }).click();
	await expect(page.getByRole('heading', { name: 'Fire safety' })).toHaveCount(0);
});

test('clearing the course title does not break saving', async ({ page }) => {
	await createCourse(page, 'Keep my title');
	const title = page.getByLabel('Course title');

	await title.fill('');
	await expect(page.getByText('A course needs a title')).toBeVisible();
	await page.getByLabel('Lesson title').click();

	await expect(title).toHaveValue('Keep my title');
	await saved(page);
	await expect(page.getByText(/Title is required/)).toHaveCount(0);
});

test('a second tab cannot silently overwrite newer edits', async ({ page, context }) => {
	await createCourse(page, 'Two tabs');
	const other = await context.newPage();
	await other.goto(page.url());

	await page.getByLabel('Lesson title').fill('Edited in the first tab');
	await saved(page);

	await other.getByLabel('Lesson title').fill('Edited in the second tab');
	await expect(other.getByText(/changed in another tab/)).toBeVisible();
});

test('a wrong quiz answer does not reveal the right one', async ({ page }) => {
	await page.goto('/create');
	await page.getByRole('button', { name: /sample course/ }).click();
	await expect(page).toHaveURL(/\/create\/courses\//);
	await page.getByRole('button', { name: 'Preview' }).click();
	await expect(page).toHaveURL(/\/preview$/);

	await page.getByRole('navigation', { name: 'Lessons' }).getByRole('button', { name: /Check your understanding/ }).click();
	const question = page.locator('form').filter({ hasText: 'confirm your password' });
	await question.getByText('Reply and ask if it’s genuine').click();
	await question.getByRole('button', { name: 'Submit' }).click();

	await expect(question.getByText('Not quite')).toBeVisible();
	await expect(question.locator('label.correct')).toHaveCount(0);
	await expect(question.locator('label.incorrect')).toHaveCount(1);
});

test('exports a SCORM 1.2 and a website package', async ({ page }) => {
	await createCourse(page, 'Export me');

	for (const label of ['SCORM 1.2', 'Website']) {
		await page.getByText('Export', { exact: true }).click();
		const download = page.waitForEvent('download');
		await page.getByRole('button', { name: new RegExp(`^${label}`) }).click();
		expect((await download).suggestedFilename()).toMatch(/^export-me-(scorm12|web)\.zip$/);
	}
});

// A 1×1 PNG.
const PNG = Buffer.from(
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
	'base64'
);

test('uploaded images are stored as files and shipped in exports', async ({ page }) => {
	await createCourse(page, 'Pictures');
	await page.getByRole('button', { name: 'Add block' }).click();
	await page.getByRole('button', { name: /^Image/ }).click();
	await page.locator('input[type=file]').setInputFiles({ name: 'dot.png', mimeType: 'image/png', buffer: PNG });
	await expect(page.getByText('Using an uploaded image.')).toBeVisible();
	await page.getByLabel(/Alt text/).fill('A dot');
	await saved(page);

	const courseId = page.url().split('/').at(-1)!;

	await page.getByRole('button', { name: 'Preview' }).click();
	const image = page.getByRole('img', { name: 'A dot' });
	await expect(image).toHaveAttribute('src', new RegExp(`^/api/courses/${courseId}/assets/[A-Za-z0-9_-]+\\.png$`));
	await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1);

	await page.getByRole('link', { name: 'Back to editor' }).click();
	await page.getByText('Export', { exact: true }).click();
	const download = page.waitForEvent('download');
	await page.getByRole('button', { name: /^SCORM 1\.2/ }).click();
	const path = await (await download).path();
	const zip = await JSZip.loadAsync(await readFile(path));
	expect(Object.keys(zip.files).some((name) => /^assets\/[A-Za-z0-9_-]+\.png$/.test(name))).toBe(true);
	expect(await zip.file('course.js')!.async('string')).not.toContain('data:image');
});
