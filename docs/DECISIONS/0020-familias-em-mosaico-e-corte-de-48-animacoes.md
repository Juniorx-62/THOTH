# 0020. Cartão de família em mosaico; 46 animações e 2 famílias saem

Data: 2026-11-27. Status: aceita. Ajusta a ADR 0018.

## Contexto
A ADR 0018 devolveu cada efeito ao catálogo e manteve as famílias como cartões extras, já prevendo "sobreposição visual entre a família e seus membros na galeria". Na prática, o cartão da família mostrava ao vivo o primeiro membro, que também tem cartão próprio: "Menus e navegação animados" repetia o "Dock com ampliação" e "Cliques e microinterações" repetia a "Explosão de curtida". Na galeria, os dois apareciam como o mesmo componente duplicado.

No mesmo dia, ficou decidida a saída de uma lista de 46 animações e de 2 famílias inteiras ("Fundos animados" e "Efeitos de cursor").

## Decisão
- O cartão de uma família, na galeria, mostra um **mosaico parado** com as miniaturas dos 4 primeiros efeitos e o selo "Família · N efeitos". O palco ao vivo continua na página da família, onde se escolhe o efeito. Nenhum cartão da galeria repete outro.
- Saem as famílias **Fundos animados** (`backdrop-picker`) e **Efeitos de cursor** (`cursor-effects`).
- Saem 46 animações: os 22 fundos em WebGL (`reactbits-bg.tsx`), Fundo aurora, Grade retrô em perspectiva, Constelação de partículas, Esferas de vidro, os cursores (fantasma, de bolhas, fluido, fitas, enxame, rastro de pixels, mira, bolhas que se fundem, trilha de fotos), Linhas magnéticas, Antigravidade, Ícones de vidro, Parede em movimento, Menu de bolhas, Cartão que se desfaz, Lente de vidro líquido, Adesivo que descola, Granulado de filme, Borda elétrica e Título com foto nas letras. A lista completa está no inventário.
- "Mira com alvo" (`target-cursor`) e "Grade cintilante" (`flickering-grid`) não estavam na lista: continuam como peças avulsas, fora de família.
- Total: **117** animações (108 individuais e 9 famílias).

## Alternativas
- Tirar os membros da galeria e deixá-los só dentro da família: era o estado que a ADR 0018 desfez, porque escondia o catálogo.
- Prévia ao vivo de um membro "do meio" da família: continuaria repetindo um cartão, só que outro.

## Impacto
- Arquivo em `archive/recuperados/remocao-2026-11-27/`, registrado em `docs/recovery/INVENTARIO-REMOVIDOS.md`. As cenas que só esses efeitos usavam (`scenes.tsx`, `scene-parts.tsx` e 4 cenas de `pages.tsx`) também foram arquivadas.
- As 96 miniaturas desses ids saíram de `public/animations/thumbs/`. A vitrine da página inicial usa agora a miniatura do Cartão holográfico.
- O Estúdio de shaders não dependia desses fundos: tem os próprios shaders em `src/features/studio`.

Atualização (28/11): as 9 famílias que sobraram, e o mosaico que as mostrava na galeria, saíram pela ADR 0023. A decisão de 27/11 sobre as 46 animações e as duas famílias cortadas segue valendo. Total atual: 112.
