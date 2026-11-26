# Estado do projeto

Atualizado: 2026-11-25.

**Fase:** identidade escolhida e aplicada (O · Limão e lavanda, ADR 0017); falta migrar peças com cor fixa e validar celular e telas restantes.
**Objetivo em andamento:** validar a L no site (quadro de validação publicado) e migrar o catálogo com cor fixa.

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
Confirmar com o usuário o que ajustar na O (cores, títulos, bordas, botão limão no claro); depois migrar peças do catálogo com cor fixa (animações, seletor de cor, globo) e reexecutar o QA de componentes e animações com a árvore estável.
