"""Fluxos E2E (Fase 4). Cada função recebe um `Fluxo` (coleta.py) já aberto e o
contexto da execução. Todos os seletores vêm de e2e/seletores.json via `f.el()`.

Convenções:
- `continuar=True` em verificações independentes: a falha fica registrada e o
  fluxo segue (ex.: um defeito conhecido no meio de um fluxo longo).
- `esperados=[(status, trecho_da_url)]` declara respostas 4xx que o passo
  provoca de propósito (ex.: senha errada -> 400 do Supabase).
"""

from __future__ import annotations

import json
import re
import time
import urllib.request
import uuid

from playwright.sync_api import expect

from coleta import Fluxo
from contas import mailpit_ids, mailpit_ultimo_link
from servidor import API_URL

AUTH_TOKEN_400 = (400, "/auth/v1/token")


# ---------------------------------------------------------------- helpers
_flags: dict[str, bool] | None = None


def flags_navegacao() -> dict[str, bool]:
    """Feature flags de navegação do backend (endpoint público), lidas uma vez."""
    global _flags
    if _flags is None:
        with urllib.request.urlopen(f"{API_URL}/feature-flags/navigation", timeout=15) as resp:
            _flags = json.load(resp)["flags"]
    return _flags


def _caminho(f: Fluxo) -> str:
    return f.page.url.split("3001", 1)[-1]


def login(f: Fluxo, email: str, senha: str, destino: str = r"/app$") -> None:
    f.page.goto(f.url("/login"))
    f.el("login.email").fill(email)
    f.el("login.senha").fill(senha)
    f.el("login.entrar").click()
    expect(f.page).to_have_url(re.compile(destino), timeout=20_000)


def digitar_data(f: Fluxo, alias_dia: str, ddmmaaaa: str) -> None:
    # Campo de data do MUI: seções Day/Month/Year; digitar no Day avança sozinho.
    f.el(alias_dia).click()
    f.page.keyboard.type(ddmmaaaa)


def unico(loc):
    """Espera sobrar um só elemento: a transição entre telas de auth renderiza a
    tela nova duas vezes por ~400ms (achado registrado no relatório)."""
    expect(loc).to_have_count(1)
    return loc


def sufixo() -> str:
    return f"{int(time.time()) % 1_000_000}"


# ======================================================== F01 proteção de rotas
def f01_protecao_rotas(f: Fluxo, ctx: dict) -> None:
    for rota, destino in [("/", "/login"), ("/app", "/login"), ("/app/tempo-livre/notas", "/login"),
                          ("/app/perfil", "/login"), ("/perfil/completar", "/login")]:
        with f.passo(f"deslogado: {rota} redireciona para {destino}", screenshot=False):
            f.page.goto(f.url(rota))
            expect(f.page).to_have_url(f.url(destino))
            expect(f.el("login.titulo")).to_be_visible()

    with f.passo("callback sem código válido volta ao login com erro"):
        f.page.goto(f.url("/auth/callback?code=invalido"))
        expect(f.page).to_have_url(re.compile(r"/login\?error=auth_callback_failed"))

    with f.passo("reset-password sem sessão mostra link inválido"):
        f.page.goto(f.url("/reset-password"))
        expect(f.el("reset.link_invalido")).to_be_visible()
        expect(f.el("reset.solicitar")).to_be_visible()

    with f.passo("login para testar as rotas com sessão"):
        login(f, ctx["contas"]["COMPLETO"]["email"], ctx["contas"]["COMPLETO"]["senha"])

    for rota in ["/login", "/create-account", "/forgot-password", "/perfil/completar", "/"]:
        with f.passo(f"logado: {rota} redireciona para /app", screenshot=False):
            f.page.goto(f.url(rota))
            expect(f.page).to_have_url(f.url("/app"))
            expect(f.el("home.titulo")).to_be_visible()

    bloqueadas = ["/app/missoes", "/app/ritmo-diario/semana", "/app/nutricao/receitas",
                  "/app/habitos/rotinas", "/app/metas/nova", "/app/configuracoes"]
    if not flags_navegacao().get("treinamento"):
        bloqueadas.append("/app/treinamento/programas/novo")
    for rota in bloqueadas:
        with f.passo(f"deep link bloqueado por flag: {rota} -> /app", screenshot=False):
            f.page.goto(f.url(rota))
            expect(f.page).to_have_url(f.url("/app"))

    with f.passo("deep link para rota liberada abre direto"):
        f.page.goto(f.url("/app/tempo-livre/notas"))
        expect(f.el("notas.titulo")).to_be_visible()


