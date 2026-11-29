"""Sobe (ou reaproveita) a pilha local inteira para os testes E2E em Python.

Ordem: Supabase local (Docker, porta 54321) -> backend kokyu-sam (3000) ->
frontend Next em modo produção (3001). Cada peça que já estiver rodando é
reaproveitada; só os processos que este módulo iniciou são encerrados no
`finally`. O Supabase (containers Docker) nunca é parado aqui: é caro de
subir e outros trabalhos locais podem estar usando.

Por que a porta 3001 e não a 3100 do playwright.config.ts: o Supabase local
só aceita redirects para `localhost:3001` (site_url e additional_redirect_urls
em kokyu-sam/supabase/config.toml), e os links de confirmação e de
recuperação de senha precisam voltar para o app que está sendo testado.

Variáveis opcionais:
  KOKYU_BACKEND_DIR  caminho do repo kokyu-sam (padrão: ../kokyu-sam)
  E2E_FRONT_PORT     porta do frontend (padrão: 3001)
  E2E_BUILD=1        força `pnpm build` antes de subir o frontend
"""

from __future__ import annotations

import json
import os
import shutil
import socket
import subprocess
import sys
import time
from contextlib import contextmanager
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
BACKEND = Path(os.environ.get("KOKYU_BACKEND_DIR", RAIZ.parent / "kokyu-sam")).resolve()
LOGS = RAIZ / "e2e" / "reports" / "_servidores"

PORTA_SUPABASE = 54321
PORTA_API = 3000
PORTA_FRONT = int(os.environ.get("E2E_FRONT_PORT", "3001"))

FRONT_URL = f"http://localhost:{PORTA_FRONT}"
API_URL = f"http://localhost:{PORTA_API}/api/v1"
SUPABASE_URL = f"http://127.0.0.1:{PORTA_SUPABASE}"
MAILPIT_URL = "http://127.0.0.1:54324"

# Chave pública de teste do Cloudflare Turnstile que sempre passa (a mesma do
# CI). O build precisa dela: a chave real de .env.local não valida em headless.
TURNSTILE_TESTE = "1x00000000000000000000AA"

WINDOWS = sys.platform == "win32"


def porta_aberta(porta: int) -> bool:
    with socket.socket() as s:
        s.settimeout(0.5)
        return s.connect_ex(("localhost", porta)) == 0


def espera_porta(porta: int, timeout: float = 30) -> None:
    """Igual à da skill testes-de-frontend: espera a porta aceitar conexões."""
    fim = time.time() + timeout
    while time.time() < fim:
        if porta_aberta(porta):
            return
        time.sleep(0.3)
    raise TimeoutError(f"porta {porta} não abriu em {timeout}s")


def _bin(nome: str) -> str:
    return shutil.which(nome) or nome


def chaves_supabase() -> dict:
    """Lê as chaves do Supabase LOCAL (`supabase status`). Nunca de outro ambiente."""
    saida = subprocess.run(
        [_bin(str(BACKEND / "node_modules" / ".bin" / ("supabase.CMD" if WINDOWS else "supabase"))),
         "status", "-o", "json"],
        cwd=BACKEND, capture_output=True, text=True, check=True,
    ).stdout
    status = json.loads(saida[saida.index("{"): saida.rindex("}") + 1])
    if not status["API_URL"].startswith("http://127.0.0.1"):
        raise RuntimeError("supabase status não aponta para o ambiente local; abortando")
    return status


def _garante_supabase() -> None:
    if porta_aberta(PORTA_SUPABASE):
        return
    print("[servidor] subindo Supabase local (docker)...", flush=True)
    cli = BACKEND / "node_modules" / ".bin" / ("supabase.CMD" if WINDOWS else "supabase")
    subprocess.run(
        [str(cli), "start", "-x", "studio,imgproxy,edge-runtime,logflare,vector,realtime,supavisor"],
        cwd=BACKEND, check=True,
    )
    espera_porta(PORTA_SUPABASE, timeout=300)


def _encerra(proc: subprocess.Popen) -> None:
    if proc.poll() is not None:
        return
    if WINDOWS:
        # shell=True cria um cmd.exe; terminate() mataria só ele e deixaria o node órfão.
        subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"], capture_output=True)
    else:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()


def _popen(comando: str, cwd: Path, env: dict, log: str) -> subprocess.Popen:
    LOGS.mkdir(parents=True, exist_ok=True)
    arquivo = open(LOGS / log, "w", encoding="utf-8")
    return subprocess.Popen(comando, shell=True, cwd=cwd, env=env, stdout=arquivo, stderr=subprocess.STDOUT)


def _env_front() -> dict:
    env = dict(os.environ)
    env.update(
        NEXT_PUBLIC_SUPABASE_URL=SUPABASE_URL,
        NEXT_PUBLIC_API_URL=API_URL,
        NEXT_PUBLIC_TURNSTILE_SITE_KEY=TURNSTILE_TESTE,
    )
    return env


@contextmanager
def servidores():
    """Garante Supabase + API + front no ar; encerra no fim só o que iniciou."""
    iniciados: list[subprocess.Popen] = []
    try:
        _garante_supabase()

        if not porta_aberta(PORTA_API):
            if not (BACKEND / "dist" / "main.js").exists():
                subprocess.run("pnpm build", shell=True, cwd=BACKEND, check=True)
            chaves = chaves_supabase()
            env = dict(os.environ)
            env.update(
                SUPABASE_URL=SUPABASE_URL,
                SUPABASE_SECRET_KEY=chaves["SECRET_KEY"],
                # Todas as sessões da suíte saem do mesmo IP.
                THROTTLE_DEFAULT_LIMIT="10000",
                LOG_LEVEL="warn",
            )
            print("[servidor] subindo API kokyu-sam :3000...", flush=True)
            iniciados.append(_popen("node dist/main.js", BACKEND, env, "api.log"))

        if not porta_aberta(PORTA_FRONT):
            if os.environ.get("E2E_BUILD") == "1" or not (RAIZ / ".next" / "BUILD_ID").exists():
                print("[servidor] pnpm build...", flush=True)
                subprocess.run("pnpm build", shell=True, cwd=RAIZ, env=_env_front(), check=True)
            print(f"[servidor] subindo front :{PORTA_FRONT}...", flush=True)
            iniciados.append(
                _popen(f"pnpm exec next start -p {PORTA_FRONT}", RAIZ, _env_front(), "front.log")
            )

        espera_porta(PORTA_API, timeout=60)
        espera_porta(PORTA_FRONT, timeout=120)
        yield
    finally:
        for proc in reversed(iniciados):
            _encerra(proc)


if __name__ == "__main__":
    with servidores():
        print(f"pilha no ar: front {FRONT_URL}, api {API_URL}. Ctrl+C para encerrar.")
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            pass
