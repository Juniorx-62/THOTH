# 0018. Animações individuais de volta; famílias como cartões extras

Data: 2026-11-25. Status: aceita. Corrige o efeito das consolidações de 24/11 (ADR 0010 e commits `c983988`, `28821a0`, `f01ea1c`).

## Contexto
Até 23/11 a galeria de Animações tinha **154** peças, cada uma com cartão, prévia, parâmetros e código. As consolidações de 24/11 colocaram os membros dentro de famílias e **tiraram os membros do catálogo** (154, depois 133, 71 e, por fim, 11 entradas). As animações continuavam existindo, mas só dentro de 11 cartões. A perda foi notada: eram mais de 150 e restaram 11.

## Decisão
- Cada efeito volta a ser uma peça própria no catálogo (cartão, página, parâmetros, código, miniatura, URL).
- As 11 famílias continuam, como **cartões extras** no início da galeria, agrupando os efeitos. Um efeito pertence a uma só família.
- Os **8 fundos** removidos em 24/11 (Silk, Dither, Pixel Snow, Orb, Shape Blur, Grid Distortion, Retro Grid, Flickering Grid) foram restaurados do Git e voltaram à família de fundos; as miniaturas foram regeneradas.
- Total hoje: **165** (154 individuais + 11 famílias). `npm run catalog:index` e o menu mostram a mesma contagem.

## Alternativas
- Manter só as famílias e listar os membros dentro delas: era o estado anterior e escondia o catálogo.
- Remover as famílias: perderia o agrupamento e o palco com seletor de efeito, que são úteis.

## Impacto
`applyFamilies` (em `src/catalog/animations/families/family.tsx`) não remove mais os membros. Páginas e rotas dos 154 efeitos voltam a existir (mais URLs no sitemap). Pode haver sobreposição visual entre a família e seus membros na galeria (o mesmo efeito aparece no cartão da família e no próprio cartão).


Atualização (27/11): a sobreposição prevista acima foi resolvida pela ADR 0020 (o cartão da família virou um mosaico parado), e 46 animações e 2 famílias saíram do catálogo. O total passou a 117.

Atualização (28/11): as famílias saíram de vez pela ADR 0023. Cada efeito é uma peça própria e nenhum cartão apresenta vários efeitos. O total passou a 112. A parte desta ADR sobre os cartões extras de família não vale mais; o restante (efeitos individuais de volta, fundos restaurados) segue.
