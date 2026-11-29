"""Fase 3: reconhecimento visual de cada rota (skill testes-de-frontend).

Para cada rota: goto -> networkidle -> screenshot full_page -> inventário de
elementos por role (get_by_role) + snapshot ARIA -> erros de console/rede que
aparecem só por carregar a página. Grava o inventário em e2e/seletores.json
(chave "rotas"), preservando os "aliases" curados que os fluxos usam.

    python reconhecimento.py publicas     # rotas sem login
    python reconhecimento.py logado       # rotas com login (usa aliases login.*)
"""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

from coleta import DESKTOP, Fluxo, slug
from contas import ler_env
from servidor import FRONT_URL, servidores

AQUI = Path(__file__).parent
SELETORES = AQUI / "seletores.json"
ESTADO_LOGADO = AQUI / ".auth" / "py-completo.json"

PUBLICAS = ["/", "/login", "/create-account", "/forgot-password", "/reset-password",
            "/auth/callback", "/perfil/completar", "/app", "/rota-que-nao-existe"]

LOGADO = [
    "/app", "/app/perfil", "/perfil/completar", "/login",
    "/app/tempo-livre", "/app/tempo-livre/para-depois", "/app/tempo-livre/biblioteca",
    "/app/tempo-livre/planejamento", "/app/tempo-livre/planejamento/nova",
    "/app/tempo-livre/planejamento/id-inexistente/editar",
    "/app/tempo-livre/historico", "/app/tempo-livre/hobbies", "/app/tempo-livre/hobbies/novo",
    "/app/tempo-livre/lugares", "/app/tempo-livre/notas", "/app/tempo-livre/notas/nova",
    "/app/tempo-livre/notas/id-inexistente/editar",
    "/app/tempo-livre/item/id-inexistente", "/app/tempo-livre/item/id-inexistente/editar",
    "/app/rota-que-nao-existe",
]

# Módulos bloqueados por feature flag: só a URL final interessa (devem cair em /app).
BLOQUEADAS = [
    "/app/missoes", "/app/missoes/inbox", "/app/missoes/proximas", "/app/missoes/aguardando",
    "/app/missoes/backlog", "/app/missoes/concluidas", "/app/missoes/revisao",
    "/app/missoes/projetos", "/app/missoes/projetos/x", "/app/missoes/nova", "/app/missoes/x",
    "/app/ritmo-diario", "/app/ritmo-diario/calendario", "/app/ritmo-diario/foco",
    "/app/ritmo-diario/inbox", "/app/ritmo-diario/revisao", "/app/ritmo-diario/rotinas",
    "/app/ritmo-diario/semana",
    "/app/treinamento", "/app/treinamento/calendario", "/app/treinamento/exercicios",
    "/app/treinamento/exercicios/x", "/app/treinamento/historico", "/app/treinamento/programas",
    "/app/treinamento/programas/novo", "/app/treinamento/programas/x",
    "/app/treinamento/programas/x/editar", "/app/treinamento/progresso",
    "/app/treinamento/recuperacao", "/app/treinamento/sessao/x", "/app/treinamento/treinos",
    "/app/treinamento/treinos/novo", "/app/treinamento/treinos/x", "/app/treinamento/treinos/x/editar",
    "/app/nutricao", "/app/nutricao/compras", "/app/nutricao/despensa", "/app/nutricao/planejamento",
    "/app/nutricao/receitas", "/app/nutricao/receitas/nova", "/app/nutricao/receitas/x",
    "/app/nutricao/receitas/x/editar",
    "/app/habitos", "/app/habitos/novo", "/app/habitos/x", "/app/habitos/x/editar",
    "/app/habitos/arquivados", "/app/habitos/calendario", "/app/habitos/progresso",
    "/app/habitos/revisoes", "/app/habitos/todos", "/app/habitos/rotinas",
    "/app/habitos/rotinas/nova", "/app/habitos/rotinas/x", "/app/habitos/rotinas/x/editar",
    "/app/habitos/rotinas/x/executar",
    "/app/metas", "/app/metas/nova", "/app/metas/x", "/app/metas/x/editar", "/app/metas/check-ins",
    "/app/metas/concluidas", "/app/metas/em-andamento", "/app/metas/historico",
    "/app/metas/planejamento",
    "/app/configuracoes",
]

ROLES = ["heading", "button", "link", "textbox", "combobox", "checkbox", "radio", "switch",
         "tab", "spinbutton", "searchbox"]

NOME_JS = """e => {
  const t = s => (s || '').replace(/\\s+/g, ' ').trim();
  const by = e.getAttribute('aria-labelledby');
  if (by) return t(by.split(' ').map(id => document.getElementById(id)?.innerText).join(' '));
  if (e.getAttribute('aria-label')) return t(e.getAttribute('aria-label'));
  if (e.labels && e.labels.length) return t(e.labels[0].innerText);
  if (['INPUT','TEXTAREA'].includes(e.tagName)) return t(e.placeholder || e.title);
  return t(e.innerText || e.title || e.getAttribute('alt'));
}"""


