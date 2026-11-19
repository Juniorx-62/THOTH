# Arquitetura do THOTH na prática

Complementa `docs/ARCHITECTURE.md` com o caminho real que uma peça percorre no código. Quando os dois divergirem, confira o arquivo citado aqui.

## Stack

React 19, TypeScript estrito, TanStack Start (SSR e rotas por arquivo), Vite 8, Tailwind CSS 4, Motion (`motion/react`), Hugeicons (`@hugeicons/react` + `@hugeicons/core-free-icons`), CodeMirror e sucrase (só no editor), Nitro (deploy). Não há biblioteca de componentes, de gráficos nem de estado: tudo isso está no próprio projeto. Versões em `package.json`; as que a exportação declara estão em `KNOWN_VERSIONS` (`src/lib/code/dependencies.ts`).

## Duas fontes de dados

1. **Catálogo** (`src/catalog`): conteúdo que é código, organizado em registros tipados (`src/catalog/types.ts`). As páginas leem só por `src/catalog/index.ts`.
2. **Dados do usuário** (`src/data`): favoritos, histórico, referências, trechos salvos, token sets e preferências, no navegador (IndexedDB → localStorage → memória). A interface usa as funções de repositório das stores (`toggleFavorite`, `recordView`…), nunca o driver.

`src/catalog/index.ts` ordena componentes e animações pela ordem das categorias em `src/catalog/categories.ts` (estável dentro da categoria). A posição no arquivo de registro só decide a ordem dentro da categoria. Telas são agrupadas pela ordem em que cada categoria aparece.

## O caminho de uma peça

```
definição (defineComponent / defineAnimation / defineLayout)
  → registro (registry*.ts)
  → src/catalog/index.ts (getComponent, catalog.components, neighbours…)
  → rota (loader com notFound() para id inexistente; head() com SEO)
  → página: prévia + controles + painel de código e exportação
       código mostrado: src/catalog/sources.ts carrega o texto real sob demanda
       exportação:      src/features/export/ (loadExport) monta React, HTML e Markdown
       validação:       report.json (gerado por scripts/check-exports.mjs)
  → busca global, contagens, início, favoritos, histórico, sitemap e llms.txt: automáticos
```

Nada além do registro precisa ser tocado para a peça aparecer na busca, nas listas, no SEO e nas páginas vizinhas (anterior e próximo).

## Tipos de peça

| Tipo | Contrato (`src/catalog/types.ts`) | Prévia | Código mostrado | Exportação |
| --- | --- | --- | --- | --- |
| Componente | `ComponentDefinition<P>` | `Preview` dentro de `PreviewCanvas`; cartão da lista com `FitStage` (inerte, em escala) | arquivos de `files` (o primeiro é a entrada; `techName` vem dele) | React: arquivos reais seguindo os imports; HTML: equivalente do Kit, se houver |
| Item do Kit HTML | `KitItem` + `KitDetail` (`src/catalog/kit/index.ts`) | `KitFrame`: `<iframe srcdoc>` com a biblioteca inteira | recortes de HTML, CSS e JS do Markdown do Orthos UI | HTML nativo; React como invólucro (`Orthos.init`) |
| Animação | `AnimationDefinition` com uma fonte de `animations/source.tsx` (`fromSpec`, `fromCss`, `fromFile`) | `Demo` gerada pela fonte, com `playing`, `iteration`, `loop`, `params` | `code(params)` gerado pela mesma fonte, refeito a cada ajuste | React se `code` for módulo, elemento `<motion.x/>` ou CSS; HTML só para CSS |
| Modelo de tela | `LayoutDefinition` | `LayoutFrame`: largura real (1280, 768 ou 375 px) reduzida para caber | arquivos de `files` | React com todos os componentes importados; HTML só pelo equivalente do Kit |

## Prévias

