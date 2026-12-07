# Exportação e dependências

Base: `docs/ARCHITECTURE.md`, seção "Exportação". Código: `src/features/export/`. A exportação é montada sob demanda a partir do que a peça já tem; não existe uma segunda cópia do código.

## Modelo

`loadExport({ kind, id }, { props, params })` devolve `{ react, html }`. Cada lado é `ExportImplementation` (arquivos, mídia, dependências, passos, portabilidade, notas e a `relation`, abaixo) ou `Unavailable` (com o motivo, mostrado na página). "Markdown para IA" não é um formato: é a especificação de qualquer um dos dois, gerada por `exportMarkdown` (`markdown.ts`).

| Peça | React | HTML |
| --- | --- | --- |
| Componente | `componentReact` (`native`): arquivos reais seguindo os imports (`graph.ts`), `thoth-theme.css`, "Como usar" com as propriedades atuais e `App.tsx` (o de `sandboxApps[id]`; sem ele, montado de `usage(defaultProps)`) | `componentToKit[id]` em `counterparts.ts` (`counterpart`: **equivalente, não idêntico**); sem par, indisponível por enquanto (a decisão 0027 prevê HTML nativo escrito no THOTH ou estático com motivo) |
| Item do Kit | `kitReact` (`wrapper`): invólucro que monta o HTML e chama `Orthos.init` | `kitHtml` (`native`): HTML, CSS e JS recortados, página pronta, arquivo único |
| Animação | depende do tipo do `code(params)` (abaixo) | porte de `animations/vanilla/` (`native`), CSS gerado do `fromSpec` (`generated`) ou o CSS de `fromCss` (`native`); senão, indisponível |
| Tela | `layoutReact` (`native`): a tela e todos os arquivos que ela importa | `layoutToKit[id]` (`counterpart`: `tpl-dashboard`, `tpl-login`, `tpl-checkout`, `tpl-pricing`, `result`); a decisão 0027 prevê estático (`static`) para as demais |

### Relação de cada formato (`Relation` em `types.ts`, decisão 0027)

Cada formato disponível diz como o código se relaciona com a peça. O painel mostra o selo (`RELATION_LABEL`, com a explicação de `RELATION_HELP`) e o `report.json` guarda o campo `relation`.

| Relação | Selo | O que é |
| --- | --- | --- |
| `native` | Nativo | escrito para a tecnologia, inclusive os portes à mão do THOTH |
| `generated` | Gerado | derivado da mesma fonte declarativa do outro formato (hoje, `fromSpec` → CSS em `spec-html.ts`, a mola como `linear()`), igual por construção |
| `wrapper` | Invólucro | o Orthos UI montado pelo React |
| `counterpart` | Equivalente | a peça equivalente do Orthos UI, com o visual dela; `equivalence` e a `note` do par dizem o que muda |
| `static` | Estático | estrutura e visual no estado inicial, sem comportamento; gerado no build por `scripts/export-static.mjs` (etapa 6 da decisão, em andamento) e gravado em `src/features/export/static/<tipo>-<id>.json` com o hash da fonte e os comportamentos a ligar |

**Regras de honestidade:**

- Nunca chame de "HTML" o que é estático sem dizer "estático", na interface, num texto, numa entrega ou num laudo; nem de idêntico o que é equivalente.
- A relação descreve o código, não a intenção: porte à mão é `native` mesmo que imite o React; só é `generated` o que sai da mesma fonte por construção.
- Peça nova sem HTML diz o motivo (o `reason` do `Unavailable` e, nas animações da exceção de 3D ou WebGL pesado, um comentário `// Sem porte HTML: …` na definição).

**Ordem para peças novas** (as skills de criação aplicam): animação `fromCss` > `fromSpec` > `fromTimeline` (se existir) > `fromFile` com porte em `vanilla/`; componente: equivalente, senão HTML nativo no THOTH, ou estático com motivo só para peça de apresentação (política na tabela à mão `static-policy.ts`, quando existir); tela: equivalente, senão estático.

