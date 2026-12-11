# THOTH

Laboratório de front-end: biblioteca de componentes React, Kit HTML, animações, modelos de tela e de site, estúdio de shaders e editor, com código copiável. Responda em português (pt-BR).

## Arquitetura essencial
React 19 + TanStack Start (SSR) + Tailwind 4 + Motion. Catálogo como código em `src/catalog`. Camadas aplicadas por `check:deps`: `data/` importa só `data/`, `lib/`, `brand/`; `catalog/` não importa `features/`, `components/`, `data/`, `routes/`. Detalhes em `docs/ARCHITECTURE.md` e `docs/DECISIONS/`.

## Regras do projeto
- Nada de comando destrutivo (reset, clean, checkout destrutivo). Para tirar uma peça do catálogo, arquive-a em `archive/` e registre em `docs/recovery/INVENTARIO-REMOVIDOS.md` (o `verify` confere).
- Sem commit ou push sem autorização. Sem biblioteca nova sem necessidade.
- Propostas, capturas de tela e comparações de antes e depois não vão para o repositório (nem em `docs/`): mostre num artefato ou deixe na pasta temporária.
- Só chame algo de testado ou validado com evidência de execução.
- Acessibilidade, responsividade e `prefers-reduced-motion` não se sacrificam por estética.

## Comandos
`bun install` · `npm run dev` (porta 3000) · `npm run verify` (tipos, testes, camadas, marca, catálogo, índice da documentação, exemplos de uso) · `npm run build`. A lista completa está em `docs/DEVELOPMENT.md`.

## Documentação
`docs/` (arquitetura, desenvolvimento, convenções, textos, SEO, testes, decisões, origem das peças) e `docs/recovery/` (inventário das peças removidas). Mudanças: `CHANGELOG.md`. As skills de `.claude/skills/` trazem os fluxos para criar e auditar peças.
