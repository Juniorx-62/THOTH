# 0023. Sem famílias: cada efeito é uma peça própria

Data: 2026-11-28. Status: aceita. Substitui a parte das famílias das ADRs 0018 e 0020.

## Contexto
A ADR 0018 devolveu cada efeito ao catálogo e manteve 11 famílias como cartões extras; a ADR 0020 trocou a prévia delas por um mosaico parado e cortou duas. Sobraram 9 famílias (Efeitos ao passar o mouse, Efeitos de clique, Menus animados, Efeitos de texto, Efeitos 3D, Efeitos de rolagem, Entrada e saída, Carregamento e transição, Bordas e brilhos), cada uma com cartão em mosaico, selo "Família · N efeitos" e uma página com palco e seletor de efeito.

O conceito de um cartão ou página apresentar vários efeitos foi abandonado.

## Decisão
- As 9 famílias saem do catálogo, junto com toda a máquina delas: o construtor (`families/family.tsx`), a lista (`families/index.ts`), a página (`FamilyPage`), o convite do palco (`StageInvite`), o mosaico e o selo da galeria, o campo `family` do tipo `AnimationDefinition` e o contexto de cenas (`SceneChrome`) que só o palco da família usava.
- Os 112 efeitos já existiam como peças próprias, com cartão, página, parâmetros e código. Nenhum precisou ser registrado de novo. O total passa de 121 para 112.
- O id de uma família que não existe mais (`/animations/hover-effects` e os outros oito) redireciona para a lista da categoria dela (`/animations?category=hover`), em `src/features/animations/retired-ids.ts`. Um teste confere que cada id leva a uma categoria que existe.
- Nenhum cartão nem página apresenta vários efeitos. Para ver os efeitos de um tipo, a galeria filtra por categoria.

## Alternativas
- Manter as famílias só na página inicial ou na busca: seria o mesmo conceito com outro nome.
- Deixar o id de família dar "não encontrada": quebraria links salvos, favoritos e o histórico de quem já abriu uma família.

## Impacto
- Arquivo em `archive/recuperados/remocao-2026-11-28/`, registrado em `docs/recovery/INVENTARIO-REMOVIDOS.md`. As 18 miniaturas das famílias saíram de `public/animations/thumbs/` (cópia no arquivo).
- Favoritos ou histórico que guardavam o id de uma família ficam sem item correspondente; os efeitos continuam favoritáveis um a um.
- A validação de exportação (`report.json`) perdeu as 9 entradas das famílias.
