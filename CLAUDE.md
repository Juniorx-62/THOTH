# THOTH

Laboratório de front-end: biblioteca de componentes React, Kit HTML, animações, modelos de tela e de site, estúdio de shaders e editor, com código copiável. Responda em português (pt-BR).

## Arquitetura essencial
React 19 + TanStack Start (SSR) + Tailwind 4 + Motion. Catálogo como código em `src/catalog`. Camadas aplicadas por `check:deps`: `data/` importa só `data/`, `lib/`, `brand/`; `catalog/` não importa `features/`, `components/`, `data/`, `routes/`. Detalhes em `docs/ARCHITECTURE.md` e `docs/DECISIONS/`.

## Regras inegociáveis
- Nada de comando destrutivo (reset, clean, checkout destrutivo) nem remoção de peça sem arquivar em `archive/` e registrar em `docs/recovery/INVENTARIO-REMOVIDOS.md`.
- Sem commit/push sem autorização. Sem biblioteca nova sem necessidade. Nunca marcar algo como testado/validado sem evidência de execução.
- Acessibilidade, responsividade e `prefers-reduced-motion` não se sacrificam por estética.

## Comandos
`bun install` · `npm run dev` (porta 3000) · `npm run verify` (tipos, testes, camadas, marca, catálogo, exemplos) · `npm run build`.

## Continuidade (leia nesta ordem para retomar)
1. `git status` 2. `PROJECT_STATE.md` 3. `TASKS.md` 4. `docs/DECISIONS/` 5. último bloco de `SESSION_LOG.md`.
Procedimento completo: `RECOVERY.md`. Pedido de retomada: "Retome o THOTH do último checkpoint". Atualize esses arquivos durante o trabalho, não só no fim.

## Documentação
`docs/` (arquitetura, convenções, textos, SEO, testes, ADRs), `docs/recovery/` (inventário de removidos), `docs/audits/` (auditorias). Mudanças: `CHANGELOG.md`.
