# Estado do projeto

Atualizado: 2026-11-25.

**Fase:** identidade O · Limão e lavanda aplicada (ADR 0017); animações restauradas (ADR 0018); melhorando as telas (início e Sistema de design), ainda não validado.
**Objetivo em andamento:** deixar o início e o Sistema de design com cara de site premium (pedido do usuário), depois reexecutar o QA de componentes e animações com a árvore parada.

## Feito (verificado)
- `bun install` e correção de camada (`src/data/logo-guard.ts`): `npm run verify` passa nas 6 verificações.
- Build de produção passa. Servidor dev em 3000 abre início e Componentes sem erro visível (só 2 telas vistas).
- Histórico investigado: 49 arquivos removidos recuperados em `archive/recuperados/`; inventário em `docs/recovery/INVENTARIO-REMOVIDOS.md`.
- Criados: `CLAUDE.md`, `RECOVERY.md`, `PROJECT_STATE.md`, `TASKS.md`, `SESSION_LOG.md`, `CHANGELOG.md`.

## Não feito
Tutoriais, biblioteca de recuperados na interface, ambiente de testes isolado, avaliação individual das peças, instalação de plugins/skills, hooks, tag de ponto seguro, commits.

## Problemas conhecidos
Pacote `catalog` de 1,9 MB; `public/` com 76 MB; telas e tema claro mal verificados; Etapas 2 a 5 da auditoria de 23/11 sem validação; nenhuma peça tem status testado/validado com evidência.

## Testes
`npm run verify`: aprovado em 25/11 (antes de criar `archive/`; reexecutar). Navegador: só início e Componentes.

## Próximo passo exato
1. Início e Sistema de design (arquivos novos/alterados: `src/features/dashboard/HomeHero.tsx`, `src/features/dashboard/Showcase.tsx` (função `Areas`), `src/features/design-system/DesignOverview.tsx`, `src/routes/design-system.tsx`): rodar `npm run verify`, abrir no navegador e conferir. Medido até aqui: sem rolagem lateral nem erro de console em 1440 e 390 px. **Pendente:** na composição do início, em larguras de 1024 a 1920 px, dois dos três cartões sobrepostos passam alguns px da caixa da figura (rotação); o título medido pode ter sido outro `h1` (conferir o `h1#home-title`). Capturas em `scratchpad/telas/` (não versionadas; gerar de novo com `docs/identity/quadro/capturas.mjs` como modelo).
2. Reexecutar o QA: `BASE=http://localhost:3000 node scripts/check-pieces.mjs components --all` e `... animations --all` com a árvore parada (nada de editar `src` durante a rodada).
3. Perguntas abertas ao usuário: restaurar as 20 peças animadas removidas em 22/11 (`archive/recuperados/c284b01-*`)? Esconder as famílias da galeria por duplicarem os efeitos?