def inventario(page) -> dict:
    inv = {}
    for role in ROLES:
        itens = []
        for el in page.get_by_role(role).all():
            try:
                nome = el.evaluate(NOME_JS)
                extra = el.evaluate(
                    "e => ({id: e.id || undefined, testid: e.dataset.testid || undefined,"
                    " visivel: !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length)})"
                )
            except Exception:  # noqa: BLE001 - elemento sumiu durante a leitura
                continue
            itens.append({"name": nome, **{k: v for k, v in extra.items() if v is not None}})
        if itens:
            inv[role] = itens
    return inv


def reconhecer(browser, rotas, pasta, storage_state=None, so_url=False) -> dict:
    resultado = {}
    for rota in rotas:
        nome = "recon-" + (slug(rota) or "raiz")
        f = Fluxo(browser, nome, pasta, viewport=DESKTOP, storage_state=storage_state)
        info: dict = {}
        pendentes: dict = {}
        f.page.on("request", lambda r: pendentes.__setitem__(r, r.url))
        f.page.on("requestfinished", lambda r: pendentes.pop(r, None))
        f.page.on("requestfailed", lambda r: pendentes.pop(r, None))
        with f:
            with f.passo(f"carrega {rota}", screenshot=not so_url):
                resp = f.page.goto(FRONT_URL + rota)
                try:
                    f.page.wait_for_load_state("networkidle")
                except Exception:  # noqa: BLE001
                    # O widget do Turnstile (Cloudflare) deixa um script blob: eternamente
                    # "pendente" para o Playwright, então networkidle nunca chega nas telas
                    # de auth. Cai para load + primeiro heading visível e registra o motivo.
                    info["networkidle"] = "não estabilizou; pendentes: " + ", ".join(
                        u[:90] for u in pendentes.values())
                    f.page.wait_for_load_state("load")
                    f.page.get_by_role("heading").first.wait_for(state="visible")
                info["status_http"] = resp.status if resp else None
                info["url_final"] = f.page.url.replace(FRONT_URL, "")
                info["titulo"] = f.page.title()
                if not so_url:
                    info["elementos"] = inventario(f.page)
                    (f.pasta / "aria.yml").write_text(
                        f.page.locator("body").aria_snapshot(), encoding="utf-8")
        p = f.passos[0]
        info["erros_ao_carregar"] = [
            {"tipo": e.tipo, "texto": e.texto[:400], "reprova": e.reprova} for e in p.eventos
            if e.tipo != "console-warning"
        ]
        info["avisos_console"] = len([e for e in p.eventos if e.tipo == "console-warning"])
        info["status_passo"] = p.status
        if p.status == "FALHA":
            info["erro"] = p.erro
        resultado[rota] = info
        print(f"{rota:55} -> {info.get('url_final')} [{p.status}] "
              f"erros={len(info['erros_ao_carregar'])}", flush=True)
    return resultado


def login_ui(browser, pasta) -> None:
    """Login real pela UI com os aliases login.* descobertos na etapa 'publicas'."""
    env = ler_env()
    f = Fluxo(browser, "recon-login", pasta)
    with f:
        with f.passo("login para o reconhecimento"):
            f.page.goto(f.url("/login"))
            f.el("login.email").fill(env["E2E_COMPLETO_EMAIL"])
            f.el("login.senha").fill(env["E2E_COMPLETO_SENHA"])
            f.el("login.entrar").click()
            f.page.wait_for_url("**/app", timeout=20_000)
            ESTADO_LOGADO.parent.mkdir(exist_ok=True)
            f.context.storage_state(path=str(ESTADO_LOGADO))
    if f.falhou:
        raise SystemExit(f"login falhou: {f.passos[-1].erro}")


def main() -> None:
    etapa = sys.argv[1] if len(sys.argv) > 1 else "publicas"
    pasta = AQUI / "reports" / "reconhecimento" / etapa
    dados = json.loads(SELETORES.read_text(encoding="utf-8"))
    inicio = time.time()
    with servidores(), sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        try:
            if etapa == "publicas":
                dados["rotas"]["deslogado"] = reconhecer(browser, PUBLICAS, pasta)
            else:
                login_ui(browser, pasta)
                dados["rotas"]["logado"] = reconhecer(browser, LOGADO, pasta, str(ESTADO_LOGADO))
                dados["rotas"]["bloqueadas_por_flag"] = reconhecer(
                    browser, BLOQUEADAS, pasta, str(ESTADO_LOGADO), so_url=True)
        finally:
            browser.close()
    SELETORES.write_text(json.dumps(dados, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"ok em {time.time() - inicio:.0f}s")


if __name__ == "__main__":
    main()
