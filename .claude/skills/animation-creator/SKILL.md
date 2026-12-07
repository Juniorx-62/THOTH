---
name: animation-creator
description: Cria ou ajusta animações do laboratório de Animações do THOTH (src/catalog/animations) - entrada, saída, passar o mouse, clique, carregamento, troca de página, texto, rolagem, microinterações, 3D e fundos - em Motion para React ou CSS puro, com parâmetros ao vivo (duração, atraso, curva, mola e controles próprios), reprodução, código exportável que acompanha os ajustes e respeito ao movimento reduzido. Use quando pedirem uma animação, transição, microinteração ou efeito novo, quando quiserem transformar o movimento de um componente numa peça reutilizável do laboratório, ou ajustar a demo, os controles ou o código de uma animação existente.
argument-hint: "[efeito ou id da animação]"
---

# Criar ou ajustar uma animação

Leia antes `.claude/skills/thoth-standards/SKILL.md`, `.claude/skills/thoth-standards/references/accessibility.md` (movimento reduzido) e `.claude/skills/thoth-standards/references/export-and-dependencies.md` (tipos de código de animação e relações de cada formato). Modelos prontos para copiar estão em [references/definition-patterns.md](references/definition-patterns.md), nesta skill.

## 1. A animação precisa existir?

Movimento no THOTH é retorno, orientação ou continuidade, não enfeite (`brand/guidelines/visual-language.md`). Antes de criar, responda:

- **Que problema resolve?** Mostrar de onde algo veio, confirmar uma ação, indicar espera, guiar a atenção, explicar uma mudança de estado. Se a resposta for "fica bonito", proponha outra coisa ao usuário.
- **Já existe?** `rg -i "<termo>|<termo em inglês>" src/catalog/animations src/catalog/components` (nomes, descrições, tags e movimentos embutidos em componentes, como o tremor de erro em `otp-input/OtpInput.tsx`). Ajustar ou estender uma animação existente é melhor que duplicar; um movimento que já existe num componente pode virar a peça do laboratório a partir dele.
- **É do laboratório ou de um componente?** Por padrão, esta skill cria a peça do laboratório. Se o pedido é para um componente se mover num estado (um campo que treme no erro), pergunte se a pessoa quer a peça do laboratório, a mudança no componente (skill `component-creator`) ou as duas.
- **Onde vai ser usada?** Numa interface: até 400 ms, `emphasized` na entrada, `exit` na saída. Como demonstração de efeito (3D, fundos): pode ser mais longa, mas precisa pausar fora da tela e parar com movimento reduzido.

## 2. Escolha motor, gatilho e categoria

| Decisão | Opções | Como escolher |
| --- | --- | --- |
| `engine` | `css` ou `motion` | CSS quando keyframes bastam: sai em HTML e React e é portátil. Motion para molas, sequências, gestos, layout compartilhado e valores que seguem o ponteiro. |
| `trigger` | `timeline`, `hover`, `press`, `drag`, `scroll` | `timeline` toca sozinha e liga Reproduzir, Pausar, Reiniciar e Repetir. Os outros viram demos interativas (o cartão mostra a dica do gesto). Uma `timeline` que também reage ao ponteiro declara `gestures` (seção 3). |
| `category` | ids de `animationCategories` em `src/catalog/categories.ts` | entrada, saída, mouse, clique, carregamento, troca de página, texto, rolagem, microinterações, 3D, fundos |

**Regra da fonte única: a prévia executa exatamente o código que a pessoa copia.** Nunca escreva uma `Demo` e um `code` lado a lado: a definição recebe uma das fontes de `src/catalog/animations/source.tsx`, que gera os dois (seção 3). Decida também o **tipo de código** que `code(params)` vai devolver, porque ele define a exportação: módulo completo (React pronto), um único `<motion.x … />` só com literais (vira componente), CSS (HTML e React) ou trecho (sem exportação; evite, a menos que o efeito só faça sentido dentro de um componente).

**Regra dos dois formatos: toda animação nova sai em React e em HTML, ou diz por que não sai** (decisão 0027, `docs/DECISIONS/0027-toda-peca-em-react-e-html.md`). Escolha a fonte nesta ordem e só desça um degrau quando o de cima não der conta do efeito:

| Ordem | Fonte | Quando basta | HTML que sai (relação) |
| --- | --- | --- | --- |
| 1 | `fromCss` | `@keyframes`, `transition`, `:hover`, `:active` resolvem | a mesma página, nos dois formatos (`native`) |
| 2 | `fromSpec` | valores do Motion num elemento só (entrada, passar o mouse, clique), molas inclusive | CSS gerado do mesmo spec, a mola como `linear()` (`generated`) |
| 3 | `fromTimeline` | sequência simples de passos; **só se a fonte já existir** em `source.tsx` (é opcional na decisão: hoje não existe; não a invente nesta skill) | gerado (`generated`) |
| 4 | `fromFile` **mais** porte em `src/catalog/animations/vanilla/` | estado, ponteiro, tempo, rolagem | o porte à mão em HTML, CSS e JavaScript puro (`native`) |

