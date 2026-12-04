import { expect, type Locator, type Page } from '@playwright/test';

import { el } from '../support/seletores';
import { escaparRegex } from '../support/texto';
import { aguardarHidratacao } from './app';

/**
 * Treinamento still reads an in-memory mock in the browser: whatever a test
 * creates lives only until the next full page load. Navigate through tabs
 * and links after creating data, never with `page.goto`/`page.reload`.
 */
export class TreinamentoPage {
  constructor(readonly page: Page) {}

  readonly titulo = () => el(this.page, 'trein.titulo');
  readonly abaHoje = () => el(this.page, 'trein.tab_hoje');
  readonly abaCalendario = () => el(this.page, 'trein.tab_calendario');
  readonly abaTreinos = () => el(this.page, 'trein.tab_treinos');
  readonly abaProgramas = () => el(this.page, 'trein.tab_programas');
  readonly abaProgresso = () => el(this.page, 'trein.tab_progresso');

  // Exercícios
  readonly buscaExercicios = () => el(this.page, 'trein.buscar_exercicios');
  /** A library card: a link whose accessible name starts with the exercise name. */
  readonly exercicio = (nome: string) =>
    this.page.getByRole('link', { name: new RegExp(`^${escaparRegex(nome)}\\b`) });

  // Progresso
  /** The "Total de treinos" tile: the smallest element holding the label (and its value). */
  readonly totalTreinos = () =>
    this.page
      .locator('div')
      .filter({ has: el(this.page, 'trein.total_treinos') })
      .last();

  // Rotina (treino)
  readonly criarTreino = () => el(this.page.getByRole('main'), 'trein.criar_treino').first();
  readonly nome = () => el(this.page, 'trein.nome');
  readonly adicionarExercicio = () => el(this.page, 'trein.adicionar_exercicio');
  readonly dialogoExercicio = () => el(this.page, 'trein.dialog_exercicio');
  readonly salvarTreino = () => el(this.page, 'trein.salvar_treino');
  readonly cabecalho = (nome: string) => this.page.getByRole('heading', { name: nome, level: 1 });

  // Calendário
  readonly planejar = () => el(this.page, 'trein.planejar');
  readonly dialogoPlanejar = () => el(this.page, 'trein.dialog_planejar');
  readonly proximoPeriodo = () => el(this.page, 'trein.proximo_periodo');
  readonly dialogoReagendar = () => el(this.page, 'trein.dialog_reagendar');
  /** A calendar card: a native button named "<rotina> — <status>". */
  readonly cartao = (rotina: string, status: string) =>
    this.page.getByRole('button', { name: `${rotina} — ${status}`, exact: true });

  // Hoje e sessão
  readonly treinoDeHoje = () => el(this.page, 'trein.treino_de_hoje');
  readonly iniciar = () => el(this.page, 'trein.iniciar');
  readonly iniciarLivre = () => el(this.page, 'trein.iniciar_livre');
  readonly peso = (serie = 1) => this.page.getByLabel(`Peso, série ${serie}`, { exact: true });
  readonly repeticoes = (serie = 1) =>
    this.page.getByLabel(`Repetições, série ${serie}`, { exact: true });
  readonly concluirSerie = () => el(this.page, 'trein.concluir_serie').first();
  readonly finalizar = () => el(this.page, 'trein.finalizar');
  readonly dialogoResumo = () => el(this.page, 'trein.dialog_resumo');

  /** Creates a routine with `exercicios`, from the "Criar treino" CTA of an empty account. */
  async criarRotina(nome: string, exercicios: string[]): Promise<void> {
    // Um clique antes da hidratação se perde: espera o React assumir a aba.
    await aguardarHidratacao(this.abaTreinos());
    await this.abaTreinos().click();
    await expect(this.page).toHaveURL(/\/app\/treinamento\/treinos$/);
    await this.criarTreino().click();
    await expect(this.page.getByRole('heading', { name: 'Novo treino', level: 1 })).toBeVisible();
    await this.nome().fill(nome);
    for (const exercicio of exercicios) {
      await this.adicionarExercicio().last().click();
      await el(this.dialogoExercicio(), 'trein.buscar_exercicio').fill(exercicio);
      await this.dialogoExercicio()
        .getByRole('button', { name: new RegExp(`^${exercicio}\\b`) })
        .click();
      await expect(this.dialogoExercicio()).toBeHidden();
    }
    await this.salvarTreino().click();
    await expect(this.cabecalho(nome)).toBeVisible();
  }

  /** Schedules `rotina` from the Calendário tab, on the dialog's default date (today). */
  async planejarRotina(rotina: string): Promise<void> {
    await this.abaCalendario().click();
    await this.planejar().click();
    const dialogo = this.dialogoPlanejar();
    await el(dialogo, 'trein.rotina').click();
    await this.page.getByRole('option', { name: rotina, exact: true }).click();
    await el(dialogo, 'trein.confirmar_planejar').click();
    await expect(dialogo).toBeHidden();
  }

  /** Fills one set (weight and reps) and completes it. */
  async registrarSerie(peso: string, repeticoes: string): Promise<void> {
    await this.peso().fill(peso);
    await this.repeticoes().fill(repeticoes);
    await this.concluirSerie().click();
  }

  /** The active exercise card's title (an h2). */
  readonly exercicioAtual = (nome: string): Locator =>
    this.page.getByRole('heading', { name: nome, level: 2 });
}
