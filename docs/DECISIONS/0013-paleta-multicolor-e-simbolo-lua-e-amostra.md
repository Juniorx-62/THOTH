# 0013. Paleta multicolor e símbolo "Lua e amostra"

Data: 2026-11-25. Status: substituída pela 0015. Substitui a 0012.

## Contexto
A identidade da 0012 girava em torno de um só matiz (azul-índigo) e o símbolo (um "T" estilizado) era só uma letra. O pedido: cores que se casem, com contraste, e uma identidade própria.

## Decisão
- **Padrão do app:** neutros quentes com matiz (grafite-ameixa e marfim), **violeta** para ação e foco, **ouro** para seleção, localização e favoritos, séries de apoio em sálvia e rosa para dados, e as cores de estado separadas (sucesso verde, aviso laranja, erro vermelho, info azul-claro). Dois matizes de marca com papéis distintos; o resto é neutro.
- **Símbolo:** um crescente grande (a lua de Thoth, medida do tempo; a curva ecoa o bico do íbis sem desenhar a ave) segurando um losango (a amostra do laboratório, o pixel de uma interface). Dois arcos e quatro retas; o losango leva a cor de acento.
- **Em teste:** as identidades A (violeta + ouro), B (verde ácido + verde-azulado) e C (ciano + âmbar) continuam em `/identidades` e `?identidade=`, cada uma com acento próprio. Contraste AA conferido por `npm run check:identities`.

## Alternativas
- Manter o azul único: descartado pelo pedido.
- Símbolo "lua + ponto": lembrava o ícone de modo escuro; o losango dá identidade.
- Identidade no índigo da 0012: ficou como histórico.

## Impacto
Mudou só `brand/tokens/source.ts`, `brand/geometry.ts` e o que deles se gera (logos, ícones, PNGs, favicon, OG). O indicador de seleção do menu passou a usar o ouro. Telas e peças com cores fixas próprias (animações, seletor de cor) não foram migradas.
