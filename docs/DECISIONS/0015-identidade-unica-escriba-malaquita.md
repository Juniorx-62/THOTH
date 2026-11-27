# 0015. Identidade única do site: Escriba Malaquita

Data: 2026-11-25. Status: substituída pela 0016. Substitui as 0013 e 0014.

## Contexto
O site precisa de **uma** identidade geral, decidida e aplicada, e não de seletores, variantes e um painel de escolha, que foi o que a primeira implementação ofereceu. As referências de paleta (cores vivas em trios de alto contraste) e as críticas ao estado anterior (azul demais, tom único, textura genérica, logo que fosse só uma letra) apontavam nessa direção.

## Decisão
Uma identidade, nos tokens do site (`brand/tokens/source.ts`), sem seletor de paleta:
- **Cor:** lima `#C9FA64` para ação (texto verde-floresta `#112C0F` sobre ela), menta `#2DD4B0` (escuro) e `#0B7A66` (claro) para seleção, localização e o losango do símbolo. Neutros com matiz verde: tinta `#0B120A` e osso `#F0F5E3` no escuro; papel `#F4F6EA` e floresta `#112C0F` no claro. Apoio para dados: âmbar, rosa e musgo. Cores de estado (sucesso, aviso, erro, informação) separadas. A família é a malaquita, pigmento verde dos escribas.
- **Tipografia:** títulos de página e de seção em Instrument Serif; corpo em Geist; rótulos técnicos em Geist Mono.
- **Estrutura no lugar de textura:** marcas de corte no exemplo em destaque do início, cantos de 1 a 8 px e bordas finas. (A régua graduada sob os títulos foi testada e retirada em 25/11 por não agradar.) Movimento só em texto (palavra por palavra, termo que alterna, brilho que acompanha o cursor), respeitando movimento reduzido.
- **Símbolo:** crescente + losango ("Lua e amostra"); o losango em lima no escuro e em verde-menta no claro.
- Contraste AA conferido nos dois temas por `npm run check:contrast` (parte do `verify`).

## Alternativas
As variantes A a L, B01 a B10 e o painel de escolha: removidos do site. Não são mantidos no repositório (o histórico do Git guarda a exploração).

## Riscos conhecidos
- Verde da marca perto do verde de "sucesso": o estado de sucesso sempre vem com texto e ícone, não só cor.
- Não validada por pessoas; celular e telas além de início, Componentes, Guias e Configurações não conferidos.
- Peças do catálogo com cor fixa própria (animações, seletor de cor, globo) não foram migradas.
