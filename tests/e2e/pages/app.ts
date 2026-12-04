import { expect, type Locator, type Page } from '@playwright/test';

import { el } from '../support/seletores';
import { escaparRegex } from '../support/texto';

/**
 * Waits until React has hydrated `locator`'s element. The home shortcuts are
 * `<button>`s with an onClick (no href), so a click before hydration is lost.
 */
export async function aguardarHidratacao(locator: Locator): Promise<void> {
  await expect
    .poll(() => locator.evaluate((el) => Object.keys(el).some((k) => k.startsWith('__reactProps'))))
    .toBe(true);
}

export class AppShell {
  constructor(readonly page: Page) {}

  readonly sair = () => el(this.page, 'shell.sair');
  readonly recolher = () => el(this.page, 'shell.recolher');
  readonly expandir = () => el(this.page, 'shell.expandir');
  readonly nav = () => el(this.page, 'shell.nav');
  readonly abrirMenu = () => el(this.page, 'shell.abrir_menu');
  readonly linkRespiracao = () => el(this.page, 'shell.link_respiracao');
  readonly linkTempoLivre = () => el(this.page, 'shell.link_tempo_livre');
  readonly linkPerfil = () => el(this.page, 'shell.link_perfil');
  readonly linkTreinamento = () => el(this.page, 'shell.link_treinamento');
  readonly missoesBloqueado = () => el(this.page, 'shell.missoes_bloqueado');

  isMobile(): boolean {
    return (this.page.viewportSize()?.width ?? 1440) < 600;
  }

  /** "Sair" lives in the sidebar on desktop and inside the drawer on mobile. */
  async logout(): Promise<void> {
    if (this.isMobile()) await this.abrirMenu().click();
    await this.sair().click();
  }
}

export class HomePage {
  constructor(readonly page: Page) {}

  readonly titulo = () => el(this.page, 'home.titulo');
  readonly personalizar = () => el(this.page, 'home.personalizar');
  readonly dialogoPersonalizar = () => el(this.page, 'home.dialog_personalizar');
  readonly switchEmFoco = () => el(this.page, 'home.switch_em_foco');
  readonly switchSaudacao = () => el(this.page, 'home.switch_saudacao');
  readonly saudacao = () => el(this.page, 'home.saudacao');
  readonly vazioGuardar = () => el(this.page, 'home.vazio_guardar');
  readonly vazioCriarMissao = () => el(this.page, 'home.vazio_criar_missao');
  readonly vazioPlanejarTreino = () => el(this.page, 'home.vazio_planejar_treino');
  /** The Treinamento card of "Áreas de hoje": the smallest element holding its title and its button. */
  readonly cartaoTreinamento = () =>
    this.page
      .locator('div')
      .filter({ has: el(this.page, 'home.card_treinamento_titulo') })
      .filter({ has: el(this.page, 'home.abrir_treinamento') })
      .last();
  readonly abrirTreinamento = () => el(this.page, 'home.abrir_treinamento');
  readonly secaoEmFoco = () => el(this.page, 'home.secao_em_foco');
  readonly fecharDialogo = () => el(this.page, 'home.fechar_dialog');
  readonly abrirTempoLivre = () => el(this.page, 'home.abrir_tempo_livre');
  readonly abrirMissoes = () => el(this.page, 'home.abrir_missoes');
  readonly abrirMetas = () => el(this.page, 'home.abrir_metas');
  readonly verDiaCompleto = () => el(this.page, 'home.ver_dia');
}

export class PerfilPage {
  constructor(readonly page: Page) {}

  readonly titulo = () => el(this.page, 'perfil.titulo');
  readonly nome = () => el(this.page, 'perfil.nome');
  readonly email = () => el(this.page, 'perfil.email');
  readonly username = () => el(this.page, 'perfil.username');
  readonly ano = () => el(this.page, 'perfil.ano');
  readonly salvar = () => el(this.page, 'perfil.salvar');
  readonly descartar = () => el(this.page, 'perfil.descartar');
  readonly sucesso = () => el(this.page, 'perfil.sucesso');

