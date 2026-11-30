---
name: project-context
description: Carrega o contexto do projeto antes de qualquer tarefa. Use no início de toda tarefa neste repositório, antes de planejar, implementar ou revisar, e sempre que houver dúvida sobre escopo, arquitetura ou regras de fronteira.
---

# Contexto do projeto

Leia os documentos antes de agir. Eles decidem; o código segue.

## Ordem de leitura

1. `AGENTS.md` da raiz: visão, regras de fronteira, regras de performance, fluxo de trabalho.
2. Conforme a tarefa:

| A tarefa envolve | Leia |
| ---------------- | ---- |
| Visão geral do projeto e comandos | `README.md` |
| Arquitetura, estrutura de pastas e fronteiras | `docs/architecture.md` |
| Design System, tokens e componentes visuais | `docs/design-system.md` |
| Desempenho, orçamento de bundle e regras Next 16/React 19 | `perf-audit/report.md` e `AGENTS.md` |
| Domínio específico (treino, hábitos, missões, etc.) | `docs/<feature>.md` (ex.: `docs/daily-rhythm.md`, `docs/training.md`) |

## Depois de ler

- Diga em uma ou duas frases o que os documentos decidem sobre a tarefa.
- Se documento e código discordam, avise o autor antes de continuar.
- Se a tarefa pede conteúdo que não existe no repositório (dados de pessoas, clientes, números), pergunte. Nunca invente.

## Fluxo obrigatório

Explorar, planejar, aprovação humana, implementar, revisar. Sem plano aprovado pelo autor, não há implementação.