**Medida:** `npm run export:coverage` (`scripts/export-coverage.mjs`) conta, por tipo, React, "HTML completo" (native, generated, counterpart), "HTML estático" e "Sem HTML"; `-- --faltando` lista as peças sem HTML. Lê o `report.json` guardado, então só muda depois que a validação o grava; não é portão (não termina com erro).

### Tipos de código de animação (`animationCodeKind` em `build.ts`)

| Tipo | Quando | Resultado |
| --- | --- | --- |
| `module` | tem `export function Nome` (maiúscula) e importa de `react` ou `motion/react` | componente pronto; `example(params)` diz como renderizar se houver propriedades obrigatórias |
| `element` | um único `<motion.x … />` cujas expressões só usam literais | vira componente com `children` |
| `css` | parece CSS e não tem `=>`, `function`, `const` nem `import` | React (CSS + exemplo em JSX) e HTML; a marcação vem de `html(params)` ou do comentário `<!-- … -->` no fim do código |
| `snippet` | qualquer outra coisa | **indisponível** nos dois formatos ("Trecho, não um componente pronto") |

O HTML da animação é decidido antes do tipo de código (`animationHtml` em `build.ts`): com `vanilla` (o porte, um `VanillaPort` de `src/catalog/types.ts` que recebe os parâmetros e o tempo já calculado e devolve `{ html, css, js }`), sai o porte (`native`, página de exemplo com as opções no topo do `.js`); com `element` e `spec`, o CSS gerado (`generated`); com `css`, a página do próprio CSS (`native`); o resto fica indisponível.

## Portabilidade (calculada, nunca escrita à mão)

| Classe | Quando |
| --- | --- |
| Portátil | não precisa de nada além dos arquivos (Kit HTML, CSS com marcação) |
| Portátil com dependências | pacotes npm declarados + Tailwind 4 + `thoth-theme.css` (componentes React) |
| Adaptável | usa fotos de exemplo (`/fotos/…`, `/kit/assets/…`) ou precisa de marcação/valores do projeto |
| Não portátil | algum import relativo não tem arquivo; não deveria acontecer |

As fotos são detectadas em caminhos literais (`'/fotos/viagens/gramado.webp'`), em prefixos guardados em constantes e em auxiliares de uma linha (`assetUrls` em `graph.ts`). Caminho montado de outro jeito não vai para o `.zip` e a validação acusa 404.

## O tema exportado (`thoth-theme.css`)

`theme.ts` junta `brand/tokens/*.css` e `src/styles/catalog.css`, sem os `--color-*: initial` do app (o tema acrescenta cores sem apagar as do projeto de destino). Escalas que o Tailwind também tem (`text-sm`, `rounded-lg`, `shadow-md`, `font-sans`) passam a valer como no THOTH. Consequências:

- Toda classe usada por um componente precisa ser gerada fora do THOTH: utilitário, variante ou keyframes novo vai em `src/styles/catalog.css`. A validação compara as classes que o THOTH gera com as do projeto exportado ("Classes que o THOTH gera e o projeto exportado não").
- Valores arbitrários com `var(--…)` funcionam porque os tokens vão no tema.

## Equivalentes do Kit HTML (`counterparts.ts`)

A única tabela feita à mão (a decisão 0027 acrescenta `static-policy.ts`, quando a etapa 7 chegar). Ligue um componente (`componentToKit`) ou uma tela (`layoutToKit`) a um item do Kit só quando o item cobre o comportamento principal; escreva em `note` o que muda além do visual e dos nomes de opção. Par parcial fica de fora. As funções `reactForKit` e `layoutsForKit` fazem o caminho inverso automaticamente.

## Markdown para IA

