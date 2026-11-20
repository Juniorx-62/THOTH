# Acessibilidade e responsividade

Base: `docs/CONVENTIONS.md` (seção Acessibilidade) e `docs/ARCHITECTURE.md` (Movimento e acessibilidade). Uma peça nova deve sair sem pontos na verificação automática e funcionar só com teclado.

## Regras

- **Nome acessível em todo controle.** Texto visível, `aria-label` ou `aria-labelledby`. Botão só de ícone: `aria-label` e, no desktop, `Tooltip`.
- **Campos com rótulo** (`<label for>` ou `aria-label`); placeholder não é rótulo. Erro = texto + ícone + `aria-invalid` + `aria-describedby`, nunca só cor.
- **Teclado conforme o WAI-ARIA APG**: setas em tabs, menus, listbox, radio, slider e grades; Home e End; Esc fecha flutuantes e devolve o foco para quem abriu. Ordem do Tab = ordem visual; nada de `tabindex` positivo.
- **Foco visível**: o anel vem da base (`:focus-visible` com `--color-ring`) ou de `focus-visible:outline-2 focus-visible:outline-ring`. Nunca `outline: none` sem substituto.
- **Sobreposições** com `<dialog>` nativo (foco preso, fundo inerte, Esc). Abra com `openDialog` de `components/_shared/focus.ts`. Camadas flutuantes vão para `portalTarget()` (dentro do diálogo aberto ou no `<body>`).
- **Conteúdo escondido** fica fora do foco e do leitor de tela: `hidden` ou `inert` (veja as faixas fechadas de `ImageAccordion.tsx`). `aria-hidden` nunca envolve algo focável.
- **Contraste AA.** Confira combinações novas no Sistema de design (`/design-system`), nos dois temas.
- **Gráficos SVG** têm título e uma tabela oculta com os dados.
- **Imagens** com `alt` que diz o conteúdo; decorativa com `alt=""`. `role="img"` precisa de nome.
- **Mudanças anunciadas** com `aria-live` só quando o valor muda de fato (não a cada quadro de animação; veja as notas de `compare-slider`).
- **ids únicos por instância** com `useId()`: a mesma peça aparece várias vezes na mesma página (cartões, variações, estados).

## Padrões já implementados (copie o comportamento, não reinvente)

| Padrão | Onde ver |
| --- | --- |
| Diálogo e diálogo de alerta | `dialog/Dialog.tsx`, `confirm/Confirm.tsx` |
| Menu e menu de contexto | `dropdown-menu/DropdownMenu.tsx`, `context-menu/ContextMenu.tsx` |
| Combobox e listbox | `combobox/Combobox.tsx`, `select/Select.tsx` |
| Abas e acordeão | `tabs/Tabs.tsx`, `accordion/Accordion.tsx` |
| Controle deslizante | `slider/Slider.tsx`, divisor de `compare-slider/CompareSlider.tsx` |
| Árvore | `tree-view/TreeView.tsx` |
| Dica e balão | `tooltip/Tooltip.tsx`, `popover/Popover.tsx` |

## Movimento reduzido: três camadas

1. **CSS do app**: com `data-motion="reduce"` no `<html>`, `src/styles/app.css` zera durações de `animation` e `transition`, exceto dentro de `[data-allow-motion]` (as demos de animação depois de Reproduzir). Isso não chega ao código exportado nem para animações em JavaScript.
2. **Motion no THOTH**: `PreferencesProvider` (`src/components/app/preferences.tsx`) monta `<MotionConfig reducedMotion={reduced ? 'always' : 'never'}>`. Dentro do componente, `useReducedMotionConfig()` diz se deve reduzir. Todo movimento feito em JavaScript (molas, `requestAnimationFrame`, passeios automáticos) precisa consultar isso.
3. **Código exportado**: o padrão do Motion é `reducedMotion: "never"`. Sem um `MotionConfig`, `useReducedMotionConfig()` devolve `false` e as animações declarativas (`animate`, `initial`, `exit`) não reduzem nada. Por isso o `main.tsx` do projeto exportado (montado em `src/features/export/project.ts`) envolve o app em `<MotionConfig reducedMotion="user">` sempre que o código usa `motion` (desde 17/11/2026, item S-10 da auditoria de elementos): no `.zip`, o hook e as animações declarativas seguem a preferência do sistema. Quem copia só o arquivo do componente para um projeto próprio precisa desse invólucro: diga isso nas notas de acessibilidade. Não troque o hook por `useReducedMotion()` dentro do componente: no THOTH, a escolha "movimento completo" das Configurações deixaria de valer. CSS: `@media (prefers-reduced-motion: reduce)` ou variantes `motion-reduce:` / `motion-safe:`.

Nada essencial depende de animação: com movimento reduzido, a peça chega ao mesmo estado final, sem o percurso.

## Responsividade

- Sem rolagem lateral em 375 px (é o que `check:pages` e `check:exports` medem). Larguras fixas vêm com `max-w-full`; textos longos quebram (`min-w-0`, `break-words`).
- Componentes: responda ao espaço que eles têm, não à janela, quando a peça pode morar numa coluna estreita (container queries `@container` + `@md:` etc.).
- Telas (modelos de tela): só container queries. A moldura mostra 1280, 768 e 375 px reais.
- Toque: alvos confortáveis (alturas de controle `h-control-*`), nada que só funcione com o mouse em cima; o que abre com o mouse também abre com toque e com foco. Arrastar sempre tem alternativa pelo teclado.
- Campos de texto com `pointer-coarse:text-base`.

## Verificação automática da prévia

`src/features/library/a11y-check.ts` (função `auditElement`) roda na prévia de cada componente e na validação das exportações. Ela aponta:

| Regra | Severidade |
| --- | --- |
| Controle sem nome (botões, links, papéis interativos) | erro |
| Campo sem rótulo (só placeholder vira aviso) | erro ou aviso |
| Imagem sem `alt`; `role="img"` sem nome | erro |
| Foco escondido dentro de `aria-hidden` | erro |
| `tabindex` positivo | aviso |
| `id` repetido | erro |
| `<button>` sem `type` dentro de `<form>` | aviso |

Ela não mede contraste, ordem de leitura nem funcionamento com leitor de tela. Zero pontos é o mínimo, não a prova: teste também o teclado e os temas. A mesma função pode ser chamada no navegador durante o desenvolvimento para telas e animações (receita em `.claude/skills/thoth-standards/references/verification.md`).
