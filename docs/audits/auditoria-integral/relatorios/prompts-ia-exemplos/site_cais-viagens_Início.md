# Replicar o site: Cais · agência de viagens

> Prompt gerado pelo THOTH. Tecnologia: React 19 + TypeScript + Tailwind CSS 4. Página tratada neste prompt: **Início** (o site tem uma única página, com rolagem).

## Objetivo

Site editorial de uma agência de viagens: fotos grandes, destinos com preço, método de trabalho, depoimentos e perguntas. Segmento: Viagens.

## Páginas

- Início ← página deste prompt

## Direção visual e de texto

Editorial e quente: papel claro, tinta quase preta e um único acento terracota. Fotos grandes, títulos em duas camadas e texto específico do assunto.

Cores citadas na especificação: `#f3eee4`, `#1b1a17`, `#7a7468`, `#c2512b`.

## Estrutura, textos e comportamento

Construa, em React 19 + TypeScript + Tailwind CSS 4, o site de uma agência de viagens autoral chamada "Cais", numa única página com rolagem.

Direção de arte: editorial e quente. Fundo papel (#f3eee4), tinta quase preta (#1b1a17), cinza quente para texto secundário (#7a7468) e um único acento terracota (#c2512b). Cantos bem arredondados, fotos grandes, títulos em duas camadas (frase firme em tinta, continuação em cinza). Sem gradientes.

Estrutura: barra flutuante em forma de pílula no topo; abertura com foto larga e título "Viagens que começam antes de você sair de casa."; "Destinos" (5 cards com foto, estado, dias, preço "a partir de" e uma frase de contexto); seção escura "Como planejamos" em 3 passos numerados; tabela de preços acessível (caption, th scope); 3 depoimentos com foto e destino; perguntas em <details>; rodapé escuro com e-mail e WhatsApp.

Movimento: revelar cada bloco com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion. Fotos com zoom leve no hover.

Texto em português do Brasil, específico (preços, regras de cancelamento, tamanho de grupo), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries.

## Imagens usadas

Fotos reais do projeto (pasta `public/fotos`), em WebP. Use fotos do mesmo assunto e proporção, com `object-fit: cover`; o `alt` descreve a cena:

- `/fotos/viagens/lencois-maranhenses.webp`
- Fotos escolhidas por nome em listas de dados, nas pastas `/fotos/viagens/`, `/fotos/pessoas/`: `fernando-de-noronha.webp`, `chapada-dos-veadeiros.webp`, `bonito.webp`, `gramado.webp`, `ana.webp`, `rafael.webp`, `mariana.webp`, `lencois-maranhenses.webp`. Cada item da lista usa a foto com o seu nome.

## Requisitos técnicos

- Layout responsivo (375, 768 e 1280 px) com container queries; nada rola de lado.
- Temas por tokens de cor (variáveis CSS); sem cor fixa na interface além das do próprio conteúdo do site.
- Acessibilidade: landmarks (header, main, footer), um único h1, títulos em ordem, foco visível, teclado completo, contraste AA e `prefers-reduced-motion` respeitado.
- Imagens com `alt` descritivo (ou `alt=""` quando decorativas), `width`/`height` e `loading="lazy"` abaixo da dobra.
- Componentes pequenos e reutilizáveis, um arquivo por seção; sem dependências além de React e Tailwind CSS 4.
- Textos em português do Brasil, específicos do assunto, com dados de exemplo plausíveis. Nada de "Lorem ipsum".

## Dependências

- `react` e `react-dom` 19; Tailwind CSS 4. Ícones: SVG inline. Nenhuma outra biblioteca.

## Antes de terminar, confira

- [ ] Preço e o que está incluso à vista
- [ ] Foto de cada destino com texto alternativo
- [ ] Alternativa para dia de chuva em cada roteiro
- [ ] Um único h1 por página e hierarquia de títulos sem saltos
- [ ] Contraste AA nos dois temas e foco visível no teclado
- [ ] Imagens com largura e altura definidas e texto alternativo
- [ ] Título, descrição e imagem de compartilhamento por página
