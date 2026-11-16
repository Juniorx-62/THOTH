# THOTH — Revisão dos tamanhos de fonte

**Data:** 16/11/2026 · **Escopo:** toda a interface (sidebar, barra do topo, página inicial, Componentes, Kit HTML, Animações, Modelos de tela, Guias, Área de testes, Editor de código, Sistema de design, Configurações, Favoritos, Inspirações e o inspetor) · **Larguras:** 1440×900 e 390×844 (celular com toque) · **Tema:** escuro

Screenshots em [`docs/tipografia/before/`](./tipografia/before/) e [`docs/tipografia/after/`](./tipografia/after/), com o mesmo nome para a mesma tela.

## Método

1. Medição do tamanho calculado de cada texto visível em 20 rotas, nas duas larguras (o conteúdo das prévias ficou de fora: é o design de cada peça). A medição separa o que é texto pequeno (abaixo de 12 px) e longo ou com mais de uma linha.
2. Busca no código por classes de tamanho, valores arbitrários e classes que não existem na escala.
3. Revisão visual de hierarquia (cada nível maior ou mais pesado que o seguinte), consistência (mesmo papel, mesmo tamanho), altura de linha e comportamento no celular.

A escala em si (`brand/tokens/source.ts`, de `text-3xs` 10 px a `text-4xl` 48 px) está boa e não mudou: nenhum token novo, nenhum valor alterado.

## O que mudou

| Papel | Antes | Depois | Por quê |
| --- | --- | --- | --- |
| Blocos de código e Editor de código | 12,5 px (valor arbitrário) | 13 px (`--text-sm`) | Fora da escala. Fica no mesmo passo da interface densa ao redor. |
| Linha técnica dos cards de Modelos de tela ("Faixa de 56 px ↔ barra lateral…") | 11 px mono, até 4 linhas no celular | 12 px (`text-xs`) | Frase de várias linhas abaixo do mínimo. A página de detalhe já mostra o mesmo texto em 12 px. |
| Frases em 10 px: "Passe o mouse para repetir", "imagem indisponível", legendas da cena da página inicial | 10 px (`text-3xs`) | 11 px (`text-2xs`) | `text-3xs` é só para teclas e contadores, nunca frase. |
| Rótulos de grupo de menus e listas de opções (ex.: "REACT (PRECISA DE INTERNET)") | 10 px | 11 px | Mesmo papel dos rótulos de grupo da sidebar e da busca, que usam a inscrição de 11 px. |
| Número decorativo da tela de erro ("404") | 12 px | 36 px, 48 px na tela larga (`text-3xl @3xl:text-4xl`) | **Bug:** `text-6xl` e `text-7xl` não existem na escala, então o número caía para o tamanho herdado. |
| Título do exemplo do Device Frame e "Café Aurora" (Editor de código) | 36 px fixo e tamanho herdado | 48 px (`text-4xl`) | **Mesmo bug:** `text-5xl` e `text-6xl` não geram CSS. |
| Lista do app de banco no Device Frame | seção 14 px, itens 15 px (arbitrário) | seção 16 px, itens 14 px | Hierarquia invertida (item maior que o título da seção) e valor fora da escala. |
| Hora na barra de status do celular (Device Frame) | `text-[16px]` | `text-md` (16 px) | Mesmo tamanho, agora pelo token. |
| Título dos cartões de escolha no guia "Como levar uma peça" | 16 px, igual ao título da seção logo acima | 14 px (`text-base`) | O título da seção precisa ser maior que o do cartão. |
| Título do bloco lateral em "Os quatro estados dos dados" | 16 px semibold, mais pesado que a seção | 14 px semibold | Mesma razão. |
| Descrição dos cards "Sugestões para você" (página inicial) | 12 px | 13 px (`text-sm`) | Todos os outros cards do THOTH usam 13 px na descrição. |
| Título da página inicial | altura de linha `leading-[1.1]` (arbitrária) | altura de linha do token (40 px no celular, 52 px no desktop) | Sem valores arbitrários; a diferença é menor que 1 px. |
| Campos de texto em telas de toque (Input, Textarea, Combobox, etiquetas do formulário de referência, Editor de código) | 13 px | 16 px (`pointer-coarse:text-md`) | Abaixo de 16 px, o iPhone dá zoom na página quando o campo recebe foco. No mouse nada muda. |
| Rótulo "Prévia ao vivo · tema escuro" (Sistema de design) | quebrava em 2 linhas a 390 px | vai para uma linha própria | Rótulo em maiúsculas não deve quebrar no meio. |

Também atualizados: a regra de tipografia em [CONVENTIONS.md](CONVENTIONS.md), agora com uma tabela de papéis, e as descrições da escala que aparecem em Sistema de design → Fontes, que não batiam com o uso real (diziam que `text-lg` era título de seção, mas as seções usam `text-md`).

## O que ficou como estava (e por quê)

