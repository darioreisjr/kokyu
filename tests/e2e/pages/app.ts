import { expect, type Locator, type Page } from '@playwright/test';

import { el } from '../support/seletores';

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
}

export class TempoLivrePage {
  constructor(readonly page: Page) {}

  readonly titulo = () => el(this.page, 'tl.titulo');
  readonly abaParaDepois = () => el(this.page, 'tl.tab_para_depois');
  readonly abaBiblioteca = () => el(this.page, 'tl.tab_biblioteca');
  readonly abaHistorico = () => el(this.page, 'tl.tab_historico');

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
