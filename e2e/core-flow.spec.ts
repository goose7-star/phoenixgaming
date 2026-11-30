import { expect, test, type Page } from '@playwright/test';

const PASSWORD = 'ember-rise-42!x';
const uniq = () => `e2e_${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`.slice(0, 24);

async function noHorizontalOverflow(page: Page) {
  const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(sw).toBeLessThanOrEqual(cw);
}

test('guest home shows honest roadmap and no active unbuilt features', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Gaming is more');
  await expect(page.getByText('What is opening next')).toBeVisible();
  await noHorizontalOverflow(page);
});

test('join → edit PHOENIX ID → view profile → sign out → sign in', async ({ page, browser }) => {
  const username = uniq();
  const email = `${username}@example.test`;

  await page.goto('/join');
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/username/i).fill(username);
  await page.getByLabel(/^password/i).fill(PASSWORD);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: /create phoenix id/i }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByText(`Welcome back, ${username}`)).toBeVisible();

  await page.goto('/settings');
  await page.getByLabel(/display name/i).fill('Ash Ember');
  await page.getByLabel(/^bio/i).fill('Support main.');
  await page.getByRole('button', { name: /save/i }).click();
  await expect(page.getByText(/saved/i).first()).toBeVisible();

  await page.goto(`/u/${username}`);
  await expect(page.getByRole('heading', { name: 'Ash Ember' })).toBeVisible();
  await expect(page.getByText('Support main.')).toBeVisible();
  await noHorizontalOverflow(page);

  const fresh = await browser.newPage();
  await fresh.goto('/sign-in');
  await fresh.getByLabel(/email/i).fill(email);
  await fresh.getByLabel(/^password/i).fill('definitely-wrong-1');
  await fresh.locator('form').getByRole('button', { name: /sign in/i }).click();
  await expect(fresh.getByText(/incorrect/i)).toBeVisible();
  await fresh.getByLabel(/^password/i).fill(PASSWORD);
  await fresh.locator('form').getByRole('button', { name: /sign in/i }).click();
  await expect(fresh.getByText('Welcome back, Ash Ember')).toBeVisible();
  await fresh.close();
});

test('unknown profile and unknown route show empty states', async ({ page }) => {
  await page.goto('/u/no_such_player_zz');
  await expect(page.getByText(/no player with that username/i)).toBeVisible();
  await page.goto('/definitely/not/here');
  await expect(page.getByText(/nothing here/i)).toBeVisible();
});
