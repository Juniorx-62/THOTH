# 0012. Identidade visual: Grafite & Índigo

Data: 2026-11-25. Status: substituída pela 0013.

## Contexto
O sistema tinha neutros quentes quase pretos com camadas indistinguíveis (fundo → superfície 1,06:1), azul primário e ocre. Três propostas foram comparadas com a mesma estrutura em `docs/identity/comparacao-identidades.html` (contraste WCAG calculado).

## Decisão
Proposta **A, Grafite & Índigo**: neutros frios de grafite, índigo `#5B7CFA` (escuro) e `#3550D6` (claro), acento ocre `#E3B25C`. No escuro o texto do botão primário é escuro (`#0A0E24`, 5,18:1); camadas bg→superfície→elevada com degraus maiores. Mudança só em `brand/tokens/source.ts` + `npm run brand`; Geist mantida.

## Alternativas
- **B Obsidiana & Âmbar:** o âmbar do primário colide com `warning`.
- **C Verdigris & Coral:** o menta do primário colide com `success`; coral próximo de `error`.

## Impacto
Cores semânticas intactas. Camadas ainda sutis no escuro (≈1,09:1); a elevação depende também de borda e sombra. Telas não migradas ficam como estão: peças do catálogo que fixam cores próprias (animações, seletor de cor) não foram tocadas.