  // Avatar
  readonly foto = () => el(this.page, 'perfil.foto');
  readonly dialogoFoto = () => el(this.page, 'perfil.dialog_foto');
  readonly usarFoto = () => el(this.dialogoFoto(), 'perfil.usar_foto');
  readonly cancelarFoto = () => el(this.dialogoFoto(), 'perfil.cancelar_foto');
  readonly removerFoto = () => el(this.page, 'perfil.remover_foto');
  readonly imagemAvatar = (nomeCompleto: string) =>
    this.page.getByRole('img', { name: `Foto de perfil de ${nomeCompleto}` });

  /** Picks `arquivo` in the avatar input; the crop dialog opens. */
  async escolherFoto(arquivo: string): Promise<void> {
    await this.foto().setInputFiles(arquivo);
    await expect(this.dialogoFoto()).toBeVisible();
  }
}

export class TempoLivrePage {
  constructor(readonly page: Page) {}

  readonly titulo = () => el(this.page, 'tl.titulo');
  readonly abaParaDepois = () => el(this.page, 'tl.tab_para_depois');
  readonly abaBiblioteca = () => el(this.page, 'tl.tab_biblioteca');
  readonly abaHistorico = () => el(this.page, 'tl.tab_historico');
  /** A Histórico entry: the smallest element holding the title and a 5-star rating. */
  readonly entradaHistoricoComNota5 = (titulo: string) =>
    this.page
      .locator('*')
      .filter({ has: this.page.getByText(titulo, { exact: true }) })
      .filter({ has: el(this.page, 'hist.nota_5') })
      .last();

  // Para depois
  readonly paraDepoisTitulo = () => el(this.page, 'pd.titulo');
  readonly guardar = () => el(this.page, 'pd.guardar');
  readonly dialogoGuardar = () => el(this.page, 'pd.dialog');
  readonly toastGuardado = () => el(this.page, 'pd.toast');
  readonly toastBiblioteca = () => el(this.page, 'pd.toast_biblioteca');
  readonly informeTitulo = () => el(this.page, 'dlg.informe_titulo');

  // Biblioteca
  readonly bibliotecaTitulo = () => el(this.page, 'bib.titulo');
  readonly busca = () => el(this.page, 'bib.busca');
  /** Heading of the collections block, rendered only once the collections are loaded. */
  readonly minhasListas = () => el(this.page, 'bib.minhas_listas');

  // Lugares
  readonly lugaresTitulo = () => el(this.page, 'lugares.titulo');
  readonly adicionarLugar = () => el(this.page, 'lugares.adicionar');
  readonly dialogoNovoItem = () => el(this.page, 'item.dialog_novo');

  // Hobbies
  readonly hobbiesTitulo = () => el(this.page, 'hobbies.titulo');
  readonly adicionarHobby = () => el(this.page, 'hobbies.adicionar');

  // Formulários (diálogo ou página)
  readonly campoTitulo = (escopo: Page | Locator = this.page) => el(escopo, 'dlg.titulo');
  readonly campoTipoOpcional = (escopo: Page | Locator = this.page) =>
    el(escopo, 'dlg.tipo_opcional');
  readonly salvar = (escopo: Page | Locator = this.page) => el(escopo, 'dlg.salvar');
  readonly categoria = (escopo: Page | Locator = this.page) => el(escopo, 'dlg.categoria');

  readonly item = (titulo: string) => this.page.getByText(titulo, { exact: true });