- **`PreviewCanvas`** (`src/components/preview/PreviewCanvas.tsx`): tema por subárvore (`data-theme`), larguras total, 768 e 375 px, fundos grade, liso e xadrez, contorno tracejado, alças de tamanho e `allowMotion` (põe `data-allow-motion`, a exceção ao movimento reduzido usada pelas animações).
- **Cartões das listas**: o componente é renderizado de verdade com `defaultProps`, inerte e reduzido (`FitStage`). Se a prévia padrão ficar vazia, gigante ou só fizer sentido depois de uma interação, o cartão fica ruim.
- **`layout` da definição**: `center` (padrão), `top` ou `fill`. Com `fill`, a página do componente empilha prévia, variações e código em largura total (tabelas, gráficos, faixas).
- **Área de testes** (`/playground/:id`): mesmo componente com o painel de propriedades e o inspetor (`src/features/inspector/`). A URL guarda `?props=` (só valores primitivos que existem em `defaultProps`, conferidos por `sanitizeProps`) e `?w=&h=`.
- **Verificação de acessibilidade da prévia** (`src/features/library/a11y-check.ts` + `A11yReport.tsx`): roda a cada mudança no DOM da prévia de componentes e mostra "Acessibilidade: nenhum problema nas verificações automáticas." ou "N pontos para revisar.".
- **`KitFrame`** (`src/features/kit/KitFrame.tsx`): iframe `srcdoc` da mesma origem (sem `sandbox`), com `orthos.css`, `orthos.js`, a moldura da demo e o script da demo. A altura acompanha o conteúdo e o tema muda sem recarregar; `reloadKey` remonta tudo. URLs da biblioteca e das fotos são absolutas (`/kit/…`) porque o Chrome resolve URLs de `srcdoc` pela página pai. No cartão da lista, as peças animadas mostram uma cópia ao vivo da demo sobre a miniatura; só as de `GESTURES` (`src/features/kit/KitParts.tsx`) recebem o mouse, com a mesma regra das animações.
- **`LayoutFrame`** (`src/features/layouts/LayoutFrame.tsx`): renderiza a tela na largura real e aplica escala, para as container queries verem larguras verdadeiras.
- **Animações**: a página liga Reproduzir, Pausar, Reiniciar e Repetir aos props da `Demo`. Na lista, o cartão toca quando entra na tela e repete com o mouse em cima; com movimento reduzido nada toca sozinho. O cartão é um link: só demos com gesto (o `trigger` interativo, ou `gestures` numa `timeline` que também reage ao ponteiro) recebem o mouse; as outras ficam inertes sob o link (regra em `docs/ADDING_CONTENT.md`, "Nova animação").

## Editor de código e sandbox

`/code` (rota `code.tsx` + `code.lazy.tsx`) abre exemplos, componentes (`?component=`) e itens do Kit (`?kit=`). O código roda num `<iframe sandbox="allow-scripts allow-modals">` sem `allow-same-origin`, e a saída volta por `postMessage`. Em React, o sucrase transpila no app e um `require` mínimo resolve **arquivos locais pelo nome-base** e pacotes no esm.sh.

Consequência prática: ao abrir um componente, o editor recebe só o `App.tsx` do mapa `sandboxApps` e os arquivos listados em `files` da definição. Um import relativo para um arquivo que não está em `files` quebra o editor com "Não foi possível encontrar …", mesmo que a exportação funcione (ela segue os imports sozinha).

## SSR e carregamento sob demanda

Toda rota é renderizada no servidor e hidratada no navegador. Para uma peça não quebrar a hidratação:

- Nada de `window`, `document`, `localStorage`, `matchMedia`, `navigator` no topo do módulo ou durante a renderização. Leia o navegador em `useEffect`.
- `useLayoutEffect` só pelo padrão isomórfico já usado no catálogo: `const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect`.
- Portais só depois de montar: `portalTarget()` (`components/_shared/floating.ts`) devolve `null` no servidor; renderize o portal só quando houver alvo.
- A primeira renderização no navegador precisa ser igual à do servidor: nada de `Math.random()`, `Date.now()` ou `new Date()` sem data fixa na saída da renderização. Telas e demos com calendário fixam o "hoje" (veja `layouts/screens/Booking.tsx`).
- Stores e preferências usam `useSyncExternalStore` com valor de servidor; o tema chega antes da pintura por um script no `<head>` (`themeBootScript`).

O que fica fora do bundle principal, e precisa continuar fora:

| Carregado sob demanda | Como |
| --- | --- |
| Texto do código-fonte das peças | `import.meta.glob(..., { query: '?raw' })` em `src/catalog/sources.ts` |
| Detalhe de cada item do Kit HTML | `import.meta.glob('./data/*.json')` em `src/catalog/kit/index.ts` |
| Camada de exportação (montadores, tema, exemplos) | `loadExport` importado sob demanda pelas páginas |
| Código dos efeitos interativos das animações | `lazySource(() => import('../interactive/X.tsx?raw'))` (`src/catalog/animations/definitions/code-defaults.ts`) |
| Editor (CodeMirror) e transpilador (sucrase) | `code.lazy.tsx` e `import('sucrase')` |

Nunca importe `?raw` estaticamente numa definição: o texto entraria no bundle principal.

## Busca, SEO e páginas derivadas

`src/features/search/search-index.ts`, `src/features/seo/page-heads.ts`, `sitemap.ts` e `llms.ts` leem os registros. A `description` da definição vira a meta description (cortada em 160 caracteres por `clip`), então a primeira frase precisa se sustentar sozinha. Rota nova (não peça nova) precisa de `head()` com uma função de `page-heads.ts`; veja `docs/SEO.md`, seção "Como manter".
