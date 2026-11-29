"""Runner E2E (Fase 4-6): roda todos os fluxos em sequência e gera o relatório.

    python executar.py                 # todos os fluxos
    python executar.py F02 F09         # só alguns (por id)
    python executar.py --relatorio reports/<AAAA-MM-DD_HHMM>   # só regera o relatorio.md

Cada fluxo roda num browser.new_context() novo (isolado), em cada viewport
declarado. Um fluxo que falha é repetido uma vez: se passar na repetição vira
INSTÁVEL; se falhar de novo, FALHA confirmada. A execução nunca para num fluxo.

A análise humana (severidade, arquivo provável, palpite de causa) fica em
e2e/analise.json e é mesclada ao relatório pelo par (id do fluxo, trecho do passo).
"""

from __future__ import annotations

import json
import re
import sys
import time
from collections import defaultdict
from datetime import datetime
from pathlib import Path

from playwright.sync_api import sync_playwright

from coleta import DESKTOP, MOBILE, Fluxo
from contas import garantir_contas
from fluxos import FLUXOS
from servidor import FRONT_URL, servidores

AQUI = Path(__file__).parent
ANALISE = AQUI / "analise.json"
ESTADOS = AQUI / ".auth"
VIEWPORTS = {"desktop": DESKTOP, "mobile": MOBILE}
ORDEM_SEV = {"crítica": 0, "alta": 1, "média": 2, "baixa": 3, "a classificar": 4}


def salvar_sessao(browser, conta: dict, pasta: Path, chave: str) -> str:
    """Login real pela UI uma vez; os fluxos logados reaproveitam o storage_state."""
    caminho = ESTADOS / f"py-{chave.lower()}.json"
    ESTADOS.mkdir(exist_ok=True)
    f = Fluxo(browser, f"_setup-sessao-{chave.lower()}", pasta)
    with f:
        with f.passo("login de setup", screenshot=False):
            f.page.goto(f.url("/login"))
            f.el("login.email").fill(conta["email"])
            f.el("login.senha").fill(conta["senha"])
            f.el("login.entrar").click()
            f.page.wait_for_url(f"{FRONT_URL}/app", timeout=20_000)
            f.context.storage_state(path=str(caminho))
    if f.falhou:
        raise SystemExit(f"setup de sessão falhou: {f.passos[-1].erro}")
    return str(caminho)


def rodar_um(browser, pasta, nome, fn, vp, estado, ctx) -> dict:
    f = Fluxo(browser, nome, pasta, viewport=VIEWPORTS[vp], storage_state=estado)
    with f:
        fn(f, ctx)
    return f.resumo()


def executar(filtro: list[str]) -> Path:
    inicio = time.time()
    pasta = AQUI / "reports" / datetime.now().strftime("%Y-%m-%d_%H%M")
    pasta.mkdir(parents=True, exist_ok=True)
    resultados = []
    with servidores(), sync_playwright() as p:
        ctx = {"contas": garantir_contas()}
        browser = p.chromium.launch(headless=True)
        try:
            estados = {"COMPLETO": salvar_sessao(browser, ctx["contas"]["COMPLETO"], pasta, "COMPLETO")}
            for fid, nome, prioridade, viewports, logado, fn in FLUXOS:
                if filtro and fid not in filtro:
                    continue
                for vp in viewports:
                    rotulo = f"{fid}-{nome}-{vp}"
                    estado = estados.get(logado) if logado else None
                    print(f"\n>>> {rotulo}", flush=True)
                    r1 = rodar_um(browser, pasta, rotulo, fn, vp, estado, ctx)
                    r1.update(id=fid, prioridade=prioridade, viewport=vp, tentativa=1)
                    status = "PASSOU"
                    r2 = None
                    if r1["falhou"]:
                        print("    falhou; repetindo uma vez...", flush=True)
                        r2 = rodar_um(browser, pasta, rotulo + "-tentativa-2", fn, vp, estado, ctx)
                        r2.update(id=fid, prioridade=prioridade, viewport=vp, tentativa=2)
                        status = "FALHA" if r2["falhou"] else "INSTÁVEL"
                    elif any(ps["status"] == "AVISO" for ps in r1["passos"]):
                        status = "AVISO"
                    r1["status"] = status
                    r1["repeticao"] = r2
                    resultados.append(r1)
                    for ps in r1["passos"]:
                        if ps["status"] != "PASSOU":
                            print(f"    [{ps['status']}] {ps['descricao']}: {ps['erro'][:160]}", flush=True)
                    print(f"    => {status} ({r1['duracao_s']}s)", flush=True)
        finally:
            browser.close()
    meta = {"inicio": datetime.fromtimestamp(inicio).isoformat(timespec="seconds"),
            "duracao_s": round(time.time() - inicio, 1), "front": FRONT_URL}
    (pasta / "resultados.json").write_text(
        json.dumps({"meta": meta, "fluxos": resultados}, ensure_ascii=False, indent=2), encoding="utf-8")
    gerar_relatorio(pasta)
    return pasta