  // Hoje: "O que cabe agora?"
  readonly adicionar = () => el(this.page, 'tl.adicionar');
  readonly vazioEncontrar = () => el(this.page, 'tl.vazio_encontrar');
  readonly toastIniciada = () => el(this.page, 'tl.toast_iniciada');
  readonly tempo = (rotulo: string) =>
    el(this.page, 'cabe.tempo').getByRole('button', { name: rotulo, exact: true });
  readonly humor = (rotulo: string) =>
    el(this.page, 'cabe.humor').getByRole('button', { name: rotulo, exact: true });
  readonly contexto = (rotulo: string) =>
    el(this.page, 'cabe.contexto').getByRole('button', { name: rotulo, exact: true });
  readonly minutosDisponiveis = () => el(this.page, 'cabe.minutos');
  readonly nadaCabe = () => el(this.page, 'cabe.nada');
  /** A suggestion or in-progress card: a link whose accessible name starts with the title. */
  readonly cartao = (titulo: string) =>
    this.page.getByRole('link', { name: new RegExp(`^${escaparRegex(titulo)}\\b`) });

  /** "Começar" next to the suggestion card of `titulo`. */
  comecar(titulo: string): Locator {
    return this.page
      .locator('*')
      .filter({ has: this.cartao(titulo) })
      .filter({ has: el(this.page, 'cabe.comecar') })
      .last()
      .getByRole('button', { name: 'Começar', exact: true });
  }

  /** Adds a hobby from Hoje's "Adicionar" menu with a fixed duration and optional tags. */
  async criarHobby(titulo: string, minutos: number, tags: string[] = []): Promise<void> {
    await this.adicionar().click();
    await el(this.page, 'tl.menu_hobby').click();
    const dialogo = this.dialogoNovoItem();
    await this.campoTitulo(dialogo).fill(titulo);
    await el(dialogo, 'item.duracao').click();
    await this.page.getByRole('option', { name: 'Fixa', exact: true }).click();
    await el(dialogo, 'item.duracao_min').fill(String(minutos));
    for (const tag of tags) {
      await el(dialogo, 'item.tags').fill(tag);
      await this.page.keyboard.press('Enter');
    }
    await this.salvar(dialogo).click();
    await expect(dialogo).toBeHidden();
  }

  /** The item row has no role: the smallest element holding the title and "Mais ações". */
  linha(titulo: string): Locator {
    return this.page
      .locator('*')
      .filter({ has: this.item(titulo) })
      .filter({ has: el(this.page, 'pd.mais_acoes') })
      .last();
  }

  async guardarParaDepois(titulo: string, tipo?: string): Promise<void> {
    await this.guardar().click();
    const dialogo = this.dialogoGuardar();
    await this.campoTitulo(dialogo).fill(titulo);
    if (tipo) {
      await this.campoTipoOpcional(dialogo).click();
      await this.page.getByRole('option', { name: tipo, exact: true }).click();
    }
    await this.salvar(dialogo).click();
  }

  async iniciar(titulo: string): Promise<void> {
    await el(this.linha(titulo), 'pd.mais_acoes').click();
    await el(this.page, 'menu.iniciar').click();
  }

  async arquivar(titulo: string): Promise<void> {
    await el(this.linha(titulo), 'pd.mais_acoes').click();
    await el(this.page, 'menu.arquivar').click();
  }
}

export class NotasPage {
  constructor(readonly page: Page) {}

  readonly titulo = () => el(this.page, 'notas.titulo');
  readonly nova = () => el(this.page, 'notas.nova');
  readonly formEditar = () => el(this.page, 'notas.form_editar');
  readonly tituloInput = () => el(this.page, 'notas.titulo_input');
  readonly conteudo = () => el(this.page, 'notas.conteudo');
  readonly salvar = () => el(this.page, 'notas.salvar');
  readonly arquivar = () => el(this.page, 'notas.arquivar');
  readonly confirmarArquivar = () => el(this.page, 'notas.confirmar_arquivar');
  readonly toast = () => el(this.page, 'notas.toast');
  readonly arquivadas = () => el(this.page, 'notas.arquivadas');
  readonly editar = () => el(this.page, 'notas.editar');
  readonly nota = (texto: string) => this.page.getByText(texto, { exact: true });

