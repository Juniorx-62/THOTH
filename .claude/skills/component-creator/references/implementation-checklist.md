# Lista de implementação de `<Nome>.tsx`

Cada item tem um motivo no código do THOTH. Regras gerais (imports, tokens, textos, acessibilidade) estão na skill `thoth-standards`; aqui fica o que é próprio de um componente.

## Arquivo

- [ ] Imports só de `react`, `react-dom` (portal), `@hugeicons/react`, `@hugeicons/core-free-icons`, `motion/react` e do catálogo por caminho relativo. Motivo: `src/catalog/sources.ts` mostra este arquivo, a exportação o leva para outro projeto e o editor o executa.
- [ ] `const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')` local.
- [ ] Export nomeado do componente e dos tipos públicos (`export interface NomeProps`, `export type NomeTone`). Comentários de documentação (`/** … */`) em inglês nas propriedades que não são óbvias: eles aparecem para quem copia.
- [ ] Constantes de comportamento nomeadas no topo (passos de teclado, tempos, limites), como `STEP`, `BIG_STEP` e `SWEEP_SECONDS` em `CompareSlider.tsx`.
- [ ] Nada que só a demonstração usa (dados de exemplo, SVG ilustrativo): isso fica em `definition.tsx`.

## API

- [ ] Valor controlado e não controlado: `value` + `defaultValue` + `onValueChange` (ou `checked`/`onCheckedChange`, `open`/`onOpenChange`).
- [ ] `className` aceito e aplicado por último no elemento raiz.
- [ ] Repasse de atributos nativos quando o componente embrulha um elemento nativo (`...props` tipado com `ButtonHTMLAttributes<HTMLButtonElement>` etc.), como em `Button.tsx`.
- [ ] Textos padrão em português e substituíveis (`aria-label`, rótulos, mensagens).
- [ ] Propriedades com nomes já usados no catálogo para o mesmo papel: `variant`, `size` (`sm`/`md`/`lg`), `tone`, `disabled`, `loading`, `label`, `description`, `orientation`, `side`/`align` (flutuantes).
- [ ] Sem propriedade que não muda nada.

## Visual

- [ ] Tokens de cor, superfície e borda; elevação conforme o nível (cartão `surface`, flutuante `surface-overlay` + `shadow-lg`).
- [ ] Alturas `h-control-sm/md/lg` (ou `size-control-*`) para controles; raio `rounded-md` em controles, `rounded-xl` em cartões e diálogos.
- [ ] Texto pela escala por papel; campos de texto com `pointer-coarse:text-base`; números com `tabular-nums`.
- [ ] Estados visíveis: hover, foco (`focus-visible:outline-2 focus-visible:outline-ring`), ativo, desativado (`disabled:opacity-50`), erro (`aria-invalid` + texto + ícone), carregando (`aria-busy`).
- [ ] Os dois temas funcionam sem código condicional; SVG com `fill-*`/`stroke-*` de token.
- [ ] Utilitário, variante ou keyframes novo foi para `src/styles/catalog.css`.

## Comportamento e acessibilidade

- [ ] Elemento nativo quando existe (`<button type="button">`, `<dialog>`, `<input>`, `<fieldset>` + `<legend>`).
- [ ] Padrão WAI-ARIA correspondente, com teclado completo. Copie o comportamento de um componente que já implementa o mesmo padrão (tabela em `.claude/skills/thoth-standards/references/accessibility.md`).
- [ ] Flutuantes com `useFloating`, `useDismiss` e `portalTarget` (`../_shared/floating`); diálogos com `openDialog` (`../_shared/focus`). Foco volta para quem abriu.
- [ ] Conteúdo escondido com `hidden`/`inert`; nada focável dentro de `aria-hidden`.
- [ ] ids com `useId()`; ligações `aria-controls`, `aria-labelledby`, `aria-describedby` corretas.
- [ ] Toque: o que abre com o mouse em cima também abre com toque e com foco; arrastar tem alternativa pelo teclado; no celular, arrastar na direção do componente não rouba a rolagem da página (`touch-action`).
- [ ] Anúncios com `aria-live` só quando o valor muda de fato.

## Movimento

- [ ] Transições curtas com `ease-emphasized` (entrada) e `ease-exit` (saída), até 400 ms.
- [ ] Movimento em JavaScript (Motion, molas, `requestAnimationFrame`) consulta `useReducedMotionConfig()` de `motion/react` e chega ao estado final sem o percurso. A regra CSS do app não para JavaScript.
- [ ] Fora do THOTH esse hook só segue o sistema se houver `<MotionConfig reducedMotion="user">` (o padrão do Motion é `"never"`, e o projeto exportado hoje não monta esse invólucro). Não troque por `useReducedMotion()` (quebraria a escolha "movimento completo" das Configurações); diga nas notas de `a11y` que o projeto de destino precisa do `MotionConfig`.
- [ ] Animação contínua pausa fora da tela (`IntersectionObserver`) e não roda com movimento reduzido.

## SSR e desempenho

- [ ] Nada de `window`, `document`, `matchMedia`, `localStorage` no topo do módulo ou na renderização; use efeitos.
- [ ] `useLayoutEffect` pelo padrão isomórfico (`typeof window === 'undefined' ? useEffect : useLayoutEffect`).
- [ ] Portal só com alvo (`portalTarget` devolve `null` no servidor).
- [ ] Renderização determinística: nada de data, hora ou sorteio na saída.
- [ ] Ouvintes, `ResizeObserver`, `IntersectionObserver`, temporizadores e quadros de animação desfeitos no retorno do efeito.
- [ ] Trabalho pesado (medições, listas grandes) fora da renderização; `useMemo` só onde mede diferença.

## Antes de dar por pronto

- [ ] `files` da definição lista este arquivo primeiro e todo arquivo do catálogo que ele importa.
- [ ] Nenhuma classe da paleta padrão do Tailwind, nenhum valor arbitrário de tipografia, nada acima de `text-4xl`.
- [ ] Nenhum travessão em texto da interface.
- [ ] O inspetor (`node .claude/skills/thoth-standards/scripts/inspect-element.mjs component:<id>`) sem erros e a verificação no navegador feita (passo 6 do `SKILL.md` desta skill).
