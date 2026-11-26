# Estado do projeto

Atualizado: 2026-11-26.

**Fase:** identidade O, movimento suave, Bancada, Central de docs e de Prompts, 17 peças novas, status "testada" nos 101 componentes e QA completo limpo (componentes e animações). Falta publicar.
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
1. Avaliação individual de animações, telas e Kit (só os componentes foram avaliados: 108 testados pelo critério automático).
2. Recodificar o vídeo de 47 MB do Kit quando houver `ffmpeg` (`docs/audits/PESO.md`); trocar as fotos de pessoas e roupas (preciso ver as imagens).
3. Olhar do usuário nas telas (nada foi visto, só medido).
Decisões tomadas (sem pergunta): as 20 peças de 22/11 continuam arquivadas; as famílias de efeitos seguem como extras (ADR 0018); menu em quatro grupos por intenção (ADR 0019).