# ======================================================== F02 login
def f02_login(f: Fluxo, ctx: dict) -> None:
    conta = ctx["contas"]["COMPLETO"]
    with f.passo("abre /login e mostra o formulário"):
        f.page.goto(f.url("/login"))
        for alias in ["login.titulo", "login.email", "login.senha", "login.entrar", "login.google",
                      "login.esqueci", "login.criar_conta"]:
            expect(f.el(alias)).to_be_visible()

    with f.passo("enviar vazio mostra os erros dos dois campos"):
        f.el("login.entrar").click()
        expect(f.el("val.informe_email")).to_be_visible()
        expect(f.el("val.informe_senha")).to_be_visible()
        expect(f.page).to_have_url(f.url("/login"))

    with f.passo("e-mail com formato inválido"):
        f.el("login.email").fill("nao-e-um-email")
        f.el("login.senha").fill("qualquer")
        f.el("login.entrar").click()
        expect(f.el("val.email_invalido")).to_be_visible()

    with f.passo("senha errada mostra erro genérico", esperados=[AUTH_TOKEN_400]):
        f.el("login.email").fill(conta["email"])
        f.el("login.senha").fill("SenhaErrada!2026")
        f.el("login.entrar").click()
        expect(f.el("login.credenciais_invalidas")).to_be_visible()
        expect(f.page).to_have_url(f.url("/login"))

    with f.passo("mostrar senha alterna o tipo do campo"):
        expect(f.el("login.senha")).to_have_attribute("type", "password")
        f.el("login.mostrar_senha").click()
        expect(f.el("login.senha")).to_have_attribute("type", "text")

    with f.passo("caminho feliz: entra e chega em /app"):
        f.el("login.senha").fill(conta["senha"])
        f.el("login.entrar").click()
        expect(f.page).to_have_url(f.url("/app"), timeout=20_000)
        expect(f.el("home.titulo")).to_be_visible()

    with f.passo("voltar logo após o login não reabre o formulário de login", continuar=True):
        f.page.go_back()
        # O login substitui /login no histórico (router.replace): o Voltar sai do
        # app em vez de mostrar o formulário a quem já está logado.
        expect(f.page).not_to_have_url(re.compile(r"/login"))
        expect(f.el("login.email")).to_be_hidden()

    with f.passo("avançar volta para a home logada"):
        f.page.go_forward()
        expect(f.el("home.titulo")).to_be_visible()

    with f.passo("persistência: recarregar mantém a sessão"):
        f.page.reload()
        expect(f.page).to_have_url(f.url("/app"))
        expect(f.el("home.titulo")).to_be_visible()

    with f.passo("deep link direto continua logado"):
        f.page.goto(f.url("/app/perfil"))
        expect(f.el("perfil.titulo")).to_be_visible()


# ======================================================== F03 cadastro + confirmação + onboarding
def f03_cadastro(f: Fluxo, ctx: dict) -> None:
    s = sufixo()
    email, username, senha = f"e2e-py-novo-{s}@example.com", f"e2e_novo_{s}", "Aa1!SenhaForte2026"

    with f.passo("navega do login para o cadastro"):
        f.page.goto(f.url("/login"))
        f.el("login.criar_conta").click()
        expect(f.page).to_have_url(f.url("/create-account"))
        expect(unico(f.el("cadastro.titulo"))).to_be_visible()

    with f.passo("enviar vazio mostra erro em todos os campos obrigatórios"):
        f.el("cadastro.criar").click()
        expect(f.el("val.informe_email")).to_be_visible()
        expect(f.el("val.informe_senha")).to_be_visible()
        for campo in ["cadastro.email", "cadastro.nome", "cadastro.sobrenome", "cadastro.username",
                      "cadastro.senha", "cadastro.confirmar"]:
            expect(f.el(campo)).to_have_attribute("aria-invalid", "true")

    with f.passo("senha fraca mostra a checklist de requisitos"):
        f.el("cadastro.senha").fill("abc")
        expect(f.el("cadastro.requisitos")).to_be_visible()
        expect(f.el("cadastro.senha_fraca")).to_be_visible()

    with f.passo("username em uso e menor de 18 anos são recusados"):
        f.el("cadastro.username").fill("e2e_py_completo")
        digitar_data(f, "cadastro.dia", "01012015")
        f.el("cadastro.criar").click()
        expect(f.el("cadastro.username_em_uso")).to_be_visible()
        expect(f.el("cadastro.menor_de_idade")).to_be_visible()

    with f.passo("preenche dados válidos e cria a conta"):
        f.page.reload()
        f.el("cadastro.email").fill(email)
        f.el("cadastro.nome").fill("Nova")
        f.el("cadastro.sobrenome").fill("Pessoa")
        f.el("cadastro.username").fill(username)
        expect(f.el("cadastro.username_disponivel")).to_be_visible()
        digitar_data(f, "cadastro.dia", "15031992")
        f.el("cadastro.senha").fill(senha)
        f.el("cadastro.confirmar").fill(senha)
        ids = mailpit_ids(email)
        f.el("cadastro.criar").click()
        expect(f.el("cadastro.sucesso")).to_be_visible(timeout=15_000)

    link = None
    with f.passo("e-mail de confirmação chega no Mailpit"):
        link = mailpit_ultimo_link(email, "/auth/v1/verify", ids)
        assert link, "nenhum e-mail de confirmação com link /auth/v1/verify"

    with f.passo("link de confirmação passa por /auth/callback e abre sessão"):
        # auth/callback/route.ts documenta que a confirmação de e-mail também cai
        # nele, abre a sessão e segue para /perfil/completar.
        f.page.goto(link)
        f.page.wait_for_load_state("load")
        assert "redirect_to=" in link and "/auth/callback" in link.split("redirect_to=", 1)[1].replace("%2F", "/"), (
            f"o link de confirmação redireciona para {link.split('redirect_to=', 1)[-1]} "
            "(não para /auth/callback)")
        expect(f.page).to_have_url(f.url("/perfil/completar"), timeout=20_000)
        expect(f.el("onb.titulo")).to_be_visible()

    with f.passo("onboarding vem preenchido com os dados do cadastro"):
        expect(f.el("onb.nome")).to_have_value("Nova")
        expect(f.el("onb.username")).to_have_value(username)
        expect(f.el("onb.continuar")).to_be_enabled()

    with f.passo("conclui o onboarding e chega em /app"):
        f.el("onb.continuar").click()
        expect(f.page).to_have_url(f.url("/app"), timeout=15_000)
        expect(f.el("home.titulo")).to_be_visible()

    with f.passo("persistência: recarregar não volta para o onboarding"):
        f.page.reload()
        expect(f.page).to_have_url(f.url("/app"))
        f.page.goto(f.url("/perfil/completar"))
        expect(f.page).to_have_url(f.url("/app"))


