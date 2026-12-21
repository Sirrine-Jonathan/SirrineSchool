import { test, expect } from '@playwright/test';

test.describe('Math Games', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('h2:has-text("Sirrine School")')).toBeVisible();
  });

  test('Arithmetic Arena: problem generation and numeric entry', async ({ page }) => {
    await page.evaluate(() => localStorage.removeItem('arithmetic-difficulty'));
    await page.keyboard.press('a');
    await expect(page).toHaveURL(/.*arithmetic/);
    await expect(page.getByText('Arithmetic Arena')).toBeVisible();

    // Wait for animation and stability
    await page.waitForTimeout(1000);

    const aLocator = page.getByTestId('num-a');
    const bLocator = page.getByTestId('num-b');
    const opLocator = page.getByTestId('op');

    await expect(aLocator).toBeVisible();
    await expect(bLocator).toBeVisible();

    const a = parseInt(await aLocator.innerText());
    const b = parseInt(await bLocator.innerText());
    const op = await opLocator.getAttribute('data-op');

    // Expert is the default: two-digit plus/minus only, never multiplication.
    expect(['+', '-']).toContain(op);
    expect(a).toBeGreaterThanOrEqual(20);
    expect(b).toBeGreaterThanOrEqual(10);

    const expected = op === '+' ? a + b : a - b;

    // Enter answer using keypad in the UI to ensure events fire correctly
    const expectedStr = expected.toString();
    for (const char of expectedStr) {
      await page.getByTestId(`key-${char}`).click();
    }
    
    await page.getByTestId('key-go').click();

    // Check for feedback
    const feedback = page.getByTestId('feedback');
    await expect(feedback).toBeVisible({ timeout: 10000 });
    await expect(feedback).toContainText('AWESOME');
    
    // Verify feedback disappears
    await expect(feedback).not.toBeVisible({ timeout: 5000 });
  });

  test('Arithmetic Arena: Intermediate never requires regrouping or borrowing', async ({ page }) => {
    await page.evaluate(() => localStorage.removeItem('arithmetic-difficulty'));
    await page.keyboard.press('a');
    await expect(page).toHaveURL(/.*arithmetic/);
    await expect(page.getByText('Arithmetic Arena')).toBeVisible();
    await page.waitForTimeout(1000);

    // Each click on Intermediate generates a fresh problem; sample many
    // and assert every one is solvable column-by-column.
    for (let i = 0; i < 25; i++) {
      await page.getByTestId('difficulty-intermediate').click();
      await page.waitForTimeout(50);

      const a = parseInt(await page.getByTestId('num-a').innerText());
      const b = parseInt(await page.getByTestId('num-b').innerText());
      const op = await page.getByTestId('op').getAttribute('data-op');

      expect(['+', '-']).toContain(op);
      expect(a).toBeGreaterThanOrEqual(10);
      expect(a).toBeLessThanOrEqual(99);
      expect(b).toBeGreaterThanOrEqual(10);
      expect(b).toBeLessThanOrEqual(99);

      const aTens = Math.floor(a / 10);
      const aOnes = a % 10;
      const bTens = Math.floor(b / 10);
      const bOnes = b % 10;

      if (op === '+') {
        // No carrying in either column.
        expect(aOnes + bOnes).toBeLessThan(10);
        expect(aTens + bTens).toBeLessThan(10);
      } else {
        // No borrowing in either column, and a positive result.
        expect(aOnes).toBeGreaterThanOrEqual(bOnes);
        expect(aTens).toBeGreaterThanOrEqual(bTens);
        expect(a).toBeGreaterThan(b);
      }
    }
  });

  test('Arithmetic Arena: Show me how grouping hint toggles', async ({ page }) => {
    await page.evaluate(() => localStorage.removeItem('arithmetic-difficulty'));
    await page.keyboard.press('a');
    await expect(page).toHaveURL(/.*arithmetic/);
    await expect(page.getByText('Arithmetic Arena')).toBeVisible();
    await page.waitForTimeout(1000);

    await page.getByTestId('difficulty-intermediate').click();

    // Hint starts hidden so it does not give away every problem.
    await expect(page.getByTestId('hint-panel')).toHaveCount(0);

    await page.getByTestId('show-hint').click();
    const panel = page.getByTestId('hint-panel');
    await expect(panel).toBeVisible();
    // Base-ten grouping: tens as rods, ones as dots, decompose/count steps.
    expect(await page.getByTestId('hint-rod').count()).toBeGreaterThan(0);
    expect(await page.getByTestId('hint-dot').count()).toBeGreaterThan(0);
    await expect(panel).toContainText('tens');
    await expect(panel).toContainText('ones');
    await expect(panel).toContainText('Count');

    // Keypad stays on screen with the hint open (zero-scroll layout).
    const goBox = await page.getByTestId('key-go').boundingBox();
    const viewport = page.viewportSize();
    expect(goBox).not.toBeNull();
    expect(viewport).not.toBeNull();
    expect(goBox!.y + goBox!.height).toBeLessThanOrEqual(viewport!.height);

    await page.getByTestId('show-hint').click();
    await expect(page.getByTestId('hint-panel')).toHaveCount(0);
  });

  test('Multiplication: problem generation and numeric entry', async ({ page }) => {
    await page.keyboard.press('m');
    await expect(page).toHaveURL(/.*multiplication/);
    await expect(page.getByText('Multiplication')).toBeVisible();

    const crates = parseInt(await page.getByTestId('num-crates').innerText());
    const items = parseInt(await page.getByTestId('items-per-crate').innerText());
    const expected = crates * items;

    // Enter answer using keypad in the UI
    const expectedStr = expected.toString();
    for (const char of expectedStr) {
      await page.getByRole('button', { name: char, exact: true }).click();
    }
    
    await page.getByRole('button', { name: 'SEND' }).click();

    await expect(page.getByTestId('feedback')).toBeVisible();
    await expect(page.getByTestId('feedback')).toContainText('LIFT OFF');
  });

  test('Counting: range slider and URL parameter persistence', async ({ page }) => {
    await page.keyboard.press('c');
    await expect(page).toHaveURL(/.*counting/);
    
    const slider = page.getByTestId('range-slider');
    await slider.fill('5');
    
    // Verify URL parameter
    await expect(page).toHaveURL(/.*max=5/);
    
    // Reload and verify persistence
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/.*max=5/);
    await expect(page.getByTestId('range-slider')).toHaveValue('5');

    // Test a problem
    const truckGrid = page.getByTestId('target-count');
    const trucks = truckGrid.locator('svg');
    const count = await trucks.count();
    
    // Use manual fill for speed here, but onsubmit form
    await page.getByTestId('answer-input').fill(count.toString());
    await page.getByTestId('submit-btn').click();

    await expect(page.getByTestId('feedback')).toBeVisible();
    await expect(page.getByTestId('feedback')).toContainText('SMASH');
  });
});
