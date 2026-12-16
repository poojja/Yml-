import { test, expect } from '../fixtures/test-data';

// Test data is created via API (fast, reliable); only the behaviour under test goes through the UI.

test('valid user can log in', { tag: ['@smoke', '@regression', '@critical'] }, async ({ page, user }) => {
  await page.goto('/login');
  await page.getByTestId('email').fill(user.email);
  await page.getByTestId('password').fill(user.password);
  await page.getByTestId('login-button').click();
  await expect(page.getByTestId('welcome')).toHaveText(`Welcome, ${user.name}`);
});

test('wrong password shows an error', { tag: ['@regression'] }, async ({ page, user }) => {
  await page.goto('/login');
  await page.getByTestId('email').fill(user.email);
  await page.getByTestId('password').fill('wrong-password');
  await page.getByTestId('login-button').click();
  await expect(page.getByTestId('login-error')).toHaveText('Invalid email or password');
});

// QUARANTINE EXAMPLE: a test that has been flaky is tagged @quarantine.
// Blocking stages exclude it (--grep-invert @quarantine); a separate NON-blocking job still runs it.
// Rule: every quarantined test needs an owner + fix-by date, or it gets deleted.
// Owner: <name>  |  Ticket: QA-123  |  Fix by: <date>
test('login page has a title', { tag: ['@regression', '@quarantine'] }, async ({ page }) => {
  await page.goto('/login');
  await expect(page).toHaveTitle('Login');
});
