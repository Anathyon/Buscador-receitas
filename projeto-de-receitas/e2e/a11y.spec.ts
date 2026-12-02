import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

const pages = [
  ['home', '/'],
  ['receita', '/recipe/101'],
  ['favoritos', '/favorites'],
  ['lista de compras', '/shopping-list'],
  ['planejador', '/planner'],
  ['404', '/nao-existe'],
] as const;

for (const theme of ['light', 'dark'] as const) {
  for (const [name, path] of pages) {
    test(`acessibilidade (${theme}): ${name}`, async ({ page }) => {
      await page.addInitScript((t) => {
        localStorage.setItem('recipe-theme-storage', JSON.stringify({ state: { theme: t }, version: 0 }));
      }, theme);
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(600); // animações de entrada
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(
        serious.map(
          (v) =>
            `${v.id}: ${v.help} → ${v.nodes
              .slice(0, 3)
              .map((n) => n.target.join(' '))
              .join(' | ')}`,
        ),
      ).toEqual([]);
    });
  }
}