- **O porte é obrigatório no degrau 4.** Sem ele a peça nasce sem HTML. No porte, prefira CSS, depois a Web Animations API (`element.animate`); só em último caso o `animate()` do motion embutido como arquivo, nunca por CDN (o check de isolamento reprova). Modelo em [references/definition-patterns.md](references/definition-patterns.md), seção G.
- **Exceção, a única:** 3D ou WebGL pesado (como `thoth-mascot`), em que um porte à mão seria outra peça. Fica só em React **com o motivo exposto**: um comentário `// Sem porte HTML: <motivo>` logo acima do `fromFile(…)` na definição e o mesmo motivo na entrega. Efeito difícil não é exceção: é porte demorado; pergunte ao usuário antes de deixar sem.

## 3. Escreva a definição

Num arquivo de `src/catalog/animations/definitions/` do mesmo tema (ou um novo, registrado), com `defineAnimation`:

- `id` em kebab-case, `name` e `description` em português (a descrição diz quando usar), `tags`, `addedAt` ISO.
- `defaults` sempre com `duration`, `delay` e `easing` (um id de `easings` em `runtime.ts`: `standard`, `emphasized`, `exit`, `in-out`, `back-out`, `linear`, `spring`), mais os parâmetros próprios. A página só oferece Duração entre 50 e 3000 ms; com `duration: 0` o controle some.
- `controls` só para os parâmetros próprios; a página acrescenta Duração, Atraso e Curva sozinha (`src/routes/animations/$animationId.tsx`): Atraso some em `hover` com Motion; Curva some quando `duration` é 0 num efeito Motion sem `supportsSpring`; `bounce` só aparece com a curva Mola.
- `cycle(params)` quando uma execução dura mais que `delay + duration` (cascatas, digitação); `continuous: true` para o que roda sem parar (carregadores e fundos já são tratados como contínuos pela categoria).
- **Regra do cartão: demo que reage ao mouse reage também no cartão da lista.** O cartão é um link e só entrega o mouse à demo quando ela declara um gesto: o `trigger` interativo ou, numa `timeline` que também reage ao ponteiro (desacelera ou pausa com o mouse em cima, se arrasta, tem itens que crescem ou que se clicam), `gestures` com tudo o que ela aceita, o primeiro dando a dica do cartão (`gestures: ['drag', 'hover']` em `path-marquee`, `['hover']` em `marquee`). Sem isso, a demo fica inerte sob o link do cartão e o mouse nunca chega nela. Regra completa em `docs/ADDING_CONTENT.md` ("Nova animação").
- **A fonte** (`src/catalog/animations/source.tsx`), uma só, espalhada na definição (`...fromCss(…)`), na ordem da seção 2:
  - `fromCss({ css: (p) => …, html: (p) => … })`: a prévia renderiza esse mesmo HTML com esse mesmo CSS, restrito a ela; o laboratório só acrescenta pausa e reinício. Cores por token com reserva (`var(--color-primary-emphasis, #3f63e6)`), para a prévia seguir o tema e o arquivo exportado funcionar sozinho. Inclua `@media (prefers-reduced-motion: reduce)` no CSS.
  - `fromSpec((p) => ({ keyframes | whileHover | whileTap, transition: toTransition(p), tag?, className? }), stage?)`: valores do Motion num elemento. A prévia toca o spec e o código imprime o mesmo `<motion.x … />` (vira componente na exportação); o HTML é gerado do mesmo spec (`spec-html.ts`). `stage` só põe o conteúdo e a moldura da prévia (`children`, `className`, `frameClassName`), nunca valores animados.
  - `fromTimeline`: use só se já existir em `source.tsx` (leia a assinatura lá); senão, pule para `fromFile`.
  - `fromFile({ source, Component, props: (p) => …, vanilla, stage?, Frame?, paused?, example? })`: efeito com estado, ponteiro ou tempo. `vanilla` é o porte (`src/catalog/animations/vanilla/<id>.ts`, um `VanillaPort` de `src/catalog/types.ts` que recebe os parâmetros e o tempo já calculado e devolve `{ html, css, js }`); falta dele só com a exceção da seção 2. O componente fica em `src/catalog/animations/interactive/<Nome>.tsx` (só importa pacotes), com cada propriedade padrão numa linha `  nome = valor,`; `source: lazySource(() => import('../interactive/<Nome>.tsx?raw'))` (nunca `?raw` estático). `props(p)` é o que a prévia passa **e** o que o código escreve como padrão; o `check:catalog` falha se o arquivo não tiver a linha de alguma. `stage` e `Frame` são só da prévia (classes de layout, área de rolagem). Contínuas recebem `paused` (o Pausar do laboratório); reiniciar remonta o componente. Componente com propriedade de repetição usa `loop` (o Repetir a liga); o que toca uma vez só vai dentro de `withRepeat(fromFile(…), (p) => duraçãoDaExecução)`, que remonta a prévia a cada ciclo e quando um ajuste muda, e o código copiado continua tocando uma vez.
