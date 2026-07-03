import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should show login page', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByText('Sign in to your account')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
  });

  test('should show error with invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'wrong@email.com');
    await page.fill('input[type="password"]', 'wrongpass');
    await page.click('button[type="submit"]');
    // Should show error message
    await expect(page.getByText(/Invalid|error|failed/i)).toBeVisible();
  });
});

test.describe('Application List', () => {
  test('should redirect to login when not authenticated', async ({ page }) => {
    await page.goto('/apps');
    await expect(page).toHaveURL(/\/login/);
  });
});
