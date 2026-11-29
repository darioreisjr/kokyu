"""Coleta de evidências por fluxo: console, pageerror, rede, screenshots, trace e vídeo.

Uso (dentro de um fluxo):

    with Fluxo(browser, "login-desktop", pasta_execucao, viewport=DESKTOP) as f:
        with f.passo("abre a tela de login"):
            f.page.goto(f.url("/login"))
            expect(f.el("login.email")).to_be_visible()

Cada `f.passo(...)` tira um screenshot full_page ao terminar (sempre, e com o
sufixo -FALHA quando o passo falha) e anexa a ele os erros de console, de página
e de rede que aconteceram durante o passo. Uma exceção dentro do passo encerra o
fluxo (os passos seguintes normalmente dependem dele); use `continuar=True`
para verificações independentes que não devem interromper o fluxo.
"""

from __future__ import annotations

import json
import re
import shutil
import time
import traceback
import unicodedata
from contextlib import contextmanager
from dataclasses import dataclass, field
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import Browser, Locator, Page, expect

from servidor import FRONT_URL

DESKTOP = {"width": 1440, "height": 900}
MOBILE = {"width": 390, "height": 844}

TIMEOUT_PADRAO_MS = 10_000  # critério de falha: elemento esperado não aparece em até 10s
expect.set_options(timeout=TIMEOUT_PADRAO_MS)

SELETORES = json.loads((Path(__file__).parent / "seletores.json").read_text(encoding="utf-8"))

# Hosts que são "o próprio app" (front, API kokyu-sam, Supabase local). Erros de
# outros hosts (ex.: challenges.cloudflare.com) são registrados, mas não reprovam.
HOSTS_DO_APP = {"localhost:3001", "localhost:3100", "localhost:3000", "127.0.0.1:54321"}


def slug(texto: str) -> str:
    texto = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", texto.lower()).strip("-")[:60]


class PassoFalhou(Exception):
    pass


@dataclass
class Evento:
    tipo: str  # console-error | console-warning | pageerror | rede
    texto: str
    passo: int
    reprova: bool = False


@dataclass
class Passo:
    numero: int
    descricao: str
    status: str = "PASSOU"  # PASSOU | FALHA | AVISO
    erro: str = ""
    screenshot: str = ""
    duracao_s: float = 0.0
    eventos: list = field(default_factory=list)


