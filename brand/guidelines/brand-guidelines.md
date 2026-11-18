# THOTH — Brand Guidelines

> Frontend Design Laboratory. Onde conhecimento, criatividade e engenharia se encontram.

Este documento define a identidade visual do THOTH: conceito, símbolo, logotipo, cores, tipografia e regras de uso. Todos os arquivos citados são gerados a partir de duas fontes de verdade:

| Fonte | Gera |
| --- | --- |
| `brand/geometry.ts` | todos os SVGs de `brand/logo`, `brand/icons`, `public/*.svg` e os componentes `<ThothSymbol/>` / `<ThothLogo/>` |
| `brand/tokens/source.ts` | `brand/tokens/*.css`, `brand/tokens/tokens.json` e o token set padrão do Design System Studio |

Regere tudo com `bun run brand`. Nunca edite os arquivos gerados à mão.

Documentos relacionados: [logo-usage.md](./logo-usage.md) · [visual-language.md](./visual-language.md)

---

## 1. Conceito

**Thoth** é a divindade egípcia da escrita, do conhecimento, da medida e da ordem — o escriba dos deuses, associado à lua e ao íbis. Para um laboratório de frontend, isso se traduz em três ideias:

| Thoth | THOTH, o produto |
| --- | --- |
| Escrita e escribas | Código: consultar, modificar, reutilizar |
| Medida e proporção | Design tokens, grids, escalas, contraste |
| Conhecimento organizado | Biblioteca, referências, documentação viva |

A inspiração egípcia aparece **na geometria, no método e nos materiais**, nunca em ornamentos literais. Não há pirâmides, faraós ou hieróglifos decorativos.

### Significado do nome

Em grego o nome é escrito **Θώθ** — começa com a letra *theta* (Θ). Essa letra é o ponto de partida do símbolo.

---

## 2. O símbolo — “Stylus Theta”

![Lockups finais](./assets/final-lockups.png)

Dois elementos, quatro leituras:

1. **O anel** — o disco lunar (Thoth era o deus que mede o tempo pela lua) e, ao mesmo tempo, o **O** do logotipo.
2. **O estilete** — a barra do Θ desenhada como o cálamo do escriba: grossa na raiz e afinando até a ponta. A curva descendente da ponta lembra, de forma abstrata, o **bico do íbis**.
3. Juntos formam um **Θ**, inicial de Θώθ.
4. A ponta para antes do anel. Essa pequena tensão sugere um traço ainda sendo escrito: o laboratório como trabalho em andamento.

### Construção

O símbolo é desenhado sobre uma grade de **28 × 28 unidades**. O côvado real egípcio era dividido em 28 dígitos, então cada unidade da grade equivale a um “dígito”.

| Elemento | Medida (dígitos) |
| --- | --- |
| Anel — diâmetro externo | 25 (raio 12,5) |
| Anel — diâmetro interno | 16 (raio 8) |
| Espessura do anel | 4,5 |
| Estilete — espessura na raiz | 4,5 (igual ao anel) |
| Estilete — raiz | entra no anel e é coberto por ele; a junção segue a curva interna |
| Ponta do estilete | (7,95; 17,35), cerca de 1,15 dígito antes da borda interna |

Ordem de pintura: **o estilete primeiro, o anel por cima**. Assim a junção bicolor fica limpa.

Para 16–32 px existe uma geometria reforçada (`RING_PATH_SMALL`, `STYLUS_PATH_SMALL`), usada no favicon: anel e estilete mais grossos, para continuarem legíveis.

### Direções exploradas

Antes da proposta final foram desenhadas e renderizadas cinco direções (SVGs em `brand/logo/concepts/`, pranchas em `brand/guidelines/assets/`):

| # | Direção | Por que foi descartada |
| --- | --- | --- |
| 01 | Theta Horizon: anel com barra atravessando | Lida imediatamente como o *roundel* do metrô de Londres |
| 02 | Ibis Arc: disco com bico em crescente | Em tamanhos pequenos vira cometa ou girino |
| 03 | TH Pylon: ligadura T+H como pórtico | Forte e arquitetônica, mas lida como *torii* japonês |
| 04 | Lunar Ibis: cabeça de íbis vazada no disco | Ilustrativa demais; em 16 px vira um gancho |
| **05** | **Stylus Theta** ✓ | Simples, ownable, legível de 16 px a 512 px, sem leituras indesejadas |

