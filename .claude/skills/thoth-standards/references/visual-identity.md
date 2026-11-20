# Identidade visual, tokens e textos

Fontes de verdade: `brand/tokens/source.ts` (valores), `brand/guidelines/visual-language.md` e `brand/guidelines/brand-guidelines.md` (intenção), `docs/CONVENTIONS.md` (escala de texto por papel) e `docs/TEXTOS.md` (escrita). A identidade está na composição, na tipografia e na precisão, não em decoração.

## Cores

Só classes de token. O `@theme` do app zera a paleta padrão (`--color-*: initial`): `bg-red-500` não gera CSS no THOTH.

| Grupo | Tokens (`bg-*`, `text-*`, `border-*`, `fill-*`, `stroke-*`) | Uso |
| --- | --- | --- |
| Superfícies | `background`, `background-subtle`, `surface`, `surface-elevated`, `surface-overlay`, `muted` | fundo do app, cartões, painéis, flutuantes, preenchimentos neutros |
| Bordas | `border`, `border-strong` | divisória padrão; contorno de campos |
| Texto | `fg`, `fg-muted`, `fg-subtle`, `fg-disabled` | principal, secundário, terciário, desativado |
| Marca | `primary` (+ `-hover`, `-fg`, `-emphasis`), `secondary` (+ `-hover`, `-fg`), `accent` (+ `-fg`), `ring` | ação principal, seleção e foco; ação secundária; destaque raro |
| Retorno | `success`, `warning`, `error`, `info` | situações; nunca o único indicador |
| Dados | `chart-1` … `chart-5` | séries de gráficos |

- Opacidade por modificador: `bg-primary/14`, `fill-success/15`, `border-error/30`.
- **A tinta é rara:** azul (`primary`) em ação, seleção e foco; ocre (`accent`) só em favoritos e rubricas. Uma cor de destaque por bloco.
- Valor que nenhum token cobre: proponha um token em `brand/tokens/source.ts` e peça aprovação antes, porque ele muda a marca inteira e o `thoth-theme.css`. Depois rode `npm run brand`.
- Hex no código só onde a cor não importa (máscaras `#000` em `mask-image`) ou quando o componente manipula valores de cor (seletor de cor, globo que lê tokens).

## Temas

- Escuro é o padrão. `data-theme="light"` em qualquer elemento troca a subárvore inteira, porque os utilitários apontam para variáveis. É assim que a prévia mostra um tema diferente do app.
- Toda peça precisa funcionar nos dois temas sem código condicional. Variantes `light:` e `reduced:` (em `src/styles/catalog.css`) existem para ajustes raros.
- Em SVG, use `fill-*` e `stroke-*` de token para seguir o tema (veja `ScreenSide` em `compare-slider/definition.tsx`).

## Tipografia

Escala `text-3xs` a `text-4xl` (48 px), com piso de 12 px (`text-3xs`, `text-2xs` e `text-xs` têm 12 px). Passos: 12, 14 (`sm`), 16 (`base`), 18 (`md`, `lg`), 24 (`xl`), 32 (`2xl`), 36 (`3xl`), 48 px (`4xl`). Pesos 400, 500 e 600. Não existe nada acima de `text-4xl` (o texto cai para o tamanho herdado) e não há valores arbitrários (`text-[11px]`, `leading-[1.1]`, `tracking-[0.08em]`).

| Papel | Classe |
| --- | --- |
| Título de página (H1) | `text-2xl font-semibold` |
| Título de seção da página inicial (H2) | `text-xl font-semibold` |
| Descrição da página | `text-base` |
| Título de seção, de diálogo, de cartão de destaque | `text-md` |
| Título dentro de seção | `text-base` |
| Cartão de grade, item de lista, painel, UI densa, tabelas | `text-sm` |
| Legendas, selos, dicas de campo | `text-xs` |
| Rótulos técnicos (`.inscription`), metadados, contadores | `text-2xs` |
| Kbd e micro-contadores (nunca uma frase) | `text-3xs` |

Frase que pode quebrar linha: `text-xs` ou maior. Campos de texto levam `pointer-coarse:text-base` (abaixo de 16 px o iOS dá zoom ao focar). Números que mudam ou se alinham: `tabular-nums` (ou o utilitário `tabular`). Fontes: Geist e Geist Mono (`font-sans`, `font-mono`).

