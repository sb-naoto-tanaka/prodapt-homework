import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  const today = new Date().toISOString().split('T')[0]; // Get today's date in YYYY-MM-DD format
  await page.goto('http://localhost:3000/');
  await page.getByRole('textbox', { name: 'Email Address' }).click();
  await page.getByRole('textbox', { name: 'Email Address' }).fill('john.smith@example.com');
  await page.getByRole('textbox', { name: 'Email Address' }).press('Tab');
  await page.getByRole('textbox', { name: 'Password' }).fill('password123');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.getByRole('button', { name: 'Availability Settings' }).click();
  await page.getByRole('checkbox', { name: 'Monday' }).check();
  await page.getByRole('checkbox', { name: 'Tuesday' }).check();
  await page.getByRole('checkbox', { name: 'Wednesday' }).check();
  await page.getByRole('checkbox', { name: 'Friday' }).check();
  await page.getByRole('checkbox', { name: 'Saturday' }).check();
  await page.locator('#end-time-6').click();
  await page.locator('#end-time-6').fill('');
  await page.locator('#end-time-6').press('ArrowLeft');
  await page.locator('#end-time-6').fill('12:00');
  page.once('dialog', dialog => {
    console.log(`Dialog message: ${dialog.message()}`);
    dialog.dismiss().catch(() => {});
  });
  await page.getByRole('button', { name: 'Save Settings' }).click();
  await page.getByRole('textbox', { name: 'Start Date' }).fill(today);
  await page.locator('#blocked-start-time').click();
  await page.locator('#blocked-start-time').fill('12:00');
  await page.getByRole('textbox', { name: 'End Date' }).fill(today);
  await page.locator('#blocked-end-time').click();
  await page.locator('#blocked-end-time').fill('13:00');
  await page.getByRole('textbox', { name: 'Reason (Optional)' }).click();
  await page.getByRole('textbox', { name: 'Reason (Optional)' }).click();
  await page.getByRole('textbox', { name: 'Reason (Optional)' }).fill('Lunch Meeting');
  page.once('dialog', dialog => {
    console.log(`Dialog message: ${dialog.message()}`);
    dialog.dismiss().catch(() => {});
  });
  await page.getByRole('button', { name: 'Add Blocked Period' }).click();
  await page.waitForTimeout(1000); // Brief wait for API response
  await page.screenshot({ path: 'e2e/snapshots/after-blocked-period.png' }); // Debug screenshot
  
  await page.waitForTimeout(5000);
  await page.goto('http://localhost:3001/');
  await page.getByRole('button', { name: 'Select' }).nth(5).click();
  await page.getByRole('textbox', { name: 'Name *' }).click();
  await page.getByRole('textbox', { name: 'Name *' }).fill('Naoto Tanaka');
  await page.getByRole('textbox', { name: 'Email Address *' }).click();
  await page.getByRole('textbox', { name: 'Email Address *' }).fill('naoto.tanaka@example.com');
  page.once('dialog', dialog => {
    console.log(`Dialog message: ${dialog.message()}`);
    dialog.dismiss().catch(() => {});
  });

  // Wait for page to load and check for bookings
  await page.waitForLoadState('networkidle'); // Ensure all network requests complete
  await page.screenshot({ path: 'e2e/snapshots/back-to-dashboard.png' }); // Debug screenshot
  
  const confirmButton = page.getByRole('button', { name: 'Confirm Booking' });
  await confirmButton.click();
  
  await page.goto('http://localhost:3000/dashboard');
  await expect(page.getByRole('cell', { name: 'Naoto Tanaka' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'naoto.tanaka@example.com' })).toBeVisible();
  await expect(page.locator('span')).toBeVisible();
  await page.getByRole('button', { name: 'Complete' }).click();
  await expect(page.locator('span')).toBeVisible();
});