![Exploração — rodada 1](./assets/exploration-round-1.png)
![Exploração — rodada 3](./assets/exploration-round-3.png)

---

## 3. Logotipo tipográfico

O wordmark **THOTH** é desenhado como vetor (não depende de fonte), em capitulares geométricas:

- **Altura de capitular:** 20 unidades. **Haste:** 3,2 (16 % da altura, peso médio-semibold).
- **O** é um círculo verdadeiro, com 0,6 de *overshoot* acima e abaixo e traço de 3,35 (ligeiramente mais grosso, para compensar a perda óptica das curvas). Ele ecoa o anel do símbolo.
- **Barras do H** centradas opticamente (3,1 de espessura).
- **Kerning óptico:** T·H 3,8 · H·O 4,6 · O·T 3,4 · T·H 3,8. Os pares com T ficam mais justos, porque a barra do T já cria espaço.
- Rastreamento amplo, no tom de inscrição gravada.

### Lockups

| Arquivo | Uso |
| --- | --- |
| `thoth-horizontal*.svg` | Padrão: navegação, cabeçalhos, documentos |
| `thoth-vertical*.svg` | Espaços quadrados, telas de abertura, capas |
| `thoth-symbol*.svg` | Avatares, favicon, ícone de app, carimbos |
| `thoth-wordmark*.svg` | Quando o símbolo já aparece por perto |

Horizontal: símbolo com 1,7× a altura das capitulares e espaço de 12 unidades até o wordmark. Vertical: símbolo de 56 unidades centrado, com 14 unidades de respiro.

---

## 4. Paleta cromática — “A paleta do escriba”

O escriba egípcio trabalhava com tinta de carbono sobre papiro; os pigmentos eram engenharia. A paleta do THOTH vem desses materiais.

| Cor | Hex | Papel |
| --- | --- | --- |
| **Carbon** | `#0B0B0A` | Tinta preta: fundo escuro, texto no tema claro |
| **Graphite** | `#232320` | Superfícies e controles secundários |
| **Basalt** | `#86847C` | Texto terciário, detalhes quietos |
| **Papyrus** | `#EDEBE5` / `#F7F6F2` | Texto no tema escuro; fundo do tema claro |
| **Egyptian Blue** | `#2B4FD8` (claro) · `#5B7FF5` (escuro) | **Cor de destaque da marca** |
| **Ochre** | `#D4AA5E` | Rubricas: favoritos e destaques raros |

### Por que Egyptian Blue

O *azul egípcio* (silicato de cálcio e cobre, c. 2600 a.C.) é considerado **o primeiro pigmento sintético da história**: uma cor que foi *engenheirada*, não encontrada. É exatamente a interseção que o THOTH representa. O dourado foi evitado de propósito, porque puxaria a marca para luxo e clichê egípcio.

Os neutros têm um leve calor (matiz ~85°, croma mínimo), como basalto e papiro. Isso diferencia o THOTH dos cinzas frios típicos de ferramentas de desenvolvimento.

### Tokens semânticos

Definidos para os dois temas em `brand/tokens/source.ts` (os valores abaixo são do tema escuro / claro):

| Papel pedido | Token | Escuro | Claro |
| --- | --- | --- | --- |
| Primary | `--color-primary` | `#3F63E6` | `#2B4FD8` |
| Secondary | `--color-secondary` | `#232320` | `#EEECE6` |
| Accent | `--color-accent` | `#D4AA5E` | `#9A6B1E` |
| Background | `--color-background` | `#0B0B0A` | `#F7F6F2` |
| Surface | `--color-surface` | `#131312` | `#FFFFFF` |
| Surface Elevated | `--color-surface-elevated` | `#191917` | `#FFFFFF` + sombra |
| Border | `--color-border` | `#262623` | `#E3E1DA` |
| Text Primary | `--color-fg` | `#EDEBE5` | `#1A1916` |
| Text Secondary | `--color-fg-muted` | `#A19F97` | `#5C5A54` |
| Success | `--color-success` | `#45B97C` | `#186C42` |
| Warning | `--color-warning` | `#F08A3E` | `#954908` |
| Error | `--color-error` | `#F2555A` | `#AF272F` |
| Info | `--color-info` | `#45B5D9` | `#0B6585` |

