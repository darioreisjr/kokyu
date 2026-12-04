import type { Page } from '@playwright/test';

import { expect, test } from './fixtures';
import { aguardarHidratacao } from './pages/app';
import { digitarData } from './pages/auth';
import { el } from './support/seletores';
import { secaoLiberada } from './support/flags';

// Treinamento fica atrás da feature flag `treinamento` do backend: estes testes
// rodam só quando ela está ligada e são pulados quando está desligada. Os dados vivem num mock em memória no
// navegador (ver pages/treinamento.ts): cada teste cria os seus e navega só por
// abas e links depois disso.

test.beforeEach(async () => {
  test.skip(!(await secaoLiberada('treinamento')), 'Treinamento está desligado por feature flag.');
});

/** `dias` days from today in São Paulo (the suite's timezoneId), as DDMMAAAA. */
function diaDaqui(dias: number): string {
  const hoje = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const dia = new Date(hoje);
  dia.setDate(hoje.getDate() + dias);
  return [
    String(dia.getDate()).padStart(2, '0'),
    String(dia.getMonth() + 1).padStart(2, '0'),
    String(dia.getFullYear()),
  ].join('');
}

async function semOverflowHorizontal(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflow).toBe(false);
}

test.describe('Treinamento: acesso', () => {
  test('a barra lateral leva a Treinamento e o deep link abre direto', async ({
    page,
    shell,
    treinamento,
  }) => {
    await page.goto('/app');
    await shell.linkTreinamento().click();
    await expect(page).toHaveURL(/\/app\/treinamento$/, { timeout: 15_000 });
    await expect(treinamento.titulo()).toBeVisible();

    await page.goto('/app/treinamento/programas/novo');
    await expect(page).toHaveURL(/\/app\/treinamento\/programas\/novo$/);
    await expect(el(page, 'trein.novo_programa')).toBeVisible();
  });
});