- Todos os parâmetros que a página deixa mudar chegam à fonte. Duração, Atraso e Curva são acrescentados pela página: `toTransition(p)` no Motion (o código imprime o mesmo objeto) e `cssEasing(p.easing)`, `p.duration` e `p.delay` no CSS. Se o efeito precisa fixar um deles (um letreiro é sempre linear), diga isso na descrição e num comentário do código; o aviso do inspetor fica justificado.
- Módulo com propriedades obrigatórias: `example(params)` com o JSX que o renderiza.

## 4. A prévia

A prévia sai da fonte; o que cabe à definição é o palco:

- Gatilhos interativos (e `gestures`): a demo responde ao gesto de verdade e tem alternativa de teclado quando há controle. Armadilhas: `cssAnimation` grava `animation-play-state` no elemento, então uma pausa por classe precisa de `!` (`group-hover:[animation-play-state:paused]!`); cópias repetidas (letreiros) usam `aria-hidden` e `tabIndex={-1}` nos focáveis, nunca `inert`, que também tira o mouse e o clique.
- Sujeito neutro: `Specimen` (`src/catalog/animations/specimen.tsx`) ou conteúdo plausível em português; só tokens; cabe no cartão e em 375 px.
- Movimento reduzido: a regra CSS do app não para JavaScript; molas e `requestAnimationFrame` consultam `useReducedMotionConfig()`. O código exportado trata a preferência (`@media (prefers-reduced-motion: reduce)` no CSS; `useReducedMotion`/`MotionConfig` no Motion; `matchMedia('(prefers-reduced-motion: reduce)')` no JavaScript do porte, que não liga nada que se mova sozinho).
- SSR: nada de `window` na renderização; nada de sorteio ou hora na saída.

## 5. Registre

Acrescente ao array de um dos arquivos `src/catalog/animations/registry*.ts`: o principal (`registry.ts`) ou o lote do mesmo tema (hoje `registry-extra.ts` para efeitos e `registry-3d.ts` para 3D e ponteiro; outros lotes podem existir). Lote novo precisa ser espalhado no array de `registry.ts`. A ordem na lista segue as categorias; dentro da categoria, a ordem do registro.

## 6. Verifique de verdade

Mecânica em `.claude/skills/thoth-standards/references/verification.md`.

1. Tipos (`npm run verify`; só os tipos: `npm run typecheck`).
2. `node .claude/skills/thoth-standards/scripts/inspect-element.mjs animation:<id>`: zero erros, e nenhum aviso de "código não muda" ou de "Gestos no cartão" sem justificativa.
3. `/animations/<id>`: Reproduzir, Pausar, Reiniciar e Repetir funcionam (ou o gesto, nos interativos); cada ajuste muda a demo **e** o código; "Voltar ao padrão" volta; console limpo.
4. Movimento reduzido (`prefers-reduced-motion: reduce`): na lista, nenhum cartão toca sozinho; na página, uma demo `timeline` só toca depois de Reproduzir. Demos interativas (`hover`, `press`, `drag`, `scroll`) sempre se movem na página da animação, de propósito (`MotionConfig reducedMotion="never"` em `src/routes/animations/$animationId.tsx`): confira a preferência no cartão da lista e no código exportado (o componente consulta `useReducedMotionConfig()`/`useReducedMotion`, ou o CSS tem `@media (prefers-reduced-motion: reduce)`).
5. Lista `/animations?category=<categoria>`: o cartão toca ao aparecer, repete com o mouse em cima e para; com `cycle`/`continuous`, o ritmo está certo. Se a demo reage ao ponteiro, pare o mouse sobre o cartão e use o gesto: ela responde como na página dela, sem abrir a página, e a dica do canto nomeia o gesto.
6. Temas claro e escuro, 375 px sem rolagem lateral.
7. Exportação nos dois formatos: no painel, React e HTML disponíveis, com o selo de relação que a seção 2 previu (Nativo, Gerado); no porte, mude cada ajuste da página e confira que as opções no topo do `.js` acompanham. Depois `node scripts/check-exports.mjs --only=animation:<id> --formats=react,html --no-write` (o GitHub grava o `report.json` depois do push): os dois formatos Aprovados (ou Aprovados com dependências), inclusive a checagem `reducedMotion` (com a preferência ligada, nenhuma animação de `transform` rodando 500 ms depois de carregar) e a `isolation` do HTML. Peça da exceção: React aprovado e o HTML indisponível, com o motivo no comentário da definição.
8. Medida: `npm run export:coverage` antes e depois; a animação nova soma em "HTML completo" (ou aparece em `-- --faltando`, se for da exceção). O número vem do `report.json`, então só muda depois que a validação gravar o relatório; até lá, diga que a medida é a esperada, não a medida.

## 7. Entregue

Arquivos alterados, motor, gatilho, fonte (e o degrau da ordem em que parou, com o porquê), tipo de código, a relação de cada formato (ou o motivo de não haver HTML), evidências de cada verificação e o que ficou de fora. Nunca chame de HTML o que não é: porte é "nativo", spec é "gerado". Sem commit, push ou deploy sem pedido.