# ======================================================== F04 gate de perfil incompleto
def f04_perfil_incompleto(f: Fluxo, ctx: dict) -> None:
    conta = ctx["contas"]["INCOMPLETO"]
    with f.passo("login com perfil incompleto vai para /perfil/completar"):
        login(f, conta["email"], conta["senha"], destino=r"/perfil/completar")
        expect(f.el("onb.titulo")).to_be_visible()

    with f.passo("Continuar fica desabilitado sem os campos obrigatórios"):
        expect(f.el("onb.continuar")).to_be_disabled()

    with f.passo("deep link para rota de negócio volta ao onboarding com returnTo"):
        f.page.goto(f.url("/app/tempo-livre/notas"))
        expect(f.page).to_have_url(re.compile(r"/perfil/completar\?returnTo=%2Fapp%2Ftempo-livre%2Fnotas"))

    with f.passo("returnTo externo é ignorado"):
        f.page.goto(f.url("/perfil/completar?returnTo=https://evil.example.com"))
        expect(f.el("onb.titulo")).to_be_visible()

    with f.passo("preenche e conclui: volta para a rota pedida (returnTo)"):
        f.page.goto(f.url("/perfil/completar?returnTo=%2Fapp%2Ftempo-livre%2Fnotas"))
        f.el("onb.nome").fill("Incompleto")
        f.el("onb.sobrenome").fill("Teste")
        f.el("onb.username").fill(f"e2e_inc_{sufixo()}")
        expect(f.el("cadastro.username_disponivel")).to_be_visible()
        digitar_data(f, "onb.dia", "20061988")
        # O form valida no blur (mode onBlur): o usuário sai do campo de data.
        f.page.keyboard.press("Tab")
        expect(f.el("onb.continuar")).to_be_enabled()
        f.el("onb.continuar").click()
        expect(f.page).to_have_url(f.url("/app/tempo-livre/notas"), timeout=15_000)
        expect(f.el("notas.titulo")).to_be_visible()


# ======================================================== F05 logout
def f05_logout(f: Fluxo, ctx: dict) -> None:
    conta = ctx["contas"]["LOGOUT"]
    mobile = f.page.viewport_size["width"] < 600
    with f.passo("login com a conta dedicada ao logout"):
        login(f, conta["email"], conta["senha"])

    with f.passo("sair pelo menu " + ("do drawer" if mobile else "da barra lateral")):
        if mobile:
            f.el("shell.abrir_menu").click()
        f.el("shell.sair").click()
        expect(f.page).to_have_url(f.url("/login"), timeout=15_000)
        expect(unico(f.el("login.titulo"))).to_be_visible()

    with f.passo("voltar do navegador não mostra a área logada"):
        # O que importa é o que o usuário vê: nenhuma página de /app pode reaparecer.
        # O logout carrega /login como documento novo; voltando, ou o servidor manda
        # de novo para /login, ou o histórico sai do app.
        f.page.go_back()
        expect(f.el("home.titulo")).to_be_hidden()
        expect(f.page).not_to_have_url(re.compile(r"/app"))

    with f.passo("rota protegida exige login de novo"):
        f.page.goto(f.url("/app/perfil"))
        expect(f.page).to_have_url(f.url("/login"))


