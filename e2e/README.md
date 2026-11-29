# E2E

Duas camadas de teste de ponta a ponta, com os mesmos seletores (`e2e/seletores.json`):

| Pasta           | O que é                                                                                                                                                                | Quando usar                                 |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `e2e/*.py`      | Harness de exploração em Playwright Python: reconhecimento de rotas, fluxos com evidências (screenshot por passo, console, rede, trace, vídeo) e relatório em Markdown | Auditoria completa e investigação de falhas |
| `tests/e2e/`    | Suíte permanente em `@playwright/test` (Page Objects, fixtures, `storageState`)                                                                                        | CI e desenvolvimento do dia a dia           |
| `e2e/*.spec.ts` | Specs originais do projeto (projeto `chromium` etc.)                                                                                                                   | Continuam como antes                        |

## Pré-requisitos (ambiente local)

- Docker rodando e o repo do backend em `../kokyu-sam` (ou `KOKYU_BACKEND_DIR`).
- `pnpm install` nos dois repos; para o harness, `pip install playwright && playwright install chromium`.
- Tudo roda contra o **Supabase local** (`127.0.0.1:54321`); os scripts recusam outro host. As contas de teste são criadas pela API admin local; as credenciais ficam em `e2e/.env.test` e `tests/e2e/.auth/`, ambos ignorados pelo git.

O frontend roda na porta **3001**, a única que o Supabase local aceita como redirect: os links de confirmação de cadastro e de recuperação de senha precisam voltar para o app testado. Pare o `pnpm dev` antes, porque ele usa a chave real do Turnstile de `.env.local`.

## Harness Python

```bash
cd e2e
python servidor.py               # opcional: sobe Supabase + API + front e fica no ar
python reconhecimento.py publicas
python reconhecimento.py logado  # atualiza a chave "rotas" de seletores.json
python executar.py               # todos os fluxos -> reports/<AAAA-MM-DD_HHMM>/relatorio.md
python executar.py F05 F09       # só alguns fluxos
python executar.py --relatorio reports/<pasta>   # regera o relatório
```

`executar.py` sobe o que estiver faltando (via `servidor.py`) e encerra só o que ele mesmo iniciou. Cada fluxo roda num contexto novo; um fluxo que falha é repetido uma vez (se passar na repetição, fica INSTÁVEL). Severidade, arquivo provável e palpite de causa de cada falha ficam em `analise.json`; as seções fixas do relatório, em `relatorio-extras.md`.

Não rode `contas.py` (nem outro script que resete senha) em paralelo com uma execução: o `PUT` de senha da API admin revoga todas as sessões do usuário.

## Suíte `@playwright/test`

```bash
pnpm test:e2e --project=e2e-desktop --project=e2e-mobile
pnpm test:e2e:ui
```

Defeitos conhecidos do relatório estão marcados com `test.fail()` e a anotação `defeito-conhecido`. Quando o defeito for corrigido, o teste passa a "falhar por passar"; aí basta remover o `test.fail()`.
