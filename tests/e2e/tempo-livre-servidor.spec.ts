import { aguardarHidratacao, TempoLivrePage } from './pages/app';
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
      // As coleções também vêm do servidor: sem elas, "Minhas listas" entraria depois
      // da hidratação, acima dos itens já pintados, e os empurraria para baixo.
      await expect(biblioteca.minhasListas()).toBeVisible();
      // Antes, o HTML trazia seis skeletons no lugar da grade de itens.
      await expect(pagina.locator(SKELETON)).toHaveCount(0);
    } finally {
      await semJs.close();
    }
  });

  test('depois da hidratação, sem esperar a busca do navegador: nenhum skeleton e nenhum erro', async ({
    page,
    tempoLivre,
  }) => {
    const erros: string[] = [];
    page.on('pageerror', (erro) => erros.push(erro.message));
    page.on('console', (mensagem) => {
      if (mensagem.type() === 'error') erros.push(mensagem.text());
    });
    // Segura a revalidação do SWR no navegador: tudo o que aparece até liberar veio do
    // servidor. Sem a mudança, a grade ficaria em skeleton durante toda a espera.
    let liberar = () => {};
    const liberada = new Promise<void>((resolve) => (liberar = resolve));
    for (const rotaSegurada of ['**/api/v1/leisure/items', '**/api/v1/leisure/collections']) {
      await page.route(rotaSegurada, async (rota) => {
        await liberada;
        await rota.continue();
      });
    }

    await page.goto('/app/tempo-livre/biblioteca');
    await aguardarHidratacao(tempoLivre.abaParaDepois());
    // Contagem sem nova tentativa: vale para este instante, com as buscas ainda presas.
    expect(await page.locator(SKELETON).count()).toBe(0);
    expect(await tempoLivre.minhasListas().isVisible()).toBe(true);
    await tempoLivre.abaParaDepois().click();
    await expect(page).toHaveURL(/\/para-depois$/);
    expect(await page.locator(SKELETON).count()).toBe(0);

    liberar();
    expect(erros.filter((texto) => /hydrat|did not match/i.test(texto))).toEqual([]);
  });
});
