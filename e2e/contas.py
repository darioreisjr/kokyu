"""Contas de teste no Supabase LOCAL (nunca em staging/produção).

O seed do backend é vazio de propósito, então as contas são criadas aqui pela
API admin do Supabase local (mesma abordagem de e2e/setup/auth.setup.ts) e o
perfil é completado pela API do kokyu-sam. As credenciais ficam em
e2e/.env.test (ignorado pelo git via `.env*`), nunca no relatório.
"""

from __future__ import annotations

import json
import secrets
import string
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from servidor import API_URL, MAILPIT_URL, SUPABASE_URL, chaves_supabase

ENV_TEST = Path(__file__).parent / ".env.test"

CONTAS = {
    # chave: (email, username, perfil completo?)
    "COMPLETO": ("e2e-py-completo@example.com", "e2e_py_completo", True),
    "LOGOUT": ("e2e-py-logout@example.com", "e2e_py_logout", True),
    "INCOMPLETO": ("e2e-py-incompleto@example.com", None, False),
    "RECUPERACAO": ("e2e-py-recuperacao@example.com", "e2e_py_recuperacao", True),
}


def _senha() -> str:
    # Requisitos do Supabase local: >= 12, minúscula, maiúscula, dígito e símbolo.
    base = "".join(secrets.choice(string.ascii_letters + string.digits) for _ in range(14))
    return f"Aa1!{base}"


def _req(metodo: str, url: str, chave: str, corpo: dict | None = None, bearer: str | None = None):
    dados = json.dumps(corpo).encode() if corpo is not None else None
    r = urllib.request.Request(url, data=dados, method=metodo)
    r.add_header("apikey", chave)
    r.add_header("Authorization", f"Bearer {bearer or chave}")
    r.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(r, timeout=15) as resp:
            texto = resp.read().decode() or "{}"
            return resp.status, json.loads(texto)
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode() or "{}")


def ler_env() -> dict:
    if not ENV_TEST.exists():
        return {}
    pares = (linha.split("=", 1) for linha in ENV_TEST.read_text().splitlines() if "=" in linha)
    return {k.strip(): v.strip() for k, v in pares}


def _salvar_env(env: dict) -> None:
    linhas = ["# Credenciais de TESTE do Supabase local (gerado por e2e/contas.py). Não commitar."]
    linhas += [f"{k}={v}" for k, v in sorted(env.items())]
    ENV_TEST.write_text("\n".join(linhas) + "\n")


def garantir_contas() -> dict:
    """Cria/reseta as contas e devolve {CHAVE: {email, senha}}."""
    chaves = chaves_supabase()
    service, anon = chaves["SERVICE_ROLE_KEY"], chaves["ANON_KEY"]
    env = ler_env()

    status, lista = _req("GET", f"{SUPABASE_URL}/auth/v1/admin/users?per_page=1000", service)
    assert status == 200, f"admin/users falhou: {status} {lista}"
    existentes = {u["email"]: u["id"] for u in lista.get("users", [])}

    contas = {}
    for chave, (email, username, completo) in CONTAS.items():
        senha = env.get(f"E2E_{chave}_SENHA") or _senha()
        if not completo and email in existentes:
            # O fluxo de onboarding completa este perfil; recria a conta para que
            # cada execução comece com o perfil incompleto de novo.
            status, corpo = _req("DELETE", f"{SUPABASE_URL}/auth/v1/admin/users/{existentes.pop(email)}",
                                 service)
            assert status in (200, 204), f"apagar {email}: {status} {corpo}"
        if email in existentes:
            status, _ = _req("POST", f"{SUPABASE_URL}/auth/v1/token?grant_type=password", anon,
                             {"email": email, "password": senha})
            if status != 200:
                # Só reseta quando a senha salva não funciona (ex.: o fluxo de recuperação
                # trocou). Atenção: o PUT de senha pela API admin REVOGA todas as sessões
                # do usuário, então nunca rode isto em paralelo com uma execução.
                status, corpo = _req("PUT", f"{SUPABASE_URL}/auth/v1/admin/users/{existentes[email]}",
                                     service, {"password": senha, "email_confirm": True})
            else:
                corpo = {}
        else:
            status, corpo = _req("POST", f"{SUPABASE_URL}/auth/v1/admin/users", service,
                                 {"email": email, "password": senha, "email_confirm": True})
        assert status in (200, 201), f"criar/atualizar {email}: {status} {corpo}"

        if completo:
            status, sessao = _req("POST", f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
                                  anon, {"email": email, "password": senha})
            assert status == 200, f"login de {email}: {status} {sessao}"
            status, corpo = _req("POST", f"{API_URL}/profile/complete", anon, {
                "firstName": "Teste", "lastName": chave.capitalize(),
                "username": username, "birthDate": "1990-01-01",
            }, bearer=sessao["access_token"])
            # 201 na primeira vez; 409 quando o perfil já estava completo.
            assert status in (201, 409), f"completar perfil {email}: {status} {corpo}"

        env[f"E2E_{chave}_EMAIL"] = email
        env[f"E2E_{chave}_SENHA"] = senha
        contas[chave] = {"email": email, "senha": senha}

    _salvar_env(env)
    return contas


def _mailpit_mensagens(email: str) -> list[dict]:
    url = f"{MAILPIT_URL}/api/v1/search?query=to:{urllib.parse.quote(email)}&limit=10"
    with urllib.request.urlopen(url, timeout=5) as r:
        return json.loads(r.read()).get("messages", [])  # mais recente primeiro


def mailpit_ids(email: str) -> set[str]:
    """IDs das mensagens já existentes (chame ANTES da ação que envia o e-mail).

    Não dá para filtrar por horário: o relógio da VM do Docker (Mailpit) pode
    estar defasado em relação ao do Windows.
    """
    try:
        return {m["ID"] for m in _mailpit_mensagens(email)}
    except Exception:  # noqa: BLE001
        return set()


def mailpit_ultimo_link(email: str, contem: str, ignorar_ids: set[str] | None = None,
                        timeout_s: float = 20) -> str | None:
    """Link do e-mail mais recente enviado a `email` (fora de `ignorar_ids`) que contém `contem`."""
    import re
    import time

    fim = time.time() + timeout_s
    while time.time() < fim:
        try:
            for m in _mailpit_mensagens(email):
                if ignorar_ids and m["ID"] in ignorar_ids:
                    continue
                with urllib.request.urlopen(f"{MAILPIT_URL}/api/v1/message/{m['ID']}", timeout=5) as r:
                    corpo = json.loads(r.read())
                html = corpo.get("HTML") or corpo.get("Text") or ""
                for link in re.findall(r"https?://[^\s\"'<>]+", html):
                    link = link.replace("&amp;", "&")
                    if contem in link:
                        return link
        except Exception:  # noqa: BLE001 - Mailpit ainda sem a mensagem
            pass
        time.sleep(0.5)
    return None


if __name__ == "__main__":
    for k, v in garantir_contas().items():
        print(k, v["email"])
