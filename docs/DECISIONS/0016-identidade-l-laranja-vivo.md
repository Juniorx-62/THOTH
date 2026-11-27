# 0016. Identidade do site: L · Laranja vivo

Data: 2026-11-25. Status: substituída pela 0017 (a escolha foi trocada). Substitui a 0015.

## Contexto
Foram comparadas 20 identidades aplicadas no próprio site e escolhida a **L · Laranja vivo** (laranja-vermelho, branco e preto), derivada de uma das suas referências de paleta.

## Decisão
Uma identidade, nos tokens do site (`brand/tokens/source.ts`):
- **Cor:** laranja vivo `#FF422A` para ação e foco, com texto preto por cima (6:1). Como texto sobre fundo, o laranja é clareado no escuro (`#FF6E58`) e escurecido no claro (`#C42B14`) para manter 4,5:1. Neutros quentes: preto `#0A0A0A` e branco no escuro; papel `#FFFAF7` e preto no claro. Seleção e localização em branco (escuro) ou preto (claro).
- **Estados afastados da marca:** aviso em âmbar (`#FFC21F` / `#8A5300`) e erro em vermelho-rosado (`#FF5C7C` / `#C0113F`), para não se confundirem com o laranja. Sucesso e informação mantidos.
- **Tipografia:** Geist em tudo; títulos de página e de seção em peso 800 com espaçamento apertado (-0.04em); Geist Mono nos rótulos. A serifa foi retirada (e o pacote Instrument Serif removido).
- **Forma:** cantos de 4 a 18 px, bordas finas visíveis (cor de borda forte com 3:1 nos campos).
- **Sem enfeite:** sem textura de fundo, régua, marcas de corte nem gradientes. Movimento só nas frases do início (entrada palavra por palavra, termo que alterna, brilho que acompanha o cursor), com a palavra de destaque da manchete em laranja.
- **Símbolo:** crescente com losango; o losango em laranja vivo. Logos, ícones, favicon e imagem de compartilhamento regenerados.
- Contraste AA conferido nos dois temas por `npm run check:contrast` (parte do `verify`).

## Alternativas
As outras 19 (Escriba Malaquita, A a K, N a P, ADR 0012 e 0013, propostas iniciais): não mantidas no repositório (o histórico do Git guarda a exploração).

## Riscos conhecidos
- Laranja da marca perto de erro e aviso: mitigado separando os matizes e mantendo texto e ícone nos estados.
- Bordas fortes mais presentes em campos e botões (por causa do 3:1): pode parecer pesado em telas densas.
- Peças do catálogo com cor fixa própria (animações, seletor de cor, globo) não foram migradas.
- Não validada por pessoas; celular e telas além de início, Componentes, Guias e Configurações não conferidos.