| Item | Motivo |
| --- | --- |
| Sidebar (rótulos de grupo 11 px, itens 13 px, contadores 11 px) | Hierarquia clara e legível nas duas larguras. Nada a corrigir. |
| Barra do topo (trilha de navegação 13 px, página atual em peso médio) | Consistente com a sidebar. |
| Título de página 22 px, descrição 14 px, título de seção 16 px | Já iguais em todas as páginas. |
| Títulos dos cards das grades em 13 px, com a descrição também em 13 px | A hierarquia vem do peso e da cor. Testei 14 px: mais 4 a 6 títulos passaram a ser cortados entre 1024 e 1280 px ("Indicador de carregamento", "Grupo de caixas de seleção"…). |
| `text-2xs` (11 px), cerca de 150 usos | São rótulos, metadados, nomes no código e contadores, todos em uma linha. O único caso de frase longa (Modelos de tela) foi corrigido. |
| Inspetor em 11–13 px | Ferramenta densa, no padrão das ferramentas de desenvolvedor dos navegadores. Continua legível na gaveta do celular. |
| `text-3xs` nas teclas, contadores das abas, eixos de gráficos e legendas dos blocos de elevação (Sistema de design) | São rótulos mínimos. Nos blocos de elevação, 11 px quebrava o nome no hífen ("surface-/elevated"). |
| `text-[0.95em]` no DataList e `clamp()` no DonutChart | O primeiro compensa o mono dentro de texto sem serifa; o segundo é fluido dentro do gráfico e fica entre os tokens. |
| Componente CodeBlock do catálogo (12 px) | É o design da peça que o usuário copia, não a interface do THOTH. |

## Antes / depois

| Tela | Antes | Depois |
| --- | --- | --- |
| Página inicial 1440 | ![](./tipografia/before/01-home-1440.jpg) | ![](./tipografia/after/01-home-1440.jpg) |
| Página inicial 390 | ![](./tipografia/before/01-home-390.jpg) | ![](./tipografia/after/01-home-390.jpg) |
| Componente (Botão) 1440 | ![](./tipografia/before/02-component-1440.jpg) | ![](./tipografia/after/02-component-1440.jpg) |
| Componente (Botão) 390 | ![](./tipografia/before/02-component-390.jpg) | ![](./tipografia/after/02-component-390.jpg) |
| Sidebar 1440 | ![](./tipografia/before/03-sidebar-1440.jpg) | ![](./tipografia/after/03-sidebar-1440.jpg) |
| Sidebar 390 (gaveta) | ![](./tipografia/before/03-sidebar-390.jpg) | ![](./tipografia/after/03-sidebar-390.jpg) |
| Kit HTML (Acordeão) 1440 | ![](./tipografia/before/04-kit-1440.jpg) | ![](./tipografia/after/04-kit-1440.jpg) |
| Kit HTML (Acordeão) 390 | ![](./tipografia/before/04-kit-390.jpg) | ![](./tipografia/after/04-kit-390.jpg) |
| Modelos de tela 1440 | ![](./tipografia/before/05-layouts-1440.jpg) | ![](./tipografia/after/05-layouts-1440.jpg) |
| Modelos de tela 390 | ![](./tipografia/before/05-layouts-390.jpg) | ![](./tipografia/after/05-layouts-390.jpg) |
| Guia "Como levar uma peça" 1440 | ![](./tipografia/before/06-guide-1440.jpg) | ![](./tipografia/after/06-guide-1440.jpg) |
| Guia "Como levar uma peça" 390 | ![](./tipografia/before/06-guide-390.jpg) | ![](./tipografia/after/06-guide-390.jpg) |
| Tela de erro 1440 | ![](./tipografia/before/07-error-page-1440.jpg) | ![](./tipografia/after/07-error-page-1440.jpg) |

## Validação

- `tsc --noEmit`: sem erros.
- Medição repetida depois das mudanças: nenhum texto em 12,5 px, nenhuma frase de várias linhas abaixo de 12 px fora das teclas.
- Rolagem horizontal: 0 em 42 combinações (21 rotas × 390 e 1440 px). Nenhum erro de página.
- No celular emulado (toque), o campo de busca de Componentes mede 16 px; no desktop continua com 13 px.

## Para uma próxima rodada

- Os outros campos de texto do catálogo (PasswordField, NumberField, TagInput, OtpInput, MoneyInput, MaskInput, DatePicker, TimeField, Editable, ColorPicker) ainda ficam com 13 px no toque. A correção é a mesma (`pointer-coarse:text-md`); ficou de fora para não mexer em muitos arquivos do catálogo enquanto a revisão de UX edita os componentes.
- Os campos numéricos estreitos do inspetor e do Sistema de design continuam pequenos no toque: com 16 px, os números seriam cortados.
- `brand/tokens/tokens.json` está desatualizado (descrições ainda em inglês, de uma versão antiga de `source.ts`). Regerar com `bun run brand` traz outras mudanças, por isso ficou como estava.
