# Estado do projeto

Atualizado: 2026-11-25.

**Fase:** identidade O aplicada (ADR 0017), animações restauradas (ADR 0018), início e Sistema de design redesenhados (sem validação visual); QA completo em andamento; movimento suave do site por fazer.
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
`npm run verify`: aprovado em 25/11 (antes de criar `archive/`; reexecutar). Navegador: só início e Componentes.

## Próximo passo exato
1. Quando o QA (`qa-componentes-rodada2.txt`, `qa-animacoes.txt` em `docs/audits/`) terminar: ler, separar artefato de defeito, corrigir os defeitos reais e marcar "testada" só nas peças limpas.
2. Implementar o movimento suave do site (pedido do usuário: "não é um site estático"): entrada de seções ao rolar, transição entre páginas (View Transitions), elevação em hover, contadores que sobem, flutuação lenta das peças do início; respeitar "reduzir movimento"; sem textura de fundo.
3. Depois: push do ramo e deploy (autorizados pelo usuário), só com o QA limpo.
Perguntas abertas: restaurar as 20 peças de 22/11 (`archive/recuperados/c284b01-*`)? Esconder as famílias da galeria?
