# Estado do projeto

Atualizado: 2026-11-26.

**Fase:** identidade O aplicada (ADR 0017), animações restauradas (ADR 0018), movimento suave e filtro por gesto integrados ao ramo principal; QA completo rodado (3 falhas = 500 passageiros do servidor); falta painel Preview | Código, peças das lacunas do bencho e push/deploy.
**Objetivo em andamento:** fechar a lista de `docs/CHECKLIST-PEDIDOS.md` (pedidos × estado) sem editar `src` durante o QA.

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
`npm run verify`: aprovado em 26/11 nas 9 etapas, depois do merge de `trabalho/telas-e-movimento` (commit 0c8da68). QA: 86 componentes e 165 animações, 1255 verificações, 3 falhas (500 do dev server; radar-chart e grid-distortion respondem 200 depois). Navegador: só início e Componentes.

## Próximo passo exato
1. Peças originais que faltam para as lacunas do bencho (signature, pull, step-player, time-scrubber, context-meter, label-input, aspect...) e a Bancada. Já feitas: slide-confirm, emoji-reactions. Painel de ajustes ao vivo: feito.
2. Cada peça nova: Write (não heredoc grande), `npm run catalog:index`, `verify`, teste no navegador.
3. Rerodar o QA nas peças novas; marcar "testada" só nas limpas.
4. Push e deploy (autorizados) quando o QA estiver limpo. Worktree `../THOTH-wt` e porta 3050: remover ao final.
Perguntas abertas: restaurar as 20 peças de 22/11? Esconder as famílias da galeria?
