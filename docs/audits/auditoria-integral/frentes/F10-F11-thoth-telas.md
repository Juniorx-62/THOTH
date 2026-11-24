# F10 e F11: telas do THOTH com Playwright (lotes L3.1 a L3.4)

Data: 23/11/2026. Driver único, Sonnet. Sem commit, push, stash, reset ou checkout.

## Escopo e método

- `@playwright/test` (pasta `Temp\auditoria-integral\pw`), `channel: 'chrome'`, headless, um navegador por grupo, fechado ao fim. Perfil temporário do Playwright (nunca o `User Data`).
- Script: `Temp\auditoria-integral\F10\audit.js` (e `sum.js`, `probe.js`, `trap.js`). Saída em `Temp\auditoria-integral\F10\<grupo>\results.json` e uma folha de contato por rota (`<rota>.jpg`: 7 larguras no escuro + 1280 e 390 no claro).
- Por rota: 1920/1440/1280/1024/768/390/360 (contexto novo por largura = URL direta); console (erro e aviso), `pageerror`, requisições falhas e HTTP >= 400, rolagem horizontal, elementos cortados fora da viewport, sobreposição de interativos, alvos < 24 px, nome acessível, imagens quebradas, h1/main/lang/title. Tab (25 toques) em 1280 e 390 com anel de foco; recarga em 1280; claro e escuro (1280 e 390); `prefers-reduced-motion` (animações infinitas em execução).
- Grupos: L31 (10 rotas), L32 (/components + 12 peças, /playground e 3 peças), L33 (/kit + 8, /animations + 10), L34 (/layouts + 12). Total 56 rotas x 7 larguras.
- Servidor: 3000. A rota `/code` devolveu 504 "Outdated Optimize Dep" na 3000; reteste num vite próprio na 9404 (cacheDir em Temp, config temporário removido, processo encerrado).

## Resultado por tela

| Tela | Status | Observação |
| --- | --- | --- |
| / | Aprovado após F10-01 | em 360 px, rolagem horizontal de 2 px e 3 cartões de "Como funciona" cortados (corrigido) |
| /settings, /favorites, /design-system, /guides e 3 guias | Aprovado | sem rolagem horizontal, console limpo, Tab coerente |
| /inspiration | Aprovado após F10-02 | etiquetas de filtro com 20 px de altura (corrigido) |
| /code | Parcial | 3000 em 504 (cache do vite, ambiente); na 9404 console limpo; F10-04 aberto |
| /components e 12 peças | Aprovado | sem estouro, console limpo |
| /playground e 3 peças | Aprovado | idem |
| /kit e 8 itens | Aprovado | `floresta-outono.mp4` aparece como ERR_ABORTED por abortar o carregamento do vídeo na navegação (não é falha) |
| /animations e 10 itens | Aprovado | reduced-motion: 0 animações infinitas em todas |
| /layouts e 12 telas | Aprovado com F11-01 | h1 e main repetidos dentro da prévia |

Console: o único aviso recorrente é o da Motion "Reduced Motion enabled" nas execuções com `reducedMotion: reduce` (efeito do teste, não defeito). Nenhum erro de console além do 504 da 3000.

## Achados

| Id | Projeto | Prio | Onde | Evidência | Situação |
| --- | --- | --- | --- | --- | --- |
| F10-01 | THOTH | P2 | `src/features/dashboard/HowItWorks.tsx:46` (rota `/`, 360 px) | `grid gap-4` sem `grid-cols-1`: a coluna implícita vira `auto` e o cartão (346 px) estoura os 328 px: rolagem horizontal +2 px e 3 `article` com `right` 362 | Corrigido (`grid grid-cols-1 ...`); reteste em 360: sem HSCROLL nem CLIP |
| F10-02 | THOTH | P3 | `src/features/inspiration/ReferenceCard.tsx:75` (`/inspiration`) | botões de etiqueta `h-5` (20 px) < 24 px (WCAG 2.5.8) em 26 a 27 alvos por tela | Corrigido (`h-6`) |
| F10-03 | THOTH | P3 | `/animations/*` sliders do painel; checkbox "Selecionar todas as linhas" das tabelas (16 px) | alvos visíveis de 6 e 16 px; o slider tem rótulo e área de toque nativa maior | Aceito, motivo: controles nativos com rótulo; revisar só se o dono pedir |
| F10-04 | THOTH | P3 | `/code`, `src/features/code-playground/CodeEditor.tsx:73` | `indentWithTab` prende o Tab no editor. Teste: Esc seguido de Tab sai (comportamento nativo do CodeMirror), mas a interface não informa. Sugestão: dica "Esc e depois Tab sai do editor" (UX Writing). `CodePlayground.tsx` está com edições alheias não commitadas, então não editei | Aberto |
| F10-05 | THOTH | P3 | `/code` na 3000 | 504 "Outdated Optimize Dep" em `@codemirror_*` seguido de falha de hidratação e rota em erro. Só no vite de desenvolvimento com cache de dependências desatualizado; a tela de erro apareceu (botão Recarregar) | Aceito (ambiente); reiniciar o vite resolve |
| F11-01 | THOTH | P3 | `/layouts/*` (app-shell, dashboard-overview, month-calendar, error-pages com 2 `main`; todas com 2 `h1`; a lista com 28 `h1` e 7 `main`) | as prévias dos modelos de tela renderizam `h1` e `main` reais dentro da página do THOTH. Rebaixar mudaria o código exportado | Aberto (decisão do dono) |

Falsos positivos descartados (verificados no DOM): sobreposição "aba de arquivo x botão da barra" nos exemplos de código (as abas estão em contêiner de rolagem, `elementFromPoint` retorna o botão); `a` dos cartões de `/guides` e `/inspiration` e `input` radio de `/settings` sem anel por outline (o anel vem de `:focus-visible` no pseudo-elemento ou no irmão; `a:focus-visible` confirmado verdadeiro); cartão de inspiração x botão de favorito (padrão link esticado); links "Pular para o conteúdo" (sr-only).

## Código lido

Rotas `favorites`, `playground`, `guides/$guideId`, `components/index`, `kit/index`: títulos, descrições e estados vazios em português segundo `docs/TEXTOS.md`, sem travessão em texto de interface (as ocorrências de "—" são só comentários), `h2 sr-only` por aba nos favoritos, `role=status` com rótulo no carregamento. Nada a corrigir.

## Correções

| Arquivo | Causa | Regressão |
| --- | --- | --- |
| `src/features/dashboard/HowItWorks.tsx` | F10-01 | `src/features/dashboard/responsive-classes.test.ts` (novo, node:test) |
| `src/features/inspiration/ReferenceCard.tsx` | F10-02 | idem |

FEITO depois de `npm run typecheck` sem erros e `npm test` 56/56 (a edição foi feita antes do registro EM VOO; ver observação no resumo). Verificação visual no navegador de 360 px: sem rolagem horizontal.

## Não validado

- As folhas de contato (`F10\<grupo>\*.jpg`) foram geradas, mas a leitura de imagens foi bloqueada neste ambiente (hook), então a conferência visual de cortes e sobreposições partiu só das métricas do DOM.
- Contraste de cores nos dois temas, ordem de Tab além de 25 toques, 12 de 82 componentes, 8 de 85 do Kit, 10 de 154 animações e 12 de 56 modelos de tela (amostra pedida).
- Estados vazio e de erro de `/favorites`, `/inspiration` e `/design-system` além do carregamento padrão (cobertos pela F9).
