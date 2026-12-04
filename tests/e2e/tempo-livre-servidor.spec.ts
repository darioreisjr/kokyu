import { TempoLivrePage } from './pages/app';
import { expect, test } from './fixtures';
import { SESSAO_COMPLETA, sufixo } from './support/contas';

// A lista de itens de Tempo Livre vem do servidor, junto com o HTML (#30): as
// telas pintam o conteúdo sem esperar o JS hidratar e buscar no navegador.

// O skeleton do MUI não tem papel acessível: a classe é o único jeito de achá-lo.
const SKELETON = '.MuiSkeleton-root';

test.describe('Tempo Livre: dados iniciais no servidor', () => {
  test('a Biblioteca chega com os itens no HTML, sem skeleton, mesmo sem JavaScript', async ({
    page,
    browser,
    tempoLivre,
  }) => {
    const titulo = `Servidor PW ${sufixo()}`;
    await page.goto('/app/tempo-livre/para-depois');
    await tempoLivre.guardarParaDepois(titulo, 'Filme');

    const semJs = await browser.newContext({
      storageState: SESSAO_COMPLETA,
      javaScriptEnabled: false,
    });
    try {
      const pagina = await semJs.newPage();
      await pagina.goto('/app/tempo-livre/biblioteca');
      const biblioteca = new TempoLivrePage(pagina);
      await expect(biblioteca.bibliotecaTitulo()).toBeVisible();
      await expect(biblioteca.item(titulo)).toBeVisible();
      // Antes, o HTML trazia seis skeletons no lugar da grade de itens.
      await expect(pagina.locator(SKELETON)).toHaveCount(0);
    } finally {
      await semJs.close();
    }
  });

  test('a hidratação usa os mesmos dados do servidor, sem erro', async ({ page, tempoLivre }) => {
    const erros: string[] = [];
    page.on('pageerror', (erro) => erros.push(erro.message));
    page.on('console', (mensagem) => {
      if (mensagem.type() === 'error') erros.push(mensagem.text());
    });

    await page.goto('/app/tempo-livre/biblioteca');
    await expect(tempoLivre.bibliotecaTitulo()).toBeVisible();
    await expect(page.locator(SKELETON)).toHaveCount(0);
    // Uma troca de aba depois da hidratação continua servindo a lista do cache.
    await tempoLivre.abaParaDepois().click();
    await expect(page).toHaveURL(/\/para-depois$/);
    await expect(page.locator(SKELETON)).toHaveCount(0);
    expect(erros.filter((texto) => /hydrat|did not match/i.test(texto))).toEqual([]);
  });
});
