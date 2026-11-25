# 0014. Identidade "Escriba" como padrão e fim das texturas decorativas

Data: 2026-11-25. Status: substituída pela 0015. Complementa a 0013.

## Contexto
As variações anteriores trocavam só a paleta (quase sempre violeta e ouro) e usavam textura genérica de fundo (grão, brilho, pontos). O pedido: uma variação que preste e sem textura de enfeite.

## Decisão
- **Sem texturas decorativas.** Grão, brilho de fundo e pontos foram removidos (`src/styles/effects.css`). O movimento de texto (palavra por palavra, termo que alterna, brilho que segue o cursor) fica.
- **G · Escriba é o padrão** (`?identidade=atual` volta ao visual anterior; `?identidade=a` a `f` mostram as outras):
  - Pergaminho e tinta; botão primário em tinta (claro) ou pergaminho (escuro); **cinábrio** só em seleção, foco e marcas. Neutros quentes, apoio em ocre, malaquita e lápis-lazúli para dados.
  - Títulos em **Instrument Serif** (única fonte nova, ~30 KB por estilo), corpo na Geist, rótulos na Geist Mono.
  - **Estrutura no lugar de textura:** régua graduada sob o cabeçalho de cada página (marcas a cada 8 px, maiores a cada 56, eco da grade de 28 dígitos do símbolo) e marcas de corte nos cantos do exemplo em destaque. Cantos de 1 a 6 px, bordas finas.
- Contraste AA conferido nas 14 combinações (`npm run check:identities`).

## Alternativas
- Manter A a F como padrão: só mudam cor, sem estrutura própria.
- Textura de papel ou grão mais sutil: descartada; o pedido foi tirar.

## Impacto
Nova dependência `@fontsource/instrument-serif`. Título do `<h1>` e `<h2>` muda de fonte só sob G. O símbolo usa o acento da identidade ativa (losango em cinábrio sob G). Não verificado por pessoas, em celular nem nas telas além de início, Componentes e Guias.
