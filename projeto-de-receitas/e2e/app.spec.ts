import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

/** No mobile os links ficam dentro do menu lateral. */
async function openNav(page: Page) {
  const isMobile = (page.viewportSize()?.width ?? 1280) < 768;
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
}

test('busca uma receita, abre o detalhe e favorita', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Discover what to cook today' })).toBeVisible();

  await page.getByRole('searchbox').fill('wellington');
  await page.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(/query=wellington/);

  await page.getByRole('link', { name: 'Beef Wellington' }).first().click();
  await expect(page).toHaveURL(/\/recipe\/101/);
  await expect(page.getByRole('heading', { level: 1, name: 'Beef Wellington' })).toBeVisible();

  await page.getByRole('button', { name: /Add Beef Wellington to favorites/ }).click();
  await openNav(page);
  await page
    .getByRole('link', { name: /Favorites/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { name: 'My favorites' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Beef Wellington' })).toBeVisible();
});

test('filtros ficam na URL e podem ser removidos pelos chips', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Filters' }).click();
  await page.getByRole('button', { name: 'Beef', exact: true }).click();
  await expect(page).toHaveURL(/category=Beef/);
  await page.getByRole('button', { name: 'Remove filter Beef' }).click();
  await expect(page).not.toHaveURL(/category/);
});

test('ajusta porções, adiciona à lista de compras e marca item', async ({ page }) => {
  await page.goto('/recipe/101');
  await expect(page.getByText('1 kg')).toBeVisible();
  await page.getByRole('button', { name: 'Increase servings' }).click();
  await expect(page.getByText('1¼ kg')).toBeVisible();

  await page.getByRole('button', { name: 'Add to list' }).click();
  await openNav(page);
  await page
    .getByRole('link', { name: /Shopping list/ })
    .first()
    .click();
  await page.getByRole('checkbox', { name: /beef/ }).check();
  await expect(page.getByText('1 of 2 items')).toBeVisible();
});

test('modo cozinha percorre os passos e fecha com Esc', async ({ page }) => {
  await page.goto('/recipe/101');
  await page.getByRole('button', { name: 'Cook mode' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Step 1 of 3')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByText('Step 2 of 3')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('tema escuro persiste após recarregar', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Toggle theme/ }).click(); // system → light
  await page.getByRole('button', { name: /Toggle theme/ }).click(); // → dark
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('troca de idioma atualiza a interface', async ({ page }) => {
  await page.goto('/');
  await openNav(page);
  await page.getByRole('button', { name: 'Language' }).click();
  await page.getByRole('option', { name: 'Portuguese' }).click();
  await expect(page.getByRole('heading', { name: 'Descubra o que cozinhar hoje' })).toBeVisible();
});

test('rota inexistente mostra 404 amigável', async ({ page }) => {
  await page.goto('/nao-existe');
  await expect(page.getByText('Page not found')).toBeVisible();
});

test('API fora do ar mostra erro com opção de tentar novamente', async ({ page }) => {
  await page.route('https://www.themealdb.com/**', (route) => route.abort());
  await page.goto('/?query=pizza');
  await expect(page.getByRole('alert')).toContainText("Couldn't load recipes");
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
});

test('busca em português é traduzida para a API (carne bovina → beef)', async ({ page }) => {
  const queries: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.pathname.endsWith('search.php')) queries.push(u.searchParams.get('s') ?? '');
  });
  await page.goto('/');
  await page.getByRole('searchbox').fill('carne bovina');
  await page.getByRole('searchbox').press('Enter');
  await expect.poll(() => queries).toContain('beef');
});

test('planeja uma receita e a vê no planejador', async ({ page }) => {
  await page.goto('/recipe/102');
  await page.getByRole('combobox', { name: 'Plan' }).selectOption('tue');
  await openNav(page);
  await page
    .getByRole('link', { name: /Planner/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { name: 'Weekly planner' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Roast Beef' })).toBeVisible();
});

test('modo cozinha oferece cronômetro quando o passo tem tempo', async ({ page }) => {
  await page.goto('/recipe/101');
  await page.getByRole('button', { name: 'Cook mode' }).click();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.getByRole('button', { name: /Start 40 minutes timer/ }).click();
  await expect(page.getByRole('list', { name: 'Timers' })).toContainText('40:');
});