Cada categoria cai num perfil em `markdown.ts`: `COMPONENT_PROFILE` (por categoria de componente), `KIT_GROUP_PROFILE` (por grupo do Kit) e `KIT_ID_PROFILE` (exceções por id). Os dois primeiros são tipados pelos ids de `componentCategories` e `kitGroups`: categoria ou grupo novo sem perfil falha no `tsc`. Campo novo numa definição também: `MARKDOWN_FIELDS` diz, para cada campo, se o Markdown o lê ou o ignora, e precisa da decisão. O texto lê as cores das classes do código, as variações, os estados, as notas de acessibilidade e o guia do Kit, então metadados bons geram especificações boas.

## Dependências

Detectadas dos imports reais (`src/lib/code/dependencies.ts`, `graph.ts`), nunca digitadas por peça. A exportação sempre declara `react` e `react-dom`; componentes React declaram `tailwindcss` e `@tailwindcss/vite` 4 e o `thoth-theme.css`; Geist é opcional.

Um pacote npm novo num arquivo do catálogo exige, além da aprovação do usuário:

1. `package.json` (instalado com o gerenciador do projeto);
2. versão em `KNOWN_VERSIONS` (`src/lib/code/dependencies.ts`): é a que a exportação declara e a que o editor busca no esm.sh;
3. motivo em `PACKAGE_REASON` (`src/features/export/build.ts`);
4. o porquê no README, na seção que lista as tecnologias;
5. `check:exports` passando (a checagem `deps` falha se um import não estiver declarado).

Prefira sempre implementar com o que já existe: o projeto não tem bibliotecas de componentes, gráficos ou estado por decisão.

## Validação fora do THOTH

| Onde | Como | Observações |
| --- | --- | --- |
| Script | `node scripts/check-exports.mjs --only=component:<id>` (também `kit:`, `animation:`, `layout:`; vários separados por vírgula; `--formats=react,html`) | projeto limpo por exportação: arquivos, imports, dependências, classes, `tsc --noEmit` estrito, `vite build`, Chrome (render, console, cliques, a11y, 375 px; nas animações, `reducedMotion`: com a preferência ligada, nenhuma animação de `transform` rodando 500 ms depois de carregar; no HTML, `isolation`: sem React e sem recurso externo). Localmente, use `--no-write` (só confere); `--stale` valida só as peças cujo código mudou desde a última validação. Primeira execução instala pacotes numa pasta temporária (precisa de internet). |
| Página | botão "Validar agora" no painel de código | roda a exportação no sandbox do editor (sucrase, sem checar tipos); não grava nada |
| GitHub Actions | `.github/workflows/exports.yml`, depois de cada push na `main` | `npm run verify` e `check-exports --stale`; grava o `report.json` num commit "chore(export): valida as peças alteradas" quando algo mudou |

Status: **Aprovado** (portátil e sem falhas), **Aprovado com dependências** (sem falhas, com dependências declaradas) ou **Com problemas** (cada problema com motivo e como resolver). Cada resultado guarda a impressão digital do código validado (`src/features/export/fingerprint.ts`). Peça alterada depois disso aparece como **Validação desatualizada** no painel e no `check:catalog` até o GitHub validar de novo, sozinho, depois do push.

## Limitações conhecidas (não prometa o contrário)

- HTML de componente React hoje só existe pelo equivalente do Kit; HTML nativo no THOTH e estático estão previstos na decisão 0027 (etapas 6 e 7), não prometa antes de existirem. Para os demais, o caminho é o Markdown para IA.
- Animação em Motion sai em HTML só pelo porte (`vanilla/`) ou pelo CSS gerado do `fromSpec`; sem um dos dois, só React. Trecho que usa estado de fora não vira componente.
- Estático não é HTML completo: não leva comportamento.
- Componentes React exportados precisam de Tailwind CSS 4 e do `thoth-theme.css`.
- Rodar React no editor e em "Validar agora" precisa de internet (esm.sh e jsDelivr).
