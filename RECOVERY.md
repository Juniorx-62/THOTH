# Como retomar o THOTH

Pedido simples numa conversa nova: **"Retome o THOTH do último checkpoint."**

## Passos (não replanejar nem refazer auditorias)
1. `git status --short` e `git log --oneline -5`: o que está no ar e o que está só na árvore de trabalho.
2. Ler `PROJECT_STATE.md` (fase, próximo passo exato) e `TASKS.md`.
3. Ler `docs/DECISIONS/` só se a tarefa tocar uma decisão. Não reabrir decisões sem justificativa técnica.
4. Ler o último bloco de `SESSION_LOG.md`.
5. Comparar a documentação com o código. Se divergirem, vale o código: corrigir o documento.
6. `bun install` se `node_modules` estiver vazio; depois `npm run verify`. Registrar o resultado real em `PROJECT_STATE.md`.
7. Continuar do "próximo passo" de `PROJECT_STATE.md`.

## Checkpoint (atualizar nesta ordem)
Quando: antes de nova fase, após tarefa importante, após auditoria ou mudança estrutural, antes de pausar e quando o contexto estiver longo.
`PROJECT_STATE.md` → `TASKS.md` → `SESSION_LOG.md` → `CHANGELOG.md` (se houve mudança) → `git status` para confirmar o que está salvo. Não commitar sem autorização do usuário.

## Interrupção inesperada
Parar de iniciar funcionalidades, estabilizar a operação atual, listar arquivos alterados e registrar exatamente onde parou e o que falta.

## Peças removidas
Código antigo fica em `archive/recuperados/` (fora do build). Inventário: `docs/recovery/INVENTARIO-REMOVIDOS.md`. Para achar mais: `git log --all --diff-filter=D --name-only -- src`.

## Hooks
Ainda **não implementados** (SessionStart, PreCompact, Stop, SessionEnd): ficam em `TASKS.md` e só serão ligados depois de testados.