# ======================================================== F06 recuperação de senha
def f06_recuperacao(f: Fluxo, ctx: dict) -> None:
    conta = ctx["contas"]["RECUPERACAO"]
    nova = f"Aa1!Nova{sufixo()}xy"

    with f.passo("navega do login para a recuperação"):
        f.page.goto(f.url("/login"))
        f.el("login.esqueci").click()
        expect(f.page).to_have_url(f.url("/forgot-password"))
        expect(unico(f.el("esqueci.titulo"))).to_be_visible()

    with f.passo("validações: vazio e e-mail inválido"):
        f.el("esqueci.enviar").click()
        expect(f.el("val.informe_email")).to_be_visible()
        f.el("esqueci.email").fill("x@")
        f.el("esqueci.enviar").click()
        expect(f.el("val.email_invalido")).to_be_visible()

    with f.passo("envio mostra confirmação neutra e cooldown de reenvio"):
        ids = mailpit_ids(conta["email"])
        f.el("esqueci.email").fill(conta["email"])
        f.el("esqueci.enviar").click()
        expect(f.el("esqueci.confirmacao")).to_be_visible()
        expect(f.el("esqueci.reenviar")).to_be_disabled()

    with f.passo("a tela de confirmação tem um único link 'Voltar para entrar'", continuar=True):
        expect(f.el("esqueci.voltar")).to_have_count(1)

    link = None
    with f.passo("e-mail de recuperação chega no Mailpit"):
        link = mailpit_ultimo_link(conta["email"], "/auth/v1/verify", ids)
        assert link, "nenhum e-mail de recuperação"

    with f.passo("link abre /reset-password com o formulário"):
        f.page.goto(link)
        expect(f.page).to_have_url(f.url("/reset-password"), timeout=15_000)
        expect(f.el("reset.senha")).to_be_visible()

    with f.passo("validações: senha fraca e confirmação diferente"):
        f.el("reset.senha").fill("abc")
        expect(f.el("cadastro.requisitos")).to_be_visible()
        f.el("reset.senha").fill(nova)
        f.el("reset.confirmar").fill(nova + "x")
        f.el("reset.salvar").click()
        expect(f.el("reset.nao_coincidem")).to_be_visible()

    with f.passo("salva a nova senha"):
        f.el("reset.confirmar").fill(nova)
        f.el("reset.salvar").click()
        expect(f.el("reset.sucesso")).to_be_visible(timeout=15_000)
        antiga = conta["senha"]
        conta["senha"] = nova  # o próximo viewport (e a nova tentativa) usam a senha atual
        conta["antiga"] = antiga

    with f.passo("'Ir para o login' leva ao login"):
        f.el("reset.ir_login").click()
        # Navegação client-side: espera a URL sair de /reset-password. Ainda com a
        # sessão de recuperação, o proxy pode mandar /login para /app.
        expect(f.page).to_have_url(re.compile(r"/(login|app)$"))

    with f.passo("senha antiga deixa de funcionar", esperados=[AUTH_TOKEN_400]):
        f.context.clear_cookies()
        f.page.goto(f.url("/login"))
        f.el("login.email").fill(conta["email"])
        f.el("login.senha").fill(conta["antiga"])
        f.el("login.entrar").click()
        expect(f.el("login.credenciais_invalidas")).to_be_visible()

    with f.passo("nova senha entra no app"):
        f.el("login.senha").fill(nova)
        f.el("login.entrar").click()
        expect(f.page).to_have_url(f.url("/app"), timeout=20_000)


# ======================================================== F07 Respiração (home)
def f07_home(f: Fluxo, ctx: dict) -> None:
    with f.passo("home carrega com título e saudação"):
        f.page.goto(f.url("/app"))
        expect(f.el("home.titulo")).to_be_visible()
        expect(f.el("home.saudacao")).to_be_visible()

    with f.passo("personalizar: esconder a saudação"):
        f.el("home.personalizar").click()
        expect(f.el("home.dialog_personalizar")).to_be_visible()
        f.el("home.switch_saudacao").click()
        expect(f.el("home.switch_saudacao")).not_to_be_checked()
        f.el("home.fechar_dialog").click()
        expect(f.el("home.saudacao")).to_be_hidden()

    with f.passo("persistência: a preferência sobrevive ao reload"):
        f.page.reload()
        expect(f.el("home.titulo")).to_be_visible()
        expect(f.el("home.saudacao")).to_be_hidden()

    with f.passo("restaura a saudação"):
        f.el("home.personalizar").click()
        f.el("home.switch_saudacao").click()
        expect(f.el("home.switch_saudacao")).to_be_checked()
        f.el("home.fechar_dialog").click()
        expect(f.el("home.saudacao")).to_be_visible()

    with f.passo("com algo em andamento em Tempo Livre, a home mostra a área"):
        titulo = f"Em andamento E2E {sufixo()}"
        f.page.goto(f.url("/app/tempo-livre/para-depois"))
        f.el("pd.guardar").click()
        f.el("dlg.titulo", f.el("pd.dialog")).fill(titulo)
        f.el("dlg.salvar", f.el("pd.dialog")).click()
        linha = f.page.locator("*").filter(has=f.page.get_by_text(titulo, exact=True)).filter(
            has=f.el("pd.mais_acoes")).last
        f.el("pd.mais_acoes", linha).click()
        f.el("menu.iniciar").click()
        f.page.goto(f.url("/app"))
        expect(f.el("home.abrir_tempo_livre")).to_be_visible()

    with f.passo("atalho 'Abrir Tempo Livre' navega para o módulo liberado"):
        f.el("home.abrir_tempo_livre").click()
        expect(f.page).to_have_url(f.url("/app/tempo-livre"), timeout=15_000)
        expect(f.el("tl.titulo")).to_be_visible()


# ======================================================== F15 flags na navegação client-side
def f15_flags_navegacao_cliente(f: Fluxo, ctx: dict) -> None:
    with f.passo("home não oferece atalho para módulo bloqueado"):
        # Cards e "Ver dia completo" de seções bloqueadas não aparecem. Se alguém
        # chegar lá por navegação client-side, o layout da seção devolve para /app.
        f.page.goto(f.url("/app"))
        expect(f.el("home.titulo")).to_be_visible()
        for alias in ("home.abrir_missoes", "home.abrir_metas", "home.ver_dia"):
            expect(f.el(alias)).to_have_count(0)

    with f.passo("sidebar mantém os módulos bloqueados desabilitados"):
        f.page.goto(f.url("/app"))
        if f.page.viewport_size["width"] < 600:
            f.el("shell.abrir_menu").click()
        expect(f.el("shell.missoes_bloqueado")).to_be_disabled()


