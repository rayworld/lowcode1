import { test, expect } from '@playwright/test';

test.describe('Page Designer', () => {
  test('should display the designer layout', async ({ page }) => {
    // Login first (using demo credentials)
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@lowcode.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');

    // Navigate to designer
    await page.goto('/apps/demo-app/designer');

    // Should show the three-panel layout
    await expect(page.getByText('Components').first()).toBeVisible();
    await expect(page.getByText('Properties').first()).toBeVisible();
  });
});