Também há `primary-hover`, `primary-emphasis` (primário usado como texto), `surface-overlay`, `muted`, `border-strong`, `fg-subtle`, `fg-disabled`, `ring`, `chart-1…5` e a paleta de sintaxe `--syntax-*`.

### Contraste (verificado no Design System Studio)

- Texto primário sobre o fundo: **18,5:1** (AAA)
- Texto secundário sobre a superfície: **7,0:1** (AAA)
- Texto terciário sobre a superfície: **≥ 4,5:1** (AA) nos dois temas
- Rótulo de botão primário: **5,1:1** (AA)

---

## 5. Tipografia

| Papel | Família | Pesos |
| --- | --- | --- |
| Logotipo | Desenho vetorial próprio (sem fonte) | — |
| Headings, texto, navegação, labels | **Geist** (variável, empacotada) | 400 · 500 · 600 |
| Código, dados técnicos, inscrições | **Geist Mono** (variável, empacotada) | 400 · 500 |

Duas famílias da mesma superfamília: coerência sem esforço, e as duas funcionam offline (via `@fontsource-variable`).

### Escala

| Token | Tamanho / altura de linha | Tracking | Uso |
| --- | --- | --- | --- |
| `text-3xs` | 10 / 14 | +0,02em | Teclas kbd, micro-contadores (nunca texto corrido) |
| `text-2xs` | 11 / 16 | +0,01em | Inscrições, metadados técnicos |
| `text-xs` | 12 / 16 | 0 | Metadados, badges |
| `text-sm` | 13 / 20 | −0,003em | UI densa: navegação, tabelas, controles |
| `text-base` | 14 / 22 | −0,006em | Corpo de texto |
| `text-md` | 16 / 24 | −0,011em | Títulos de cards |
| `text-lg` | 18 / 26 | −0,014em | Títulos de seção |
| `text-xl` | 22 / 28 | −0,018em | Títulos de página |
| `text-2xl` | 28 / 34 | −0,022em | Numerais em destaque |
| `text-3xl` / `4xl` | 36 / 40 · 48 / 52 | −0,028 / −0,032em | Display |

### A voz de inscrição

O rótulo `.inscription` (Geist Mono, 11 px, maiúsculas, tracking +0,12em) é a “voz gravada” da marca. Ele marca seções, categorias e metadados técnicos. Use um por bloco, nunca em frases longas.

---

## 6. Regras de utilização

### Correto

- Usar o símbolo bicolor (anel em tinta, estilete em Egyptian Blue) sobre Carbon ou Papyrus.
- Usar as versões mono (`-mono-light` / `-mono-dark`) sobre fotos, impressão em uma cor ou fundos que não sejam da marca.
- Usar `thoth-on-color.svg` sobre Egyptian Blue (marca toda branca).
- Manter **área de proteção** igual à espessura do anel × 2 (9 dígitos) em volta do símbolo.
- **Tamanho mínimo:** símbolo de 16 px (favicon); horizontal com 80 px de largura; vertical com 48 px.

### Incorreto

- ✗ Recolorir o estilete com cores fora da paleta (vermelho, gradientes).
- ✗ Fazer o estilete atravessar o anel. Isso vira o *roundel* que a marca evita.
- ✗ Rotacionar, distorcer, contornar ou aplicar sombra no símbolo.
- ✗ Substituir o wordmark por texto digitado em outra fonte.
- ✗ Colocar a versão bicolor sobre Egyptian Blue (o estilete desaparece); use a versão on-color.
- ✗ Adicionar ornamentos egípcios (olho de Hórus, pirâmides, hieróglifos) ao redor da marca.

---

## 7. Linguagem visual

Resumo; o detalhamento está em [visual-language.md](./visual-language.md).

- **Grade de construção:** fundo pontilhado de 16 px nos canvases de preview.
- **Marcas de registro:** cantoneiras discretas nos quatro cantos dos canvases, como em pranchas técnicas.
- **Motivo do disco:** anéis concêntricos + linha do horizonte nos estados vazios e no cabeçalho do dashboard.
- **Estilete como indicador:** o item ativo da navegação é marcado por uma barra de 3 px em Egyptian Blue que desliza entre itens.
- **Loader da marca:** o estilete sendo “escrito” sobre o disco (`Spinner variant="stylus"`).
