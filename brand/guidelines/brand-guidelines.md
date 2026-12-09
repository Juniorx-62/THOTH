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

Em grego o nome é escrito **Θώθ**. Thoth era o deus da escrita, da medida e da lua: três ideias que o símbolo traduz sem desenhar a figura do deus.

---

## 2. O símbolo — “Lua e amostra”

Dois elementos:

1. **O crescente** — a lua de Thoth, medida do tempo. A curva longa ecoa o bico do íbis, sem desenhar a ave.
2. **O losango** — a amostra do laboratório: a unidade de uma interface, um pixel virado sobre a ponta. Fica na concavidade do crescente, como se a lua o segurasse.

Um elemento neutro (carvão ou papel) e um colorido (lavanda), duas formas simples: funciona em 16 px e em um único tom.

### Construção

Grade de **28 × 28**. Crescente: círculo de raio 12,5 em (14, 14) menos o círculo de raio 10,2 em (19,5; 8,5). Losango: meia-diagonal 4,4 centrada na concavidade em (19,6; 8,4). A versão para 16–32 px tem crescente mais grosso e losango maior. A geometria está em `brand/geometry.ts`.

Os dois elementos não se tocam: não há ordem de pintura a respeitar.

Para 16–32 px existe uma geometria reforçada (`MARK_BODY_PATH_SMALL`, `MARK_ACCENT_PATH_SMALL`), usada no favicon: crescente mais grosso e losango maior, para continuarem legíveis.

### Direções exploradas

Antes da identidade O, a primeira marca (anel e estilete, "Stylus Theta") saiu destas cinco direções; elas ficam só como histórico (SVGs em `brand/logo/concepts/`, pranchas em `brand/guidelines/assets/`):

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
- **O** é um círculo verdadeiro, com 0,6 de *overshoot* acima e abaixo e traço de 3,35 (ligeiramente mais grosso, para compensar a perda óptica das curvas). Ele ecoa a curva do crescente.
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

## 4. Paleta cromática — identidade O · Limão e lavanda

Em vigor desde 25/11/2026 (decisão `docs/DECISIONS/0017-identidade-o-limao-e-lavanda.md`). Substituiu a "paleta do escriba" (Carbon, Papyrus, Egyptian Blue e Ochre), que não é mais usada.

| Cor | Hex | Papel |
| --- | --- | --- |
| **Carvão** | `#171717` | Fundo do tema escuro; texto do tema claro e texto sobre o limão (15:1) |
| **Papel** | `#F6F6F0` (escuro) · `#F7F6F0` (claro) | Texto do tema escuro; fundo do tema claro |
| **Limão** | `#FFF21A` | **Cor principal:** ação e foco. Como texto no tema claro vira mostarda `#6B5F00` |
| **Lavanda elétrica** | `#A668FF` (escuro) · `#7036D6` (claro) | Seleção, localização, favoritos e o losango do símbolo |

O limão é a cor de ação; a lavanda, a de lugar. Os estados ficam longe das duas: aviso em laranja e erro em vermelho-rosado.

### Tokens semânticos

Definidos para os dois temas em `brand/tokens/source.ts` (escuro / claro):

| Papel | Token | Escuro | Claro |
| --- | --- | --- | --- |
| Principal | `--color-primary` | `#FFF21A` | `#FFF21A` |
| Secundária | `--color-secondary` | `#2A2A2A` | `#E8E7DC` |
| Destaque | `--color-accent` | `#A668FF` | `#7036D6` |
| Fundo | `--color-background` | `#171717` | `#F7F6F0` |
| Superfície | `--color-surface` | `#212121` | `#FFFFFF` |
| Superfície elevada | `--color-surface-elevated` | `#2A2A2A` | `#FFFFFF` + sombra |
| Borda | `--color-border` | `#3A3A3A` | `#D9D8CB` |
| Texto principal | `--color-fg` | `#F6F6F0` | `#171717` |
| Texto secundário | `--color-fg-muted` | `#BDBDB6` | `#4A4A44` |
| Sucesso | `--color-success` | `#5CC48F` | `#186C42` |
| Atenção | `--color-warning` | `#FF9A3D` | `#9A4A00` |
| Erro | `--color-error` | `#FF5C7C` | `#C0113F` |
| Informação | `--color-info` | `#6FB3E0` | `#0B6585` |

Também há `primary-hover`, `primary-emphasis` (primário usado como texto), `surface-overlay`, `muted`, `border-strong`, `fg-subtle`, `fg-disabled`, `ring`, `chart-1…5` e a paleta de sintaxe `--syntax-*`.

### Contraste

Conferido nos dois temas por `npm run check:contrast` (parte do `verify`): todo par de texto passa AA (4,5:1), as bordas fortes dos campos passam 3:1 e o texto carvão sobre o limão tem 15:1.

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

- Usar o símbolo bicolor (crescente em carvão ou papel, losango em lavanda) sobre os fundos da marca.
- Usar as versões mono (`-mono-light` / `-mono-dark`) sobre fotos, impressão em uma cor ou fundos que não sejam da marca.
- Usar `thoth-on-color.svg` sobre fundos coloridos.
- Manter **área de proteção** de 9 dígitos (cerca de 32 % da largura do símbolo) em volta dele.
- **Tamanho mínimo:** símbolo de 16 px (favicon); horizontal com 80 px de largura; vertical com 48 px.

### Incorreto

- ✗ Recolorir o losango com cores fora da paleta (vermelho, gradientes).
- ✗ Encostar o losango no crescente ou tirá-lo da concavidade.
- ✗ Rotacionar, distorcer, contornar ou aplicar sombra no símbolo.
- ✗ Substituir o wordmark por texto digitado em outra fonte.
- ✗ Colocar a versão bicolor sobre lavanda (o losango desaparece); use a versão on-color.
- ✗ Adicionar ornamentos egípcios (olho de Hórus, pirâmides, hieróglifos) ao redor da marca.

---

## 7. Linguagem visual

Resumo; o detalhamento está em [visual-language.md](./visual-language.md).

- **Grade de construção:** fundo pontilhado de 16 px nos canvases de preview.
- **Marcas de registro:** cantoneiras discretas nos quatro cantos dos canvases, como em pranchas técnicas.
- **Motivo do disco:** anéis concêntricos + linha do horizonte nos estados vazios e no cabeçalho do dashboard.
- **Indicador da navegação:** o item ativo é marcado por uma barra de 3 px que desliza entre itens.
- **Loader da marca:** o estilete sendo “escrito” sobre o disco (`Spinner variant="stylus"`).
