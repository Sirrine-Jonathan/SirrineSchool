import { test, expect } from '@playwright/test';

test.describe('Animal Habitats Game', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('h2:has-text("Sirrine School")')).toBeVisible();
    // Navigate to Habitats (Keyboard 'h', first letter of the game name)
    await page.keyboard.press('h');
    await expect(page).toHaveURL(/.*science\/habitats/);
  });

  test('sorting an animal correctly', async ({ page }) => {
    // Wait for game to load
    const animalCard = page.locator('[data-testid="animal-card"]');
    await expect(animalCard).toBeVisible();
    
    // Get animal metadata
    const animalName = await animalCard.getAttribute('data-animal-name');
    if (!animalName) throw new Error('Animal name not found');
    
    const habitatMap: Record<string, string> = {
        'Whale': 'ocean', 'Shark': 'ocean', 'Octopus': 'ocean', 'Sea Turtle': 'ocean', 'Crab': 'ocean', 'Dolphin': 'ocean',
        'Deer': 'forest', 'Bear': 'forest', 'Squirrel': 'forest', 'Fox': 'forest', 'Owl': 'forest', 'Raccoon': 'forest',
        'Camel': 'desert', 'Snake': 'desert', 'Scorpion': 'desert', 'Lizard': 'desert', 'Cactus': 'desert', 'Desert': 'desert'
    };
    
    const targetHabitat = habitatMap[animalName];
    const habitatBox = page.locator(`[data-testid="habitat-${targetHabitat}"]`);
    
    // Perform drag and drop
    await animalCard.dragTo(habitatBox);
    
    // Check for success feedback
    await expect(page.getByText('AMAZING! 🌟')).toBeVisible();
  });

  test('sorting an animal incorrectly', async ({ page }) => {
    const animalCard = page.locator('[data-testid="animal-card"]');
    await expect(animalCard).toBeVisible();
    
    const animalName = await animalCard.getAttribute('data-animal-name');
    if (!animalName) throw new Error('Animal name not found');

    const habitatMap: Record<string, string> = {
        'Whale': 'ocean', 'Shark': 'ocean', 'Octopus': 'ocean', 'Sea Turtle': 'ocean', 'Crab': 'ocean', 'Dolphin': 'ocean',
        'Deer': 'forest', 'Bear': 'forest', 'Squirrel': 'forest', 'Fox': 'forest', 'Owl': 'forest', 'Raccoon': 'forest',
        'Camel': 'desert', 'Snake': 'desert', 'Scorpion': 'desert', 'Lizard': 'desert', 'Cactus': 'desert', 'Desert': 'desert'
    };
    
    const correctHabitat = habitatMap[animalName];
    const wrongHabitat = correctHabitat === 'ocean' ? 'desert' : 'ocean';
    const habitatBox = page.locator(`[data-testid="habitat-${wrongHabitat}"]`);
    
    await animalCard.dragTo(habitatBox);

    await expect(page.getByText('Try Again! 🦊')).toBeVisible();
  });

  const habitatMap: Record<string, string> = {
      'Whale': 'ocean', 'Shark': 'ocean', 'Octopus': 'ocean', 'Sea Turtle': 'ocean', 'Crab': 'ocean', 'Dolphin': 'ocean',
      'Deer': 'forest', 'Bear': 'forest', 'Squirrel': 'forest', 'Fox': 'forest', 'Owl': 'forest', 'Raccoon': 'forest',
      'Camel': 'desert', 'Snake': 'desert', 'Scorpion': 'desert', 'Lizard': 'desert', 'Cactus': 'desert', 'Desert': 'desert'
  };
  const habitatKey: Record<string, string> = { ocean: '1', forest: '2', desert: '3' };

  test('number badges show and correct number key sorts the animal', async ({ page }) => {
    const animalCard = page.locator('[data-testid="animal-card"]');
    await expect(animalCard).toBeVisible();

    // Badges + hint are discoverable without dragging
    await expect(page.getByTestId('key-badge-ocean')).toHaveText('1');
    await expect(page.getByTestId('key-badge-forest')).toHaveText('2');
    await expect(page.getByTestId('key-badge-desert')).toHaveText('3');
    await expect(page.getByText(/press 1, 2, or 3/i)).toBeVisible();

    const animalName = await animalCard.getAttribute('data-animal-name');
    if (!animalName) throw new Error('Animal name not found');

    await page.keyboard.press(habitatKey[habitatMap[animalName]]);

    await expect(page.getByText('AMAZING! 🌟')).toBeVisible();
  });

  test('wrong number key gives try-again feedback', async ({ page }) => {
    const animalCard = page.locator('[data-testid="animal-card"]');
    await expect(animalCard).toBeVisible();

    const animalName = await animalCard.getAttribute('data-animal-name');
    if (!animalName) throw new Error('Animal name not found');

    const correctKey = habitatKey[habitatMap[animalName]];
    const wrongKey = correctKey === '1' ? '3' : '1';
    await page.keyboard.press(wrongKey);

    await expect(page.getByText('Try Again! 🦊')).toBeVisible();
  });
});