class Fluxo:
    def __init__(
        self,
        browser: Browser,
        nome: str,
        pasta_execucao: Path,
        viewport: dict = DESKTOP,
        storage_state: str | dict | None = None,
        is_mobile: bool | None = None,
    ):
        self.nome = nome
        self.pasta = pasta_execucao / nome
        if self.pasta.exists():
            shutil.rmtree(self.pasta)
        self.pasta.mkdir(parents=True)
        self._video_tmp = self.pasta / "_video"
        mobile = viewport["width"] < 600 if is_mobile is None else is_mobile
        self.context = browser.new_context(
            viewport=viewport,
            is_mobile=mobile,
            has_touch=mobile,
            locale="pt-BR",
            timezone_id="America/Sao_Paulo",
            storage_state=storage_state,
            record_video_dir=str(self._video_tmp),
            record_video_size=viewport,
        )
        self.context.set_default_timeout(TIMEOUT_PADRAO_MS)
        self.context.tracing.start(screenshots=True, snapshots=True, sources=True)
        self.passos: list[Passo] = []
        self.console: list[str] = []
        self.rede: list[str] = []
        self.eventos: list[Evento] = []
        # Respostas 4xx que o passo atual declarou como esperadas (ex.: senha errada -> 400).
        self._esperados: list[tuple[int, str]] = []
        self._inicio_req: dict = {}
        self.inicio = time.time()
        self.page = self.nova_pagina()

    # ------------------------------------------------------------------ coleta
    def nova_pagina(self) -> Page:
        page = self.context.new_page()
        page.on("console", self._on_console)
        page.on("pageerror", self._on_pageerror)
        page.on("request", lambda req: self._inicio_req.__setitem__(req, time.time()))
        page.on("response", self._on_response)
        page.on("requestfailed", self._on_requestfailed)
        return page

    @property
    def _passo_atual(self) -> int:
        return self.passos[-1].numero if self.passos else 0

    def _hora(self) -> str:
        return f"{time.time() - self.inicio:7.2f}s"

    def _on_console(self, msg) -> None:
        loc = msg.location or {}
        origem = f" ({loc.get('url', '')}:{loc.get('lineNumber', '')})" if loc.get("url") else ""
        linha = f"[{self._hora()}] [passo {self._passo_atual}] [{msg.type}] {msg.text}{origem}"
        self.console.append(linha)
        if msg.type == "error" and msg.text.startswith("Failed to load resource") and any(
            str(st) in msg.text and trecho in loc.get("url", "") for st, trecho in self._esperados
        ):
            return  # eco automático do navegador para uma resposta 4xx declarada como esperada
        if msg.type == "error":
            self.eventos.append(Evento("console-error", msg.text + origem, self._passo_atual))
        elif msg.type == "warning":
            self.eventos.append(Evento("console-warning", msg.text, self._passo_atual))

    def _on_pageerror(self, err) -> None:
        texto = f"{err.name}: {err.message}\n{err.stack or ''}".strip()
        self.console.append(f"[{self._hora()}] [passo {self._passo_atual}] [pageerror] {texto}")
        self.eventos.append(Evento("pageerror", texto, self._passo_atual, reprova=True))

    def _duracao_ms(self, req) -> str:
        ini = self._inicio_req.pop(req, None)
        return f"{(time.time() - ini) * 1000:.0f}ms" if ini else "?"

    def _on_response(self, resp) -> None:
        if resp.status < 400:
            self._inicio_req.pop(resp.request, None)
            return
        req = resp.request
        host = urlparse(resp.url).netloc
        do_app = host in HOSTS_DO_APP
        esperado = any(resp.status == s and trecho in resp.url for s, trecho in self._esperados)
        reprova = do_app and not esperado
        marca = "esperado" if esperado else ("APP" if do_app else "terceiro")
        linha = (
            f"[{self._hora()}] [passo {self._passo_atual}] {req.method} {resp.url} "
            f"-> {resp.status} {resp.status_text} ({self._duracao_ms(req)}) [{marca}]"
        )
        self.rede.append(linha)
        if not esperado:
            self.eventos.append(
                Evento("rede", f"{req.method} {resp.url} -> {resp.status}", self._passo_atual, reprova)
            )

    def _on_requestfailed(self, req) -> None:
        motivo = req.failure or "?"
        linha = (
            f"[{self._hora()}] [passo {self._passo_atual}] {req.method} {req.url} "
            f"-> FALHOU ({motivo}) ({self._duracao_ms(req)})"
        )
        self.rede.append(linha)
        # ERR_ABORTED é o navegador cancelando (navegação, prefetch RSC substituído):
        # registrado no rede.log, mas não é defeito do app.
        if "ERR_ABORTED" not in motivo:
            do_app = urlparse(req.url).netloc in HOSTS_DO_APP
            self.eventos.append(
                Evento("rede", f"{req.method} {req.url} -> {motivo}", self._passo_atual, do_app)
            )

    # ---------------------------------------------------------------- helpers
    def url(self, caminho: str) -> str:
        return FRONT_URL + caminho

    def el(self, chave: str, page: Page | None = None) -> Locator:
        """Localizador a partir de e2e/seletores.json (aliases descobertos no reconhecimento)."""
        alvo = page or self.page
        s = SELETORES["aliases"][chave]
        if "role" in s:
            kw = {"name": s["name"]} if "name" in s else {}
            if s.get("regex"):
                kw["name"] = re.compile(s["name"], re.I)
            elif "name" in s:
                kw["exact"] = s.get("exact", True)
            if "level" in s:
                kw["level"] = s["level"]
            loc = alvo.get_by_role(s["role"], **kw)
        elif "label" in s:
            loc = alvo.get_by_label(s["label"], exact=s.get("exact", True))
        elif "text" in s:
            loc = alvo.get_by_text(re.compile(s["text"], re.I) if s.get("regex") else s["text"],
                                   exact=s.get("exact", False))
        elif "testid" in s:
            loc = alvo.get_by_test_id(s["testid"])
        elif "id" in s:
            loc = alvo.locator(f"#{s['id']}")
        else:
            raise KeyError(f"alias {chave} sem estratégia de seletor")
        return loc.nth(s["nth"]) if "nth" in s else loc

    def sem_overflow_horizontal(self) -> None:
        largura = self.page.evaluate(
            "() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]"
        )
        if largura[0] > largura[1] + 1:
            culpados = self.page.evaluate(
                """() => { const w = document.documentElement.clientWidth; const r = [];
                for (const el of document.querySelectorAll('body *')) {
                  const b = el.getBoundingClientRect();
                  if (b.right > w + 1 && b.width > 0 && getComputedStyle(el).position !== 'fixed') {
                    r.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}` +
                      `[${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40)}] right=${Math.round(b.right)}`);
                  } if (r.length >= 5) break; } return r; }"""
            )
            raise AssertionError(
                f"overflow horizontal: scrollWidth {largura[0]} > clientWidth {largura[1]}; "
                f"elementos: {culpados}"
            )

    # ------------------------------------------------------------------ passos
    @contextmanager
    def passo(self, descricao: str, esperados: list[tuple[int, str]] | None = None,
              continuar: bool = False, screenshot: bool = True):
        p = Passo(len(self.passos) + 1, descricao)
        self.passos.append(p)
        self._esperados = esperados or []
        inicio = time.time()
        excecao = None
        try:
            yield p
        except Exception as e:  # noqa: BLE001 - registrar qualquer falha do passo
            excecao = e
            p.status = "FALHA"
            p.erro = f"{type(e).__name__}: {e}".strip()
            if not isinstance(e, AssertionError):
                p.erro += "\n" + "".join(traceback.format_exception(e)[-3:])
        finally:
            p.duracao_s = round(time.time() - inicio, 2)
            # Dá ao navegador a chance de entregar eventos de console/rede pendentes.
            try:
                self.page.wait_for_timeout(150)  # só para drenar eventos assíncronos já disparados
            except Exception:  # noqa: BLE001
                pass
            p.eventos = [e for e in self.eventos if e.passo == p.numero]
            if p.status == "PASSOU":
                reprovadores = [e for e in p.eventos if e.reprova]
                if reprovadores:
                    p.status = "FALHA"
                    p.erro = "; ".join(f"{e.tipo}: {e.texto.splitlines()[0]}" for e in reprovadores)
                elif any(e.tipo == "console-error" for e in p.eventos):
                    # console.error sem efeito visível: classificado depois no relatório.
                    p.status = "AVISO"
                    p.erro = "; ".join(
                        e.texto.splitlines()[0][:200] for e in p.eventos if e.tipo == "console-error"
                    )
            if screenshot or p.status != "PASSOU":
                sufixo = "-FALHA" if p.status == "FALHA" else ""
                nome = f"passo-{p.numero:02d}-{slug(descricao)}{sufixo}.png"
                try:
                    self.page.screenshot(path=str(self.pasta / nome), full_page=True)
                    p.screenshot = nome
                except Exception as e:  # noqa: BLE001
                    p.erro += f" (screenshot falhou: {e})"
            self._esperados = []
        if excecao is not None and not continuar:
            raise PassoFalhou(p.erro) from excecao

    # ---------------------------------------------------------------- encerrar
    @property
    def falhou(self) -> bool:
        return any(p.status == "FALHA" for p in self.passos)

    def __enter__(self) -> "Fluxo":
        return self

    def __exit__(self, tipo, valor, tb) -> bool:
        if tipo is not None and not isinstance(valor, PassoFalhou):
            # Erro fora de um passo (bug no próprio script): registra como passo falho.
            self.passos.append(Passo(len(self.passos) + 1, "erro fora de passo", "FALHA",
                                     "".join(traceback.format_exception(valor))[-1500:]))
        self.encerrar()
        return True  # o runner lê f.falhou; nunca propaga para não parar a execução

    def encerrar(self) -> None:
        try:
            self.context.tracing.stop(path=str(self.pasta / "trace.zip"))
        except Exception as e:  # noqa: BLE001
            self.console.append(f"[trace] falhou ao salvar: {e}")
        videos = [p.video for p in self.context.pages if p.video]
        self.context.close()  # o vídeo só é gravado no disco ao fechar o contexto
        if self.falhou and videos:
            try:
                shutil.move(videos[0].path(), self.pasta / "video.webm")
            except Exception as e:  # noqa: BLE001
                self.console.append(f"[video] falhou ao mover: {e}")
        shutil.rmtree(self._video_tmp, ignore_errors=True)
        (self.pasta / "console.log").write_text("\n".join(self.console) + "\n", encoding="utf-8")
        (self.pasta / "rede.log").write_text("\n".join(self.rede) + "\n", encoding="utf-8")

    def resumo(self) -> dict:
        return {
            "fluxo": self.nome,
            "falhou": self.falhou,
            "duracao_s": round(time.time() - self.inicio, 1),
            "passos": [
                {
                    "numero": p.numero,
                    "descricao": p.descricao,
                    "status": p.status,
                    "erro": p.erro,
                    "screenshot": p.screenshot,
                    "duracao_s": p.duracao_s,
                    "eventos": [{"tipo": e.tipo, "texto": e.texto, "reprova": e.reprova}
                                for e in p.eventos],
                }
                for p in self.passos
            ],
        }
