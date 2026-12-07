import { expect, test } from '@playwright/test';

test('the landing page sells the product and links into the builder', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toContainText('Build courses');
	await page.getByRole('link', { name: 'Start building free' }).first().click();
	await expect(page).toHaveURL(/\/create$/);
	await expect(page.getByRole('heading', { name: 'Your courses' })).toBeVisible();
});

test('nav menus open on hover and switch between items', async ({ page }) => {
	await page.goto('/');
	const nav = page.getByRole('navigation', { name: 'Main' }).first();
	await nav.getByRole('button', { name: 'Templates' }).hover();
	await expect(nav.getByRole('link', { name: /Browse every template/ })).toBeVisible();

	await nav.getByRole('button', { name: 'Use cases' }).hover();
	await expect(nav.getByRole('link', { name: /Compliance training/ })).toBeVisible();
	await expect(nav.getByRole('button', { name: 'Templates' })).toHaveAttribute('aria-expanded', 'false');

	await page.keyboard.press('Escape');
	await expect(nav.getByRole('button', { name: 'Use cases' })).toHaveAttribute('aria-expanded', 'false');
});

test('site search finds a help article', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Search the site' }).click();
	const box = page.getByRole('searchbox', { name: 'Search' });
	await box.fill('quiz');
	await page.keyboard.press('Escape');
	await expect(box).toBeHidden();

	await page.getByRole('button', { name: 'Search the site' }).click();
	await box.fill('scorm lms');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/help\/export-to-your-lms$/);
});

test('the block playground runs the real quiz player', async ({ page }) => {
	await page.goto('/#playground');
	const playground = page.locator('#playground');
	const question = playground.locator('form').filter({ hasText: 'confirm your password' });
	await question.getByText('Reply and ask if it’s genuine').click();
	await question.getByRole('button', { name: 'Submit' }).click();
	await expect(question.getByText('Not quite')).toBeVisible();
	await expect(playground.getByText('Score 0%')).toBeVisible();
});

test('a template becomes a course in the builder', async ({ page }) => {
	await page.goto('/templates/first-week');
	await page.getByRole('link', { name: 'Use this template' }).click();
	await expect(page).toHaveURL(/\/create\/new\/first-week$/);
	await page.getByRole('button', { name: 'Create my copy' }).click();
	await expect(page).toHaveURL(/\/create\/courses\/[A-Za-z0-9_-]+$/);
	await expect(page.getByLabel('Course title')).toHaveValue('Your First Week');
});

test('templates download as real packages', async ({ request }) => {
	const response = await request.get('/templates/water-cycle/download/scorm12');
	expect(response.status()).toBe(200);
	expect(response.headers()['content-disposition']).toContain('the-water-cycle-scorm12.zip');
});

test('old builder addresses redirect to /create', async ({ page }) => {
	await page.goto('/login');
	await expect(page).toHaveURL(/\/create$/); // No accounts locally, so sign-in goes straight to the builder.
});

test('the contact form checks its fields and thanks the sender', async ({ page }) => {
	await page.goto('/contact');
	await page.getByLabel('Your name').fill('Ada');
	await page.getByLabel('Email').fill('ada@example.com');
	await page.getByLabel('Message').fill('Short');
	// The browser holds back a message that's too short.
	await expect.poll(() => page.getByLabel('Message').evaluate((field: HTMLTextAreaElement) => field.validity.valid)).toBe(false);
	await page.getByLabel('Message').fill('Does the SCORM export work with our LMS?');
	await page.getByRole('button', { name: 'Send message' }).click();
	await expect(page.getByText('Got it. Thank you.')).toBeVisible();
});
