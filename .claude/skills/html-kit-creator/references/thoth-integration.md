# O Kit HTML dentro do THOTH

Como uma peça do Orthos UI vira uma página do THOTH, e onde cada parte mora.

## O que o importador gera (`scripts/import-orthos.mjs`)

| Saída | Conteúdo |
| --- | --- |
| `public/kit/orthos.css`, `public/kit/orthos.js` | cópia fiel da biblioteca. O foco dos diálogos no toque (`quietFocus`: o diálogo abre sem chamar o teclado virtual) é do próprio Orthos UI e vai junto no JS recortado de cada peça; o importador para com erro se o `orthos.js` de origem não o tiver |
| `public/kit/assets/…`, `public/kit/brand/…` | fotos e logos citados pelas demos (miniaturas `-p.jpg` de 960 × 640 do THOTH não são substituídas) |
| `src/catalog/kit/items.json` | lista leve (no bundle): `id`, `group`, `name`, `aka`, `description`, `wide`, `addedAt` (de `novo`), `order`, `hasScript`, `usesPhotos`, `keywords` (da API) |
| `src/catalog/kit/data/<id>.json` | detalhe carregado sob demanda: o Markdown gerado pelo site de lá, `code.html`, `code.script`, `api`, `a11y`, `guide`, `ref` |

O vídeo da demo do player é o mesmo do Orthos UI, mas o THOTH guarda a própria cópia em `public/kit/assets/video/`, com créditos próprios; o importador não cria nem apaga esses arquivos. No HTML da demo, ele tira o `data-youtube` e reserva o quadro 16:9 (`class="ac-video"` e `aspect-ratio:16/9`).

`loadKitDetail` (`src/catalog/kit/index.ts`) separa do Markdown as seções "Estrutura (HTML)", "Estilos (CSS)", "Comportamento (JS)", "Script da demonstração" e "Moldura da demonstração". Uma peça só CSS é reconhecida pela frase "é só CSS" na seção de comportamento: o JS vira opcional.

## Prévia isolada (`src/features/kit/KitFrame.tsx`)

- `<iframe srcdoc>` com `orthos.css`, `orthos.js`, a moldura da demo, o HTML e o script da demo. Os estilos e ouvintes globais do Kit ficam dentro do iframe e nunca tocam o THOTH.
- O iframe é da mesma origem (sem `sandbox`): o THOTH mede a altura do conteúdo (`ResizeObserver`, até 2000 px) e troca `data-theme` no `<html>` do iframe sem recarregar.
- URLs da biblioteca e das fotos são absolutas a partir da raiz (`/kit/…`): o leitor antecipado do Chrome resolve URLs de `srcdoc` pela página pai e ignora o `<base>`. Por isso a demo usa caminhos relativos `assets/…` e `absolutizeAssets` os converte.
- "Reiniciar" incrementa `reloadKey` e remonta o iframe: é a única desmontagem completa, porque a biblioteca não tem `destroy`.
- O fundo da demo é a grade de construção do THOTH (`thothCanvasCss`), nos dois temas.

## Miniaturas (`scripts/kit-thumbs.mjs`)

- `public/kit/thumbs/<id>-dark.webp` e `-light.webp`, 960 px de largura, recorte da área pintada da demo em 16:9, e o enquadramento gravado em `src/catalog/kit/thumb-frames.json` (o cartão animado usa o mesmo recorte).
- Gere só os ids que mudaram: `node scripts/kit-thumbs.mjs <id> [<id>…]` (todas levam uns 5 minutos).
- Peças do grupo Movimento e as do conjunto `ANIMATED` (`src/features/kit/KitParts.tsx`: hoje `orbit`, `logo-loader`, `wait-long`, `sync`, `magnetic`, `morph-icons`) trocam a foto pela demo ao vivo enquanto o cartão está na tela.
- Das animadas, as que reagem ao ponteiro estão em `GESTURES` (mesmo arquivo: hoje `magnetic`, `morph-icons`, `text-shimmer`, `marquee`, `tilt`, `flip-card`, `marquee3d`, `sphere`, `ring3d`, `halftone`). Com o mouse em cima, o cartão entrega o ponteiro à demo ao vivo em vez de reiniciá-la e mostra a dica do primeiro gesto. Peça nova que segue o cursor, pausa com o mouse, reage ao clique ou ao arraste entra nessa lista; rolagem não entra, porque a roda do mouse não chega a uma caixa rolável dentro do iframe do cartão. Com movimento reduzido, o cartão mostra só a foto.

## Exportação

| Formato | Montador | Entrega |
| --- | --- | --- |
| HTML (nativo) | `kitHtml` em `src/features/export/build.ts` | HTML, script da demo, página pronta com `orthos.css`/`orthos.js`, CSS isolado, JS isolado, arquivo único, `index.html` do `.zip`; portátil (adaptável com fotos) |
| React (invólucro) | `kitReact` | `Kit<Nome>.tsx` que injeta o HTML e chama `Orthos.init(raiz)`, o CSS e o JS recortados; sem Tailwind; o React não mexe no conteúdo e não desfaz ouvintes ao desmontar |

- Para componentes React do THOTH, a mesma peça aparece como **equivalente, não idêntico** quando há par em `componentToKit`/`layoutToKit`. `reactForKit` e `layoutsForKit` fazem o caminho inverso (o invólucro React aponta para o componente nativo).
- A validação HTML (`check-exports.mjs`) exige: renderiza, console limpo, cliques sem erro, acessibilidade básica, 375 px sem rolagem lateral, **sem React e sem recursos externos** (checagem `isolation`).
- Perfil do Markdown para IA: `KIT_ID_PROFILE[id]` ou, sem ele, `KIT_GROUP_PROFILE[grupo]` (`src/features/export/markdown.ts`).

## Editor de código

`/code?kit=<id>` monta um projeto HTML com `index.html` (HTML + símbolos), `componente.css` (CSS recortado + base da página) e `componente.js` (`class="ac"` no `<body>`, JS recortado e script da demo), com as fotos em URLs absolutas do THOTH. Roda offline, no sandbox sem `allow-same-origin`.

## Mudanças amplas na biblioteca

Uma mudança em token, base `.ac`, posicionamento de flutuantes ou utilitário compartilhado de `orthos.js` afeta todas as peças do Kit. Depois do `kit:import`:

1. `node scripts/check-exports.mjs --kinds=kit --no-write` (alguns minutos; o GitHub grava o `report.json` depois do push).
2. Refaça as miniaturas das peças com diferença visual.
3. Confira os componentes React ligados por `counterparts.ts` (o HTML deles é o do Kit).
