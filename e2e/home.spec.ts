import { expect, test, type Page } from '@playwright/test';

import { navigationFlags } from './fixtures/flags';

/**
 * The home only shows its sections once something is going on: modules still
 * locked by feature flag contribute no data, and a fresh account would see
 * the empty state instead. Starting a Tempo Livre item gives it something.
 */
async function startLeisureItem(page: Page): Promise<void> {
  const title = `Home e2e ${Date.now()}`;
  await page.goto('/app/tempo-livre/para-depois');
  await page.getByRole('button', { name: 'Guardar para depois' }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Guardar para depois' });
  await dialog.getByRole('textbox', { name: 'Título' }).fill(title);
  await dialog.getByRole('button', { name: 'Salvar' }).click();
  const row = page
    .locator('*')
    .filter({ has: page.getByText(title, { exact: true }) })
    .filter({ has: page.getByRole('button', { name: 'Mais ações' }) })
    .last();
  await row.getByRole('button', { name: 'Mais ações' }).click();
  await page.getByRole('menuitem', { name: 'Iniciar' }).click();
  await expect(page.getByText(title, { exact: true })).toBeVisible();
}

test.describe('Respiração (Home)', () => {
  test('shows the day synthesis, completes a quick mission, and stays consistent after visiting Ritmo Diário', async ({
    page,
  }) => {
    const flags = await navigationFlags();
    test.skip(
      !flags.missoes || !flags['ritmo-diario'],
      'Completes a mission and visits Ritmo Diário, both behind feature flags that are off.',
    );

    // 1. Access Respiração.
    await page.goto('/app');
    await expect(page.getByRole('heading', { name: 'Respiração', level: 1 })).toBeAttached();

    // 2. Agora / Próximo.
    await expect(page.getByRole('heading', { name: 'Agora' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Próximo' })).toBeVisible();

    // 3. Em foco.
    await expect(page.getByRole('heading', { name: 'Em foco' })).toBeVisible();

    // 4. Áreas de hoje — Missões, Hábitos, Treinamento, Nutrição, Metas, Tempo Livre.
    // Card titles are `<h3>`, scoped by role/level to avoid matching the sidebar's own nav links of the same name.
    await expect(page.getByRole('heading', { name: 'Áreas de hoje' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Missões', level: 3 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Hábitos', level: 3 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Treinamento', level: 3 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Nutrição', level: 3 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Metas', level: 3 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Tempo Livre', level: 3 })).toBeVisible();

    // 5. Conclui uma Missão rapidamente em "Em foco".
    const focusMissionButton = page.getByRole('button', { name: /Concluir missão/ }).first();
    if (await focusMissionButton.isVisible().catch(() => false)) {
      await focusMissionButton.click();
      await expect(focusMissionButton).toBeDisabled();
    }

    // 6. Abre o Ritmo Diário a partir de "Próximo" e volta.
    await page.getByRole('button', { name: 'Ver dia completo' }).click();
    await expect(page).toHaveURL(/\/app\/ritmo-diario/);
    await expect(page.getByRole('heading', { name: 'Ritmo Diário' })).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/app$/);

    // 7. O snapshot continua consistente após voltar.
    await expect(page.getByRole('heading', { name: 'Agora' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Áreas de hoje' })).toBeVisible();
  });

  test('opens "Personalizar Respiração" and hides a section', async ({ page }) => {
    await startLeisureItem(page);
    await page.goto('/app');
    await expect(page.getByRole('heading', { name: 'Agora' })).toBeVisible();

    await page.getByText('Personalizar Respiração').click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    await dialog.getByRole('switch', { name: 'Mostrar seção Precisa de atenção' }).click();
    await page.getByRole('button', { name: 'Fechar' }).click();
    await expect(dialog).not.toBeVisible();
  });
});

test.describe('Respiração — mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('renders Agora/Próximo/Áreas/Adicionar without horizontal overflow', async ({ page }) => {
    await startLeisureItem(page);
    await page.goto('/app');

    await expect(page.getByRole('heading', { name: 'Agora' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Próximo' })).toBeVisible();
    // "Em foco" only shows while Missões or Metas is unlocked (it has no other source).
    await expect(page.getByRole('heading', { name: 'Áreas de hoje' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Adicionar', level: 2 })).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});
