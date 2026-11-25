# 0015. Identidade única do site: Escriba Malaquita

Data: 2026-11-25. Status: aceita. Substitui as 0013 e 0014.

## Contexto
O briefing pedia **uma** identidade geral para o site. Entreguei seletores, variantes e um painel de escolha, o que não era o pedido. As referências do usuário (paletas vivas em trios de alto contraste) e as críticas (azul demais, tom único, textura genérica, logo que não seja só uma letra) pedem uma identidade decidida e aplicada.

## Decisão
Uma identidade, nos tokens do site (`brand/tokens/source.ts`), sem seletor de paleta:
- **Cor:** lima `#C9FA64` para ação (texto verde-floresta `#112C0F` sobre ela), menta `#2DD4B0` (escuro) e `#0B7A66` (claro) para seleção, localização e o losango do símbolo. Neutros com matiz verde: tinta `#0B120A` e osso `#F0F5E3` no escuro; papel `#F4F6EA` e floresta `#112C0F` no claro. Apoio para dados: âmbar, rosa e musgo. Cores de estado (sucesso, aviso, erro, informação) separadas. A família é a malaquita, pigmento verde dos escribas.
- **Tipografia:** títulos de página e de seção em Instrument Serif; corpo em Geist; rótulos técnicos em Geist Mono.
- **Estrutura no lugar de textura:** régua graduada sob o título de cada página (marcas de 8 px, maiores a cada 56, eco da grade de 28 dígitos do símbolo), marcas de corte no exemplo em destaque do início, cantos de 1 a 8 px e bordas finas. Movimento só em texto (palavra por palavra, termo que alterna, brilho que acompanha o cursor), respeitando movimento reduzido.
- **Símbolo:** crescente + losango ("Lua e amostra"); o losango em lima no escuro e em verde-menta no claro.
- Contraste AA conferido nos dois temas por `npm run check:contrast` (parte do `verify`).

## Alternativas
As variantes A a L, B01 a B10 e o painel de escolha: removidos do site. Ficam documentados em `docs/identity/` e no UI Lab (`docs/identity/ui-lab/`), fora do app.

## Riscos conhecidos
- Verde da marca perto do verde de "sucesso": o estado de sucesso sempre vem com texto e ícone, não só cor.
- Não validada por pessoas; celular e telas além de início, Componentes, Guias e Configurações não conferidos.
- Peças do catálogo com cor fixa própria (animações, seletor de cor, globo) não foram migradas.