# ======================================================== F16 treinamento
def f16_treinamento(f: Fluxo, ctx: dict) -> None:
    # Treinamento ainda lê um mock em memória no navegador: aqui só o acesso, a
    # biblioteca de exercícios e o deep link. O fluxo completo (rotina, calendário,
    # sessão, histórico) fica em tests/e2e/treinamento.spec.ts.
    if not flags_navegacao().get("treinamento"):
        with f.passo("Treinamento desligado por feature flag: deep link volta para /app", screenshot=False):
            f.page.goto(f.url("/app/treinamento"))
            expect(f.page).to_have_url(f.url("/app"))
        return

    with f.passo("barra lateral leva a Treinamento"):
        f.page.goto(f.url("/app"))
        f.el("shell.link_treinamento").click()
        expect(f.page).to_have_url(f.url("/app/treinamento"), timeout=15_000)
        expect(f.el("trein.titulo")).to_be_visible()

    with f.passo("biblioteca de exercícios busca e abre o detalhe"):
        f.page.goto(f.url("/app/treinamento/exercicios"))
        expect(f.el("trein.exercicios_titulo")).to_be_visible()
        supino = f.page.get_by_role("link", name=re.compile(r"^Supino reto\b"))
        agachamento = f.page.get_by_role("link", name=re.compile(r"^Agachamento livre\b"))
        # A barra de filtros vem do servidor: texto digitado antes da hidratação não
        # filtra. A lista só aparece depois que o cliente carrega.
        expect(agachamento).to_be_visible()
        f.page.wait_for_function(
            "el => Object.keys(el).some(k => k.startsWith('__reactProps'))",
            arg=f.el("trein.buscar_exercicios").element_handle(),
        )
        f.el("trein.buscar_exercicios").fill("Supino")
        expect(supino).to_be_visible()
        expect(agachamento).to_be_hidden()
        supino.click()
        expect(f.page.get_by_role("heading", name="Supino reto", level=1)).to_be_visible()

    with f.passo("deep link /app/treinamento/programas/novo abre direto"):
        f.page.goto(f.url("/app/treinamento/programas/novo"))
        expect(f.el("trein.novo_programa")).to_be_visible()
        f.sem_overflow_horizontal()


# ======================================================== F08 perfil
def f08_perfil(f: Fluxo, ctx: dict) -> None:
    novo = f"Teste{sufixo()}"
    with f.passo("perfil carrega com os dados do usuário"):
        f.page.goto(f.url("/app/perfil"))
        expect(f.el("perfil.titulo")).to_be_visible()
        expect(f.el("perfil.email")).to_have_value(ctx["contas"]["COMPLETO"]["email"])
        expect(f.el("perfil.username")).to_have_value("e2e_py_completo")
        original = f.el("perfil.nome").input_value()
        ctx["perfil_nome_original"] = original

    with f.passo("descartar alterações volta ao valor carregado"):
        f.el("perfil.nome").fill("Descartável")
        f.el("perfil.descartar").click()
        expect(f.el("perfil.nome")).to_have_value(original)

    with f.passo("menor de 18 anos é recusado"):
        f.el("perfil.ano").click()
        f.page.keyboard.type("2015")
        f.el("perfil.salvar").click()
        expect(f.page.get_by_text(re.compile("18 anos"))).to_be_visible()
        f.el("perfil.descartar").click()

    with f.passo("edita o nome e salva com feedback de sucesso"):
        f.el("perfil.nome").fill(novo)
        f.el("perfil.salvar").click()
        expect(f.el("perfil.sucesso")).to_be_visible()

    with f.passo("persistência: o nome salvo sobrevive ao reload"):
        f.page.reload()
        expect(f.el("perfil.nome")).to_have_value(novo)

    with f.passo("restaura o nome original"):
        f.el("perfil.nome").fill(original or "Teste")
        f.el("perfil.salvar").click()
        expect(f.el("perfil.sucesso")).to_be_visible()


