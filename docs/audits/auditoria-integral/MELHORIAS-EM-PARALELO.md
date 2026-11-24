# Melhorias em paralelo à auditoria (24/11/2026)

Ponto único de registro do trabalho da sessão de melhorias (pesquisa de referências e implementação), para a auditoria integral conferir. Nada aqui foi commitado. Plano completo e referências: [docs/PLANO-DE-MELHORIAS.md](../../PLANO-DE-MELHORIAS.md).

## O que mudou

### THOTH (`C:\Users\4Selet\www\THOTH`)
- **Aba "Modelos de site"** (`/sites`, `/sites/$siteId`): 8 sites montados com seções de `layouts`, páginas internas com seletor, "Copiar prompt do site" e "Copiar prompt da página".
  Arquivos: `src/catalog/sites/*`, `src/routes/sites/*`, `src/features/layouts/SiteComposition.tsx`, `src/components/app/navigation.ts`, `src/features/seo/page-heads.ts`, `src/features/seo/sitemap.ts`, `src/features/library/CopyForAi.tsx` (props `label` e `what`), `src/routeTree.gen.ts` (regenerado pelo build).
- **Componente novo `scratch-reveal`** (Raspadinha): `src/catalog/components/scratch-reveal/*`, registro em `registry-extra-21st.ts`, `catalog-index.json` regenerado.
- **Correção de exportação:** `Button.tsx` incluído em `files` de badge (Alert), spinner (EmptyState), dialog, dropdown-menu, navigation-menu e tooltip (Popover). O "Como usar" dessas peças importava `./Button`, que não ia na exportação.

- **Animação "Fundos animados"** (`backdrop-picker`) substitui 22 páginas avulsas de fundos (`/animations/dark-veil` etc.): palco grande sem véu escuro, faixa de fundos dentro da prévia, ajustes do fundo escolhido, cenas (só o fundo, destaque, loja, portfólio), copiar e tela cheia; o código segue as escolhas. Os endereços antigos redirecionam para `/animations/backdrop-picker?fundo=<id>`.
  Arquivos: `src/catalog/animations/definitions/backdrop-picker.tsx`, `backdrop-ids.ts`, `scene-mode.ts` (contexto `SceneChrome`), `scenes.tsx`, `registry-reactbits.ts` (os 22 saíram da lista), `src/routes/animations/$animationId.tsx` (redirect), `AnimationPage.tsx` (`setParam`, `previewMinHeight`), `types.ts`, `features/export/markdown.ts`. Catálogo: 155 para 133 animações. **Miniatura do cartão não gerada** (`animations:thumbs`). Favoritos de quem marcou um fundo avulso não foram migrados.

### GLYPHOS (`C:\Users\4Selet\www\GLYPHOS`)
- Exportação em **Vue 3** e **Svelte 5**: `src/features/export/formats.ts`, `use-export.ts`, `ExportPanel.tsx`; teste em `tests/unit/styles-export.test.ts`.

### Orthos UI (`C:\Users\4Selet\www\orthos-ui`)
- Três componentes das propostas de alta prioridade em `docs/pendencias.md`: **Lista de resumo** (`.ac-summary`), **Resumo de erros** (`data-ac="error-summary"`) e **Lista de tarefas** (`.ac-tasks`).
  Arquivos: `src/orthos.css`, `src/orthos.js`, `site/demos-novos.js`, `site/guia.js`, `dist/` regenerado (`python build.py`; `--check` diz "dist/ em dia").
  Commitado e publicado pela sessão de auditoria em `6aa5e46`. Depois disso, `docs/componentes.md` (Dados 16, Feedback 17) e `docs/pendencias.md` foram atualizados; essas duas edições de documentação **ainda não estão commitadas**.

## Validação

| Projeto | Resultado |
| --- | --- |
| THOTH | `tsc --noEmit` limpo; `build` ok; `inspect-element` de `scratch-reveal` 0 erros; `check:exports` dos 7 itens afetados sem falhas (6 HTML e 7 React aprovados). `check:pages` e `check:seo` **não concluíram** (estouraram o tempo) |
| GLYPHOS | `tsc` limpo; `npm test` 130/130 |
| Orthos UI | Suíte em `tests/componentes.html`: 8 falhas, todas de foco e animação (busca com lista, coverflow, inclinação 3D, editor com IA, toast com foco, tabela, seletor de datas, lightbox). A página avisou "Janela coberta ou em segundo plano (0 quadros/s)": mesmo padrão do achado **A-02** (falsos positivos). Nenhuma falha é de `summary-list`, `error-summary` ou `task-list`, mas **a suíte precisa rodar de novo com a janela à frente** antes de dar o item por fechado |

## Para a auditoria conferir
1. Rodar de novo a suíte do Orthos com a janela em primeiro plano e confirmar as 8 falhas como falso positivo (ou abrir achado).
2. Rodar `check:pages` e `check:seo` no THOTH com as rotas `/sites`.
3. Conferir `scratch-reveal` com mouse e toque reais (a raspagem foi testada só com eventos simulados).
4. Conferir os componentes Vue e Svelte do GLYPHOS compilando de verdade (hoje só há teste de texto).
5. Lembrar que as três árvores têm alterações não commitadas, misturadas com as da auditoria.

## Varredura de `/sites` (resolvida)
`check:pages --only=/sites` dava "0 páginas" porque o **Git Bash converte `--only=/sites` em `C:/Program Files/Git/sites`**; o script estava certo. Use PowerShell, ou `MSYS_NO_PATHCONV=1` no Git Bash. Contra `https://thoth-lab.vercel.app`: `/sites` e os 8 modelos, 9 páginas por 2 larguras, **18 verificações, 0 com problema** (sem erro de console, sem estouro de largura). O `check:pages` completo no servidor de desenvolvimento segue sujeito a estouro de memória, como a auditoria relatou.