## Espaço, forma e elevação

- Espaçamento em múltiplos de 4 px (`--spacing: 0.25rem`). Cartões com `p-4`.
- Alturas de controle `h-control-sm/md/lg` (28/32/40 px; `size-control-*` para quadrados). Controles lado a lado com a mesma altura.
- Raios: `rounded-md` (8 px) em controles, `rounded-xl` (14 px) em cartões e diálogos; o conteúdo usa raio menor que o contêiner.

| Nível | Superfície | Sombra | Uso |
| --- | --- | --- | --- |
| 0 | `bg-background` | nenhuma | canvas |
| 1 | `bg-surface` | `shadow-xs` + `shadow-highlight` (ou `surface-card`) | cartões, painéis |
| 2 | `bg-surface-elevated` | `shadow-sm` | cartões elevados, barras de ferramentas |
| 3 | `bg-surface-overlay` | `shadow-lg` (ou `surface-overlay`) | menus, balões, avisos |
| 4 | `bg-surface-overlay` | `shadow-xl` | diálogos, paleta de comandos |

No tema escuro, a profundidade vem de borda e realce, não de sombras grandes.

## Movimento na interface

Curvas `ease-standard` (padrão), `ease-emphasized` (entrada) e `ease-exit` (saída). Durações entre 140 e 320 ms; nada acima de 400 ms na interface. As animações do laboratório podem ser mais longas porque são demonstrações; o componente que as usa, não. Animações utilitárias prontas: `animate-fade-in`, `animate-fade-up`, `animate-scale-in`, `animate-shimmer`, `animate-spin-slow`, `animate-stylus` (`src/styles/catalog.css`).

## Ícones

Hugeicons, conjunto gratuito (traço arredondado de 1,5 px), 14 a 16 px na UI: `<HugeiconsIcon icon={Search01Icon} className="size-4" aria-hidden />`. Ícone guardado em dados: tipo `IconSvgElement`. Ícone nunca carrega sozinho um significado essencial; botão só de ícone tem `aria-label` e, no desktop, dica (`Tooltip`).

## Fotos e mídia de exemplo

Quando a demo mostra pessoa, produto, lugar ou capa, use foto real de `public/fotos/<categoria>/` (`pessoas`, `produtos`, `viagens`, `lugares`, `cafe`, `colecoes`), em WebP no dobro do tamanho exibido, com créditos em `public/fotos/CREDITOS.md`. A URL vai nos dados ou nas propriedades (`'/fotos/viagens/gramado.webp'`), nunca importada no JS; a exportação detecta esses caminhos e leva as fotos no `.zip`. Toda `<img>` com `width`, `height`, `loading="lazy"`, `decoding="async"` e `alt` em português. Foto nova precisa de origem e licença registradas: pergunte ao usuário antes de baixar qualquer arquivo.

## Textos

Resumo de `docs/TEXTOS.md` (leia o arquivo para o glossário e os nomes dos componentes):

- Português do Brasil para quem não é da área; termo técnico indispensável é explicado ou fica como texto secundário.
- Diga o que a pessoa ganha ou faz. Frases curtas, voz ativa.
- Botões e menus no infinitivo (Copiar, Salvar); instruções no imperativo ("Clique em Copiar"). Títulos em caixa de frase.
- **Sem travessão (—) nos textos da interface**: use vírgula, dois-pontos, parênteses ou ponto.
- Unidades com espaço ("300 ms", "375 px"), datas dd/mm/aaaa, dinheiro em reais (R$ 1.234,56).
- Erros dizem o que aconteceu e o que fazer; estados vazios explicam a área e o primeiro passo.
- Dados das demos fictícios e plausíveis no Brasil (Ana Souza, Rafael Lima, cidades brasileiras), sempre de exemplo.
- Nome da peça em português na tela; o nome técnico do código aparece como texto secundário (`techName`).

## O que evitar

Gradientes chamativos, glassmorphism em todo lugar e brilhos; ícones ou ilustrações egípcias literais; mais de uma cor de destaque por bloco; sombras grandes no tema escuro; decoração sem função.
