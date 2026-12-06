import { test, expect } from '@playwright/test';

// E2E testai: tikra naršyklė atidaro programą ir elgiasi kaip vartotojas.

test.describe('Naudotojų katalogas', () => {
  test('po įkėlimo rodomi visi naudotojai', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Naudotojų katalogas' })).toBeVisible();
    await expect(page.getByText('Rodoma: 100 iš 100')).toBeVisible();
    await expect(page.locator('.user-card')).toHaveCount(100);
  });

  test('paieška pagal vardą filtruoja sąrašą', async ({ page }) => {
    await page.goto('/');

    await page.getByLabel('Ieškoti pagal vardą').fill('Ona');

    const cards = page.locator('.user-card h3');
    await expect(cards.first()).toBeVisible();
    // Kiekvienas rodomas vardas turi "ona"
    for (const name of await cards.allTextContents()) {
      expect(name.toLowerCase()).toContain('ona');
    }
    const count = await cards.count();
    await expect(page.getByText(`Rodoma: ${count} iš 100`)).toBeVisible();
  });

  test('lietuvišką vardą galima rasti rašant be paukščiukų', async ({ page }) => {
    await page.goto('/');

    await page.getByLabel('Ieškoti pagal vardą').fill('zygimantas');

    await expect(page.locator('.user-card')).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'Žygimantas Lukoševičius' })).toBeVisible();
  });

  test('nieko neradus rodomas pranešimas', async ({ page }) => {
    await page.goto('/');

    await page.getByLabel('Ieškoti pagal vardą').fill('Xyzzy');

    await expect(page.getByText('Naudotojų nerasta.')).toBeVisible();
    await expect(page.getByText('Rodoma: 0 iš 100')).toBeVisible();
    await expect(page.locator('.user-card')).toHaveCount(0);
  });

  test('mygtukas "Valyti paiešką" išvalo paiešką', async ({ page }) => {
    await page.goto('/');
    const clearButton = page.getByRole('button', { name: 'Valyti paiešką' });
    const input = page.getByLabel('Ieškoti pagal vardą');

    await expect(clearButton).toBeDisabled(); // tuščia paieška - nėra ką valyti

    await input.fill('Rokas');
    await expect(clearButton).toBeEnabled();

    await clearButton.click();
    await expect(input).toHaveValue('');
    await expect(page.locator('.user-card')).toHaveCount(100);
  });

  test('serverio klaidos atveju rodomas klaidos pranešimas', async ({ page }) => {
    // Imituojama serverio klaida (HTTP 500)
    await page.route('**/users.json', (route) => route.fulfill({ status: 500, body: 'error' }));
    await page.goto('/');

    await expect(page.getByText('Nepavyko įkelti naudotojų. Bandykite vėliau.')).toBeVisible();
    await expect(page.getByLabel('Ieškoti pagal vardą')).toHaveCount(0);
  });

  test('kol duomenys kraunasi, rodomas įkėlimo pranešimas', async ({ page }) => {
    // Atsakymas sulėtinamas, kad spėtume pamatyti įkėlimo būseną
    await page.route('**/users.json', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await route.continue();
    });
    await page.goto('/');

    await expect(page.getByText('Kraunami naudotojai…')).toBeVisible();
    await expect(page.getByText('Rodoma: 100 iš 100')).toBeVisible();
  });
});