  /** "Arquivar" opens a confirmation dialog with its own "Arquivar" button. */
  async confirmarArquivamento(): Promise<void> {
    const dialogo = this.confirmarArquivar();
    await expect(dialogo).toBeVisible();
    await el(dialogo, 'notas.arquivar').click();
  }
}

export class NaoEncontradoPage {
  constructor(readonly page: Page) {}

  readonly titulo = () => el(this.page, 'nf.titulo');
  readonly voltar = () => el(this.page, 'nf.voltar');
}

export class ItemPage {
  constructor(readonly page: Page) {}

  readonly titulo = (titulo: string) => this.page.getByRole('heading', { name: titulo, level: 1 });
  readonly editar = () => el(this.page, 'item.editar');
  readonly formEditar = () => el(this.page, 'item.form_editar');
  readonly campoTitulo = () => el(this.page, 'item.titulo');
  readonly status = () => el(this.page, 'item.status');
  readonly duracao = () => el(this.page, 'item.duracao');
  readonly duracaoMin = () => el(this.page, 'item.duracao_min');
  readonly tags = () => el(this.page, 'item.tags');
  readonly salvar = () => el(this.page, 'dlg.salvar');
  readonly toastAtualizado = () => el(this.page, 'item.toast_atualizado');
  readonly naoEncontrado = () => el(this.page, 'item.nao_encontrado');
  readonly concluir = () => el(this.page, 'item.concluir');
  readonly dialogoRegistrar = () => el(this.page, 'item.dialog_registrar');
  readonly registrar = () => el(this.dialogoRegistrar(), 'item.registrar');
  readonly toastConcluido = () => el(this.page, 'item.toast_concluido');
  readonly tagsDoDetalhe = () => el(this.page, 'item.detalhe_tags');
  /** Detail subtitle: "<tipo> · <status>[ · <duração>]". */
  readonly subtitulo = (texto: string) => this.page.getByText(texto, { exact: true });

  async escolher(campo: Locator, opcao: string): Promise<void> {
    await campo.click();
    await this.page.getByRole('option', { name: opcao, exact: true }).click();
  }

  /**
   * MUI Rating draws each star as a `<label for>` next to a visually hidden radio. A
   * forced click on the radio lands on the first star, so the click goes to the label.
   */
  async avaliar(estrelas: number): Promise<void> {
    const dialogo = this.dialogoRegistrar();
    const estrela = dialogo.getByRole('radio', { name: `${estrelas} de 5 estrelas` });
    const id = await estrela.getAttribute('id');
    await dialogo.locator(`label[for="${id}"]`).click();
    await expect(estrela).toBeChecked();
  }
}

export class PlanejamentoPage {
  constructor(readonly page: Page) {}

  readonly titulo = () => el(this.page, 'plan.titulo');
  readonly formEditar = () => el(this.page, 'plan.form_editar');
  readonly campoTitulo = () => el(this.page, 'plan.titulo_input');
  readonly inicio = () => el(this.page, 'plan.inicio');
  readonly fim = () => el(this.page, 'plan.fim');
  readonly salvar = () => el(this.page, 'plan.salvar');
  readonly arquivar = () => el(this.page, 'plan.arquivar');
  readonly arquivados = () => el(this.page, 'plan.arquivados');
  readonly proximaSemana = () => el(this.page, 'plan.proxima_semana');
  readonly toastCriado = () => el(this.page, 'plan.toast_criado');
  readonly toastAtualizado = () => el(this.page, 'plan.toast_atualizado');
  readonly toastArquivado = () => el(this.page, 'plan.toast_arquivado');
  readonly entrada = (titulo: string) =>
    this.page.getByRole('button', { name: `Ver detalhes de ${titulo}`, exact: true });

  /** Opens the entry's detail dialog and follows its "Editar" link. */
  async abrirEdicao(titulo: string): Promise<void> {
    await this.entrada(titulo).click();
    const dialogo = this.page.getByRole('dialog', { name: titulo, exact: true });
    await el(dialogo, 'plan.editar').click();
    await expect(this.formEditar()).toBeVisible();
  }
}
