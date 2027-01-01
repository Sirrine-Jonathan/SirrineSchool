import { test, expect } from '@playwright/test';

test.describe('Typing Game (Astro Typer)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('h2:has-text("Sirrine School")')).toBeVisible();
    await page.keyboard.press('t');
    await expect(page).toHaveURL(/.*typing/);
  });

  test('Meteor spawning and typing correct letters', async ({ page }) => {
    await expect(page.getByText('Score: 0')).toBeVisible();

    // Wait for at least one meteor to spawn
    const meteor = page.getByTestId('meteor-letter').first();
    await expect(meteor).toBeVisible({ timeout: 15000 });

    const letter = await meteor.innerText();
    await page.keyboard.press(letter);

    // Score should increase
    await expect(page.getByText('Score: 1')).toBeVisible();
  });

  test('Speed slider persistence', async ({ page }) => {
    const slider = page.getByTestId('speed-slider');
    await expect(slider).toBeVisible();

    // Change speed
    await slider.fill('8');

    // Verify UI reflects change
    await expect(page.getByTestId('config-panel').locator('span').getByText('8')).toBeVisible();

    // Reload and verify persistence
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.getByTestId('speed-slider')).toHaveValue('8');
  });

  test('Difficulty level selector persistence and descriptions', async ({ page }) => {
    const levelSelector = page.getByTestId('level-selector');
    await expect(levelSelector).toBeVisible();

    for (const id of ['letters', 'numbers', 'symbols', 'code', 'pro']) {
      await expect(page.getByTestId(`level-btn-${id}`)).toBeVisible();
    }

    // Switch to Code level
    const codeBtn = page.getByTestId('level-btn-code');
    await codeBtn.click();
    await expect(codeBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('level-description')).toContainText('Code');

    // Reload and verify persistence
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.getByTestId('level-btn-code')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('level-description')).toContainText('Code');
  });

  test('Typing meteors on Code difficulty level', async ({ page }) => {
    await page.getByTestId('level-btn-code').click();
    await expect(page.getByText('Score: 0')).toBeVisible();

    const meteor = page.getByTestId('meteor-letter').first();
    await expect(meteor).toBeVisible({ timeout: 15000 });

    const char = await meteor.innerText();
    await page.keyboard.press(char);

    await expect(page.getByText('Score: 1')).toBeVisible();
  });
});