# ======================================================== F09 Tempo Livre: captura e organização
def f09_tempo_livre_captura(f: Fluxo, ctx: dict) -> None:
    s = sufixo()
    sem_tipo, com_tipo = f"Ideia E2E {s}", f"Filme E2E {s}"

    with f.passo("abre Para depois pela aba"):
        f.page.goto(f.url("/app/tempo-livre"))
        expect(f.el("tl.titulo")).to_be_visible()
        f.el("tl.tab_para_depois").click()
        expect(f.page).to_have_url(f.url("/app/tempo-livre/para-depois"))
        expect(f.el("pd.titulo")).to_be_visible()

    with f.passo("guardar sem título mostra erro"):
        f.el("pd.guardar").click()
        dialogo = f.el("pd.dialog")
        expect(dialogo).to_be_visible()
        f.el("dlg.salvar", dialogo).click()
        expect(f.el("dlg.informe_titulo")).to_be_visible()

    with f.passo("guarda item sem tipo e ele aparece na lista"):
        f.el("dlg.titulo", f.el("pd.dialog")).fill(sem_tipo)
        f.el("dlg.salvar", f.el("pd.dialog")).click()
        expect(f.el("pd.toast")).to_be_visible()
        expect(f.page.get_by_text(sem_tipo, exact=True)).to_be_visible()

    with f.passo("persistência: o item continua após reload"):
        f.page.reload()
        expect(f.page.get_by_text(sem_tipo, exact=True)).to_be_visible()

    with f.passo("item salvo com tipo em 'Guardar para depois' avisa que foi para a Biblioteca",
                 continuar=True):
        f.el("pd.guardar").click()
        dialogo = f.el("pd.dialog")
        f.el("dlg.titulo", dialogo).fill(com_tipo)
        f.el("dlg.tipo_opcional", dialogo).click()
        f.page.get_by_role("option", name="Filme", exact=True).click()
        f.el("dlg.salvar", dialogo).click()
        # Com tipo, o item vai direto para a seção dele; o aviso tem de dizer qual.
        expect(f.el("pd.toast_biblioteca")).to_be_visible()
        expect(f.el("pd.toast")).to_be_hidden()

    with f.passo("Biblioteca: busca encontra o filme"):
        f.el("tl.tab_biblioteca").click()
        expect(f.el("bib.titulo")).to_be_visible()
        f.el("bib.busca").fill(com_tipo)
        expect(f.page.get_by_role("link", name=re.compile(re.escape(com_tipo)))).to_be_visible()

    with f.passo("detalhe do item abre e aguenta deep link e voltar"):
        f.page.get_by_role("link", name=re.compile(re.escape(com_tipo))).click()
        expect(f.page).to_have_url(re.compile(r"/app/tempo-livre/item/[0-9a-f-]{36}$"))
        expect(f.page.get_by_role("heading", name=com_tipo)).to_be_visible()
        ctx["item_url"] = f.page.url
        f.page.reload()
        expect(f.page.get_by_role("heading", name=com_tipo)).to_be_visible()
        f.page.go_back()
        expect(f.el("bib.titulo")).to_be_visible()

    with f.passo("item inexistente (UUID válido) mostra estado de não encontrado", continuar=True,
                 esperados=[(404, "/leisure/items/")]):
        f.page.goto(f.url(f"/app/tempo-livre/item/{uuid.uuid4()}"))
        expect(f.page.get_by_role("tablist")).to_be_visible()
        # Recurso que não existe não é erro transitório: "Tente novamente" engana.
        expect(f.page.get_by_text(re.compile("não encontrad|não existe", re.I))).to_be_visible(timeout=5_000)

    with f.passo("arquivar pelo menu tira o item de Para depois"):
        f.page.goto(f.url("/app/tempo-livre/para-depois"))
        # A linha não tem role própria: o menor elemento que contém o título E o
        # botão "Mais ações" é a linha do item (ancestrais vêm antes no DOM -> .last).
        linha = f.page.locator("*").filter(has=f.page.get_by_text(sem_tipo, exact=True)).filter(
            has=f.el("pd.mais_acoes")).last
        f.el("pd.mais_acoes", linha).click()
        f.el("menu.arquivar").click()
        expect(f.page.get_by_text(sem_tipo, exact=True)).to_be_hidden()


# ======================================================== F10 Notas (CRUD)
def f10_notas(f: Fluxo, ctx: dict) -> None:
    s = sufixo()
    titulo, conteudo, editado = f"Nota E2E {s}", f"conteúdo {s}", f"conteúdo editado {s}"

    with f.passo("Salvar desabilitado com o formulário vazio"):
        f.page.goto(f.url("/app/tempo-livre/notas"))
        f.el("notas.nova").click()
        expect(f.page).to_have_url(f.url("/app/tempo-livre/notas/nova"))
        expect(f.el("notas.salvar")).to_be_disabled()

    with f.passo("nota só com título é salva; o rótulo marca o conteúdo como opcional"):
        expect(f.el("notas.conteudo")).to_be_visible()
        f.el("notas.titulo_input").fill(f"Só título {s}")
        f.el("notas.salvar").click()
        expect(f.el("notas.toast")).to_be_visible()
        expect(f.page.get_by_text(f"Só título {s}", exact=True)).to_be_visible()

    with f.passo("cria nota com título e conteúdo"):
        f.page.goto(f.url("/app/tempo-livre/notas/nova"))
        f.el("notas.titulo_input").fill(titulo)
        f.el("notas.conteudo").fill(conteudo)
        f.el("notas.salvar").click()
        expect(f.el("notas.toast")).to_be_visible()
        expect(f.page).to_have_url(f.url("/app/tempo-livre/notas"))
        expect(f.page.get_by_text(titulo, exact=True)).to_be_visible()

    with f.passo("abre a nota e vai para a edição"):
        f.page.get_by_text(titulo, exact=True).click()
        expect(f.page.get_by_role("dialog", name=titulo)).to_be_visible()
        f.el("notas.editar").click()
        expect(f.page).to_have_url(re.compile(r"/notas/[0-9a-f-]{36}/editar$"))
        expect(f.el("notas.form_editar")).to_be_visible()
        expect(f.el("notas.conteudo")).to_have_value(conteudo)

    with f.passo("edita o conteúdo e salva"):
        f.el("notas.conteudo").fill(editado)
        f.el("notas.salvar").click()
        expect(f.page).to_have_url(f.url("/app/tempo-livre/notas"))
        expect(f.page.get_by_text(editado, exact=True)).to_be_visible()

    with f.passo("persistência: edição sobrevive ao reload"):
        f.page.reload()
        expect(f.page.get_by_text(editado, exact=True)).to_be_visible()

    with f.passo("arquiva a nota e ela aparece em Arquivadas"):
        f.page.get_by_text(titulo, exact=True).click()
        f.el("notas.editar").click()
        f.el("notas.arquivar").click()
        confirmacao = f.el("notas.confirmar_arquivar")
        expect(confirmacao).to_be_visible()
        f.el("notas.arquivar", confirmacao).click()
        f.page.wait_for_url(f.url("/app/tempo-livre/notas"))
        expect(f.page.get_by_text(titulo, exact=True)).to_be_hidden()
        f.el("notas.arquivadas").click()
        expect(f.page.get_by_text(titulo, exact=True)).to_be_visible()

    with f.passo("nota inexistente (UUID válido) não quebra a página", continuar=True,
                 esperados=[(404, "/leisure/notes/")]):
        f.page.goto(f.url(f"/app/tempo-livre/notas/{uuid.uuid4()}/editar"))
        expect(f.page.get_by_role("tablist")).to_be_visible()
        expect(f.page.get_by_role("alert").filter(has_text=re.compile(r"\w"))).to_be_visible()