test.describe('Treinamento: fluxo principal', () => {
  test('cria rotina, planeja para hoje, executa e vê no histórico e no progresso', async ({
    page,
    treinamento,
  }) => {
    test.setTimeout(90_000);
    const rotina = `Push PW ${Date.now()}`;
    await page.goto('/app/treinamento');
    await expect(treinamento.titulo()).toBeVisible();

    await treinamento.criarRotina(rotina, ['Supino reto', 'Desenvolvimento militar']);
    await treinamento.planejarRotina(rotina);
    await expect(treinamento.cartao(rotina, 'planejado')).toBeVisible();

    await treinamento.abaHoje().click();
    await expect(treinamento.treinoDeHoje()).toBeVisible();
    await expect(page.getByRole('heading', { name: rotina, level: 2 })).toBeVisible();
    await treinamento.iniciar().click();
    await page.waitForURL(/\/app\/treinamento\/sessao\//);

    await expect(treinamento.exercicioAtual('Supino reto')).toBeVisible();
    await treinamento.registrarSerie('70', '8');
    await el(page, 'trein.descanso_mais15').click();
    await el(page, 'trein.pular_descanso').click();
    await el(page, 'trein.proximo_exercicio').click();
    await expect(treinamento.exercicioAtual('Desenvolvimento militar')).toBeVisible();
    await treinamento.registrarSerie('35', '8');

    await treinamento.finalizar().click();
    const comoFoi = el(page, 'trein.dialog_como_foi');
    await expect(comoFoi).toBeVisible();
    await el(comoFoi, 'trein.finalizar_treino').click();
    await expect(treinamento.dialogoResumo()).toBeVisible();
    await expect(treinamento.dialogoResumo().getByText(rotina)).toBeVisible();
    await el(treinamento.dialogoResumo(), 'trein.concluir_resumo').click();

    await page.waitForURL(/\/app\/treinamento\/historico/);
    await expect(el(page, 'trein.historico_titulo')).toBeVisible();
    await expect(page.getByText(rotina)).toBeVisible();
    await treinamento.abaProgresso().click();
    await expect(el(page, 'trein.progresso_titulo')).toBeVisible();
    // O mock começa vazio a cada carregamento: o treino de agora é o único.
    await expect(treinamento.totalTreinos()).toHaveText(/Total de treinos\s*1$/);
  });
});

test.describe('Treinamento: calendário', () => {
  test('reagenda um treino para a semana seguinte e depois o pula', async ({
    page,
    treinamento,
  }) => {
    test.setTimeout(60_000);
    const rotina = `Calendário PW ${Date.now()}`;
    await page.goto('/app/treinamento');
    await treinamento.criarRotina(rotina, ['Supino reto']);
    await treinamento.planejarRotina(rotina);

    await treinamento.cartao(rotina, 'planejado').click();
    await el(page, 'trein.menu_reagendar').click();
    const dialogo = treinamento.dialogoReagendar();
    await expect(dialogo).toBeVisible();
    await digitarData(page, el(dialogo, 'trein.reagendar_dia'), diaDaqui(7));
    await el(dialogo, 'trein.mover').click();
    await expect(dialogo).toBeHidden();
    await expect(treinamento.cartao(rotina, 'planejado')).toBeHidden();

    await treinamento.proximoPeriodo().click();
    await treinamento.cartao(rotina, 'planejado').click();
    await el(page, 'trein.menu_pular').click();
    await expect(treinamento.cartao(rotina, 'pulado')).toBeVisible();
  });
});

test.describe('Treinamento: programas', () => {
  test('cria um programa com a rotina na segunda-feira e o inicia', async ({
    page,
    treinamento,
  }) => {
    test.setTimeout(60_000);
    const rotina = `Programa base PW ${Date.now()}`;
    const programa = `Programa PW ${Date.now()}`;
    await page.goto('/app/treinamento');
    await treinamento.criarRotina(rotina, ['Supino reto']);

    await treinamento.abaProgramas().click();
    // O estado vazio pode trazer o CTA no cabeçalho e no corpo: qualquer um serve.
    await el(page.getByRole('main'), 'trein.novo_programa_link').first().click();
    await expect(el(page, 'trein.novo_programa')).toBeVisible();
    await treinamento.nome().fill(programa);
    await el(page, 'trein.duracao_semanas').fill('2');
    await el(page, 'trein.adicionar_bloco').click();
    await el(page, 'trein.adicionar_semana').click();
    await el(page, 'trein.dia_seg').click();
    await page.getByRole('option', { name: rotina, exact: true }).click();
    await el(page, 'trein.criar_programa').click();
    await expect(treinamento.cabecalho(programa)).toBeVisible();

    await el(page, 'trein.iniciar_programa').click();
    await expect(el(page.getByRole('main'), 'trein.status_ativo')).toBeVisible();
    await expect(page.getByText(`Seg: ${rotina}`)).toBeVisible();
  });
});

test.describe('Treinamento: exercícios', () => {
  test('busca, filtra por músculo, abre o detalhe e favorita', async ({ page, treinamento }) => {
    await page.goto('/app/treinamento/exercicios');
    await expect(el(page, 'trein.exercicios_titulo')).toBeVisible();
    // A barra de filtros vem do servidor: texto digitado antes da hidratação não filtra.
    // A lista só aparece depois que o cliente carrega, então ela marca a hora certa.
    await expect(treinamento.exercicio('Agachamento livre')).toBeVisible();
    await aguardarHidratacao(treinamento.buscaExercicios());

    await treinamento.buscaExercicios().fill('Supino');
    await expect(treinamento.exercicio('Supino reto')).toBeVisible();
    await expect(treinamento.exercicio('Agachamento livre')).toBeHidden();

    await treinamento.buscaExercicios().fill('');
    await el(page, 'trein.musculo').click();
    await page.getByRole('option', { name: 'Quadríceps', exact: true }).click();
    await expect(treinamento.exercicio('Supino reto')).toBeHidden();
    await treinamento.exercicio('Agachamento livre').click();
    await expect(treinamento.cabecalho('Agachamento livre')).toBeVisible();
    await el(page, 'trein.favoritar').click();
    await expect(el(page, 'trein.desfavoritar')).toBeVisible();
  });
});

test.describe('Treinamento: mobile', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('treino livre com teclado numérico, sem overflow horizontal', async ({
    page,
    treinamento,
  }) => {
    await page.goto('/app/treinamento');
    // "Iniciar treino livre" só aparece depois do carregamento: mede sem o skeleton.
    await expect(treinamento.iniciarLivre()).toBeVisible();
    await semOverflowHorizontal(page);

    await treinamento.iniciarLivre().click();
    await page.waitForURL(/\/app\/treinamento\/sessao\//);
    await treinamento.adicionarExercicio().first().click();
    await el(treinamento.dialogoExercicio(), 'trein.buscar_exercicio').fill('Supino reto');
    await treinamento
      .dialogoExercicio()
      .getByRole('button', { name: /^Supino reto\b/ })
      .click();

    await expect(treinamento.peso()).toHaveAttribute('inputmode', 'decimal');
    await treinamento.registrarSerie('60', '10');
    await semOverflowHorizontal(page);

    await treinamento.finalizar().click();
    await el(el(page, 'trein.dialog_como_foi'), 'trein.pular_avaliacao').click();
    await expect(treinamento.dialogoResumo()).toBeVisible();
    // Treino livre sem rotina de origem: oferece salvar como rotina, sem obrigar.
    await expect(el(page, 'trein.salvar_como_rotina')).toBeVisible();
  });
});

test.describe('Treinamento: home', () => {
  test('a home mostra o treino planejado para hoje e leva de volta ao Treinamento', async ({
    page,
    shell,
    home,
    treinamento,
  }) => {
    const rotina = `Home PW ${Date.now()}`;
    await page.goto('/app/treinamento');
    await expect(treinamento.titulo()).toBeVisible();
    await treinamento.criarRotina(rotina, ['Supino reto']);
    await treinamento.planejarRotina(rotina);

    // Volta para a home pela barra lateral, sem recarregar: sem API de treino no backend,
    // o mock vive na memória do navegador e um reload apagaria a rotina planejada.
    await shell.linkRespiracao().click();
    await expect(home.titulo()).toBeVisible({ timeout: 15_000 });
    const cartao = home.cartaoTreinamento();
    await expect(cartao.getByText(rotina, { exact: true })).toBeVisible();
    // "Hoje • Planejado", com o horário no meio quando o treino tem um.
    await expect(cartao.getByText(/^Hoje( • \d{2}:\d{2})? • Planejado$/)).toBeVisible();

    await home.abrirTreinamento().click();
    await expect(page).toHaveURL(/\/app\/treinamento$/, { timeout: 15_000 });
    await expect(treinamento.titulo()).toBeVisible();
  });

  test.fixme('o treino planejado continua na home depois de recarregar', async () => {
    // Pendente: sem API de treino no backend (kokyu-sam), Treinamento lê um mock em
    // memória no navegador e o que se cria some no reload. Quando a API existir, este
    // teste repete o de cima com um reload antes de conferir o card.
  });
});