# ------------------------------------------------------------------ relatório
def _analise(fid: str, passo: str) -> dict:
    if not ANALISE.exists():
        return {}
    for a in json.loads(ANALISE.read_text(encoding="utf-8"))["falhas"]:
        if a["fluxo"] == fid and a["passo"].lower() in passo.lower():
            return a
    return {}


def _trecho_log(pasta: Path, fluxo: str, numero: int) -> str:
    linhas = []
    for arq in ("console.log", "rede.log"):
        caminho = pasta / fluxo / arq
        if caminho.exists():
            linhas += [ln for ln in caminho.read_text(encoding="utf-8").splitlines()
                       if f"[passo {numero}]" in ln and "ERR_ABORTED" not in ln
                       and ("error" in ln or "->" in ln or "pageerror" in ln)]
    return linhas[0][:220] if linhas else ""


def _celula(txt: str) -> str:
    return (txt or "").replace("|", "\\|").replace("\n", " ").strip()


def gerar_relatorio(pasta: Path) -> None:
    dados = json.loads((pasta / "resultados.json").read_text(encoding="utf-8"))
    fluxos = dados["fluxos"]
    analise_global = json.loads(ANALISE.read_text(encoding="utf-8")) if ANALISE.exists() else {}

    total_passos = sum(len(f["passos"]) for f in fluxos)
    passos_ok = sum(1 for f in fluxos for p in f["passos"] if p["status"] == "PASSOU")
    passos_falha = sum(1 for f in fluxos for p in f["passos"] if p["status"] == "FALHA")
    passos_aviso = sum(1 for f in fluxos for p in f["passos"] if p["status"] == "AVISO")
    cont = defaultdict(int)
    for f in fluxos:
        cont[f["status"]] += 1

    # Falhas: passo que falhou na 1ª tentativa; confirmada se o mesmo passo falhou na 2ª.
    falhas = []
    for f in fluxos:
        rep = {p["descricao"]: p for p in (f["repeticao"] or {}).get("passos", [])}
        for p in f["passos"]:
            if p["status"] != "FALHA":
                continue
            p2 = rep.get(p["descricao"])
            confirmada = bool(p2 and p2["status"] == "FALHA")
            a = _analise(f["id"], p["descricao"])
            falhas.append({
                "fluxo": f["fluxo"], "id": f["id"], "passo": f"{p['numero']:02d}. {p['descricao']}",
                "situacao": "FALHA" if confirmada else "INSTÁVEL",
                "severidade": a.get("severidade", "a classificar"),
                "esperado": a.get("esperado", ""), "aconteceu": a.get("aconteceu", p["erro"]),
                "erro": p["erro"], "screenshot": f"{f['fluxo']}/{p['screenshot']}" if p["screenshot"] else "",
                "log": _trecho_log(pasta, f["fluxo"], p["numero"]),
                "arquivo": a.get("arquivo", ""), "palpite": a.get("palpite", ""),
                "reproduzir": a.get("reproduzir", []), "achado": a.get("achado", ""),
            })
    falhas.sort(key=lambda x: (ORDEM_SEV.get(x["severidade"], 9), x["situacao"] != "FALHA", x["id"]))

    L = []
    L.append(f"# Relatório E2E — {pasta.name}\n")
    m = dados["meta"]
    L.append(f"Execução iniciada em {m['inicio']}, frontend em `{m['front']}` (build de produção, "
             "`next start`), API kokyu-sam local e Supabase local. Chromium headless "
             f"(Playwright Python). Tempo total: **{m['duracao_s'] / 60:.1f} min**.\n")
    L.append("## 1. Resumo\n")
    L.append("| Métrica | Valor |\n| --- | --- |")
    L.append(f"| Fluxos executados (fluxo × viewport) | {len(fluxos)} |")
    for st in ("PASSOU", "AVISO", "INSTÁVEL", "FALHA"):
        L.append(f"| Fluxos {st} | {cont.get(st, 0)} |")
    L.append(f"| Passos (1ª tentativa) | {total_passos} |")
    L.append(f"| Passos que passaram | {passos_ok} |")
    L.append(f"| Passos com FALHA | {passos_falha} |")
    L.append(f"| Passos com AVISO (console.error sem efeito visível) | {passos_aviso} |")
    L.append("")
    L.append("| Fluxo | Prioridade | Viewport | Status | Passos | Duração |\n| --- | --- | --- | --- | --- | --- |")
    for f in fluxos:
        ok = sum(1 for p in f["passos"] if p["status"] == "PASSOU")
        L.append(f"| {f['fluxo']} | {f['prioridade']} | {f['viewport']} | **{f['status']}** | "
                 f"{ok}/{len(f['passos'])} | {f['duracao_s']}s |")
    L.append("")

    L.append("## 2. Falhas por severidade\n")
    if not falhas:
        L.append("Nenhuma falha.\n")
    else:
        L.append("| # | Fluxo | Passo | Severidade | O que era esperado | O que aconteceu | Screenshot | "
                 "Trecho do log | Arquivo provável |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |")
        for i, x in enumerate(falhas, 1):
            shot = f"[png]({x['screenshot']})" if x["screenshot"] else "—"
            L.append(f"| {i} | {x['fluxo']} | {_celula(x['passo'])} ({x['situacao']}) | {x['severidade']} | "
                     f"{_celula(x['esperado'])} | {_celula(x['aconteceu'])[:300]} | {shot} | "
                     f"`{_celula(x['log'])[:160]}` | {_celula(x['arquivo'])} |")
        L.append("")

    L.append("## 3. Detalhe de cada falha\n")
    vistos = set()
    for i, x in enumerate(falhas, 1):
        L.append(f"### {i}. {x['fluxo']} — {x['passo']}\n")
        L.append(f"- **Situação:** {x['situacao']} · **Severidade:** {x['severidade']}")
        if x["achado"] and x["achado"] in vistos:
            L.append(f"- Mesmo defeito do achado \"{x['achado']}\" descrito acima (outro viewport).\n")
            continue
        vistos.add(x["achado"])
        L.append(f"- **Erro registrado:** `{_celula(x['erro'])[:600]}`")
        if x["log"]:
            L.append(f"- **Console/rede no passo:** `{_celula(x['log'])}`")
        if x["reproduzir"]:
            L.append("- **Como reproduzir manualmente:**")
            L += [f"  {n}. {etapa}" for n, etapa in enumerate(x["reproduzir"], 1)]
        if x["palpite"]:
            L.append(f"- **Palpite de causa (palpite, não verificado por correção):** {x['palpite']}")
        if x["arquivo"]:
            L.append(f"- **Arquivo provável:** {x['arquivo']}")
        L.append(f"- Evidências: `{x['screenshot'] or '—'}`, `{x['fluxo']}/trace.zip`, "
                 f"`{x['fluxo']}/video.webm`, `{x['fluxo']}/console.log`, `{x['fluxo']}/rede.log`\n")

    # Erros de console e de rede que aparecem em vários fluxos.
    L.append("## 4. Erros de console e de rede globais\n")
    ocorr = defaultdict(set)
    for f in fluxos:
        for p in f["passos"]:
            for e in p["eventos"]:
                if e["tipo"] == "console-warning":
                    continue
                chave = re.sub(r"[0-9a-f]{8}-[0-9a-f-]{27}", "<uuid>", e["texto"].splitlines()[0])
                chave = re.sub(r"\?.*?(\s|$)", "?… ", chave)[:200]
                ocorr[(e["tipo"], chave)].add(f["fluxo"])
    globais = sorted(((k, v) for k, v in ocorr.items() if len(v) >= 2), key=lambda kv: -len(kv[1]))
    if globais:
        L.append("| Tipo | Mensagem | Fluxos afetados |\n| --- | --- | --- |")
        for (tipo, msg), fl in globais:
            L.append(f"| {tipo} | `{_celula(msg)}` | {len(fl)} |")
    else:
        L.append("Nenhum erro repetido em dois ou mais fluxos.")
    L.append("")
    for bloco in analise_global.get("secoes_extras", []):
        L.append(bloco + "\n")
    extras = AQUI / "relatorio-extras.md"
    if extras.exists():
        L.append(extras.read_text(encoding="utf-8"))
    (pasta / "relatorio.md").write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"\nrelatório: {pasta / 'relatorio.md'}")


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["--relatorio"]:
        gerar_relatorio(Path(args[1]).resolve())
    else:
        executar([a for a in args if not a.startswith("-")])