# ======================================================== F11 Planejamento, Hobbies, Lugares, Histórico
def f11_tempo_livre_secoes(f: Fluxo, ctx: dict) -> None:
    s = sufixo()
    with f.passo("cria um hobby e ele aparece em Hobbies"):
        f.page.goto(f.url("/app/tempo-livre/hobbies"))
        expect(f.el("hobbies.titulo")).to_be_visible()
        f.el("hobbies.adicionar").click()
        expect(f.page).to_have_url(f.url("/app/tempo-livre/hobbies/novo"))
        f.el("dlg.titulo").fill(f"Hobby E2E {s}")
        f.el("dlg.salvar").click()
        expect(f.page).to_have_url(f.url("/app/tempo-livre/hobbies"))
        expect(f.page.get_by_text(f"Hobby E2E {s}", exact=True)).to_be_visible()

    with f.passo("'Adicionar' em Lugares cria um item que aparece em Lugares", continuar=True):
        f.page.goto(f.url("/app/tempo-livre/lugares"))
        expect(f.el("lugares.titulo")).to_be_visible()
        f.el("lugares.adicionar").click()
        dialogo = f.el("item.dialog_novo")
        expect(dialogo).to_be_visible()
        tipo = f.el("dlg.tipo", dialogo).inner_text().strip()
        f.el("dlg.titulo", dialogo).fill(f"Lugar E2E {s}")
        f.el("dlg.categoria", dialogo).click()
        f.page.get_by_role("option", name="Parque", exact=True).click()
        f.el("dlg.salvar", dialogo).click()
        expect(dialogo).to_be_hidden()
        try:
            expect(f.page.get_by_text(f"Lugar E2E {s}", exact=True)).to_be_visible(timeout=5_000)
        except AssertionError as e:
            raise AssertionError(f"item criado em Lugares não aparece na lista; o diálogo abriu com "
                                 f"Tipo='{tipo}' por padrão. {e}") from None

    with f.passo("planejamento: Salvar desabilitado com o form vazio"):
        f.page.goto(f.url("/app/tempo-livre/planejamento"))
        expect(f.el("plan.titulo")).to_be_visible()
        f.el("plan.planejar").first.click()
        expect(f.el("plan.form")).to_be_visible()
        expect(f.el("dlg.salvar")).to_be_disabled()

    with f.passo("planejamento: preenche título, início e fim"):
        f.el("dlg.titulo").fill(f"Plano E2E {s}")
        # Início/Fim são <input type="time"> nativos; o Chromium headless os mostra em
        # 12h com AM/PM: "1130P" = 23:30. Num campo 24h o "P" é ignorado (11:30), o que
        # também serve ao teste.
        f.el("plan.inicio").click()
        f.page.keyboard.type("1130P")
        f.el("plan.fim").click()
        f.page.keyboard.type("1145P")
        f.page.keyboard.press("Tab")

    with f.passo("planejamento: com título, início e fim, Salvar desabilitado explica o motivo",
                 continuar=True):
        # A duração é obrigatória (superRefine), mas o rótulo não diz isso e ela não é
        # calculada de Início/Fim: se Salvar continua desabilitado, o form tem de mostrar por quê.
        if f.el("dlg.salvar").is_disabled():
            # Mensagem do schema (planEntrySchema); não casa com o rótulo do campo.
            expect(f.page.get_by_text("Informe uma duração", exact=True)).to_be_visible(timeout=3_000)

    with f.passo("planejamento: preenche a duração e cria a atividade"):
        f.el("plan.duracao").fill("15")
        expect(f.el("dlg.salvar")).to_be_enabled()
        f.el("dlg.salvar").click()
        expect(f.page).to_have_url(f.url("/app/tempo-livre/planejamento"))
        expect(f.page.get_by_text(f"Plano E2E {s}").first).to_be_visible()

    with f.passo("histórico carrega"):
        f.el("tl.tab_historico").click()
        expect(f.page).to_have_url(f.url("/app/tempo-livre/historico"))
        expect(f.el("hist.titulo")).to_be_visible()


# ======================================================== F12 app shell
def f12_shell(f: Fluxo, ctx: dict) -> None:
    mobile = f.page.viewport_size["width"] < 600
    f.page.goto(f.url("/app"))
    if not mobile:
        with f.passo("navegação pela barra lateral e item ativo"):
            f.el("shell.link_tempo_livre").click()
            expect(f.page).to_have_url(f.url("/app/tempo-livre"))
            f.el("shell.link_perfil").click()
            expect(f.el("perfil.titulo")).to_be_visible()
            f.el("shell.link_respiracao").click()
            expect(f.el("home.titulo")).to_be_visible()

        with f.passo("item ativo da navegação é exposto como aria-current", continuar=True):
            f.el("shell.link_perfil").click()
            expect(f.el("perfil.titulo")).to_be_visible()
            atual = f.el("shell.link_perfil").get_attribute("aria-current")
            assert atual in ("page", "true"), f"link ativo sem aria-current (valor: {atual!r})"

        with f.passo("recolher e expandir a barra lateral"):
            f.el("shell.recolher").click()
            expect(f.el("shell.expandir")).to_be_visible()
            f.el("shell.expandir").click()
            expect(f.el("shell.recolher")).to_be_visible()

        with f.passo("voltar e avançar do navegador entre seções"):
            # Histórico: ... -> Respiração -> Perfil (passo do aria-current).
            f.page.go_back()
            expect(f.el("home.titulo")).to_be_visible()
            f.page.go_forward()
            expect(f.el("perfil.titulo")).to_be_visible()
    else:
        with f.passo("drawer abre e navega"):
            f.el("shell.abrir_menu").click()
            expect(f.el("shell.nav")).to_be_visible()
            f.el("shell.link_tempo_livre").click()
            expect(f.page).to_have_url(f.url("/app/tempo-livre"))
            expect(f.el("shell.nav")).to_be_hidden()

        with f.passo("drawer fecha com Escape"):
            f.el("shell.abrir_menu").click()
            expect(f.el("shell.nav")).to_be_visible()
            f.page.keyboard.press("Escape")
            expect(f.el("shell.nav")).to_be_hidden()

        with f.passo("drawer tem nome acessível", continuar=True):
            f.el("shell.abrir_menu").click()
            dialogo = f.page.get_by_role("dialog")
            expect(dialogo).to_be_visible()
            nome = dialogo.evaluate(
                "e => e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') ? "
                "document.getElementById(e.getAttribute('aria-labelledby'))?.innerText : '')")
            assert nome, "o drawer (role=dialog) não tem aria-label nem aria-labelledby"


# ======================================================== F13 404
def f13_404(f: Fluxo, ctx: dict) -> None:
    with f.passo("rota desconhecida mostra a página 404", esperados=[(404, "/rota-inexistente")]):
        f.page.goto(f.url("/rota-inexistente"))
        expect(f.el("nf.titulo")).to_be_visible()
        expect(f.el("nf.voltar")).to_be_visible()

    with f.passo("CTA volta ao início (login, sem sessão)"):
        f.el("nf.voltar").click()
        expect(f.page).to_have_url(f.url("/login"))
        expect(unico(f.el("login.titulo"))).to_be_visible()


# ======================================================== F14 responsivo
ROTAS_RESPONSIVO_PUBLICAS = ["/login", "/create-account", "/forgot-password", "/reset-password"]
ROTAS_RESPONSIVO_LOGADO = ["/app", "/app/perfil", "/app/tempo-livre", "/app/tempo-livre/para-depois",
                           "/app/tempo-livre/biblioteca", "/app/tempo-livre/planejamento",
                           "/app/tempo-livre/planejamento/nova", "/app/tempo-livre/historico",
                           "/app/tempo-livre/hobbies", "/app/tempo-livre/hobbies/novo",
                           "/app/tempo-livre/lugares", "/app/tempo-livre/notas",
                           "/app/tempo-livre/notas/nova"]


def f14_responsivo(f: Fluxo, ctx: dict) -> None:
    for rota in ROTAS_RESPONSIVO_PUBLICAS:
        with f.passo(f"sem overflow horizontal: {rota}", continuar=True):
            f.page.goto(f.url(rota))
            expect(f.page.get_by_role("heading").first).to_be_visible()
            f.sem_overflow_horizontal()
    with f.passo("login para as rotas autenticadas"):
        login(f, ctx["contas"]["COMPLETO"]["email"], ctx["contas"]["COMPLETO"]["senha"])
    for rota in ROTAS_RESPONSIVO_LOGADO:
        with f.passo(f"sem overflow horizontal: {rota}", continuar=True):
            f.page.goto(f.url(rota))
            expect(f.page.get_by_role("heading", level=1).first).to_be_visible()
            f.sem_overflow_horizontal()


DESK, MOB = "desktop", "mobile"

# (id, nome, prioridade, viewports, conta logada via storage_state ou None)
FLUXOS = [
    ("F01", "protecao-rotas", "crítico", [DESK, MOB], None, f01_protecao_rotas),
    ("F02", "login", "crítico", [DESK, MOB], None, f02_login),
    ("F03", "cadastro-confirmacao-onboarding", "crítico", [DESK, MOB], None, f03_cadastro),
    ("F04", "perfil-incompleto", "crítico", [DESK], None, f04_perfil_incompleto),
    ("F05", "logout", "crítico", [DESK, MOB], None, f05_logout),
    ("F06", "recuperacao-senha", "crítico", [DESK, MOB], None, f06_recuperacao),
    ("F15", "flags-navegacao-cliente", "alto", [DESK], "COMPLETO", f15_flags_navegacao_cliente),
    ("F07", "home-respiracao", "alto", [DESK], "COMPLETO", f07_home),
    ("F08", "perfil", "alto", [DESK], "COMPLETO", f08_perfil),
    ("F09", "tempo-livre-captura", "alto", [DESK], "COMPLETO", f09_tempo_livre_captura),
    ("F10", "tempo-livre-notas", "alto", [DESK], "COMPLETO", f10_notas),
    ("F11", "tempo-livre-secoes", "médio", [DESK], "COMPLETO", f11_tempo_livre_secoes),
    ("F12", "app-shell", "médio", [DESK, MOB], "COMPLETO", f12_shell),
    ("F13", "pagina-404", "médio", [DESK], None, f13_404),
    ("F14", "responsivo", "médio", [MOB], None, f14_responsivo),
    ("F16", "treinamento", "alto", [DESK], "COMPLETO", f16_treinamento),
]
