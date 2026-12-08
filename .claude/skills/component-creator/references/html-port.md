# HTML nativo de um componente (porte à mão)

Degrau 2 do passo 6 da skill (decisão 0027): o componente não tem equivalente no Orthos UI e o comportamento é a peça. O HTML nasce no THOTH, como um porte à mão do TSX.

## Onde e como é achado
- **Arquivo:** `src/catalog/components/<id>/html.ts`, com `export default` de uma função `VanillaPort` (`~/catalog/types`, o mesmo contrato dos portes de animação).
- **Pasta = id do componente**, mesmo quando a definição mora em outra pasta: `copy-button/html.ts` e `split-button/html.ts` ficam ao lado de `button/` e `button-group/`.
- **Sem registro:** `src/features/export/html-ports.ts` acha os portes por `import.meta.glob('../../catalog/components/*/html.ts')` e só os carrega quando alguém exporta a peça. Não há lista para editar. Vários agentes podem escrever portes ao mesmo tempo.
- **Saída da fila automática:** com o arquivo no lugar, `componentHtml` usa o porte antes de tudo (relação `native`, portabilidade `portable`) e `pendingNativeQueue()` deixa de listar o id. A linha `native` de `static-policy.ts` fica como registro do motivo: não a apague nem a edite.
- **Regras puras e testes:** `html-port-policy.ts` (`portIdFromPath`, `htmlPlan`, `nativeQueue`) e `html-port-policy.test.ts`. O teste também roda cada porte e confere o contrato abaixo.

## O contrato
```ts
import type { VanillaPort } from '../../types'
const port: VanillaPort = (p, t) => ({ html, css, js })
export default port
```
- **`p`:** as props da página (os controles do painel), mais `duration`, `delay` e `easing` (o ritmo das transições do THOTH, `COMPONENT_TIMING`). Leia cada prop com padrão e validação (`p.size === 'sm' ? 'sm' : 'md'`): a função também roda com `{}` no teste.
- **`html`:** o que vai no `<body>` da página de exemplo, igual à `Preview` da definição (o mesmo conteúdo de exemplo, as fotos de `public/fotos` pelo caminho `/fotos/…`, que a exportação põe no .zip).
- **`css`:** a folha da peça. A exportação acrescenta no topo os tokens usados, nos dois temas.
- **`js`:** JavaScript puro, sem biblioteca.

## Regras do CSS
- **Cores só pelos tokens `--color-*`**: `var(--color-surface)`, `var(--color-fg-muted)` e, para transparência, `color-mix(in srgb, var(--color-primary) 20%, transparent)`. Nada de hexadecimal nem `rgb()` (o teste reprova). O resto (tamanhos, raios, fontes) vai em valores literais, iguais aos do React (`h-control-md` = 32px, `rounded-md` = 12px, `rounded-lg` = 14px).
- **Temas:** `portTokens()` (build.ts) põe `:root, [data-theme='dark']` (escuro, o padrão), `[data-theme='light']` e `@media (prefers-color-scheme: light) { :root:not([data-theme]) … }`. O porte não escreve tema nenhum.
- **Classes com o prefixo da peça** (`.split__menu`, `.rating__star`), para não colidir com o projeto de quem copia. O exemplo em volta (cartão, legenda) leva outro prefixo (`.sa-card`, `.rz-demo`).
- **Movimento reduzido:** todo porte tem `@media (prefers-reduced-motion: reduce)` zerando transições e animações. O que é a própria interação (rolar, arrastar) continua.
- **Foco visível:** `outline: 2px solid var(--color-ring)`, como no React.

## Regras do JavaScript
- **Começa com um comentário de uma linha e fica num escopo próprio:** `// O que faz (sem biblioteca).` seguido de `(() => { … })()`. Dois portes na mesma página não colidem.
- **`const options = { … }` no topo**, com o que quem usa troca: tempos, textos e ganchos (`onChange`, `onSelect`).
- **Ativado por atributos `data-`:** `document.querySelectorAll('[data-<peça>]').forEach(init)`. Cada exemplar guarda o próprio estado (no fechamento da função `init` ou em `data-*`), então vários na mesma página funcionam.
- **Ids gerados pelo script** (`'rating-label-' + ++uid`) para `aria-controls`, `aria-labelledby` e `aria-describedby`. A marcação de exemplo não traz ids fixos: copiá-la duas vezes não duplica id.
- **Sem `innerHTML` com texto de quem usa.** Para texto, use `textContent`. Na marcação gerada em TS, passe o texto por `escapeHtml` (`animations/vanilla/html-text.ts`).
- **Ícones:** `iconSvg(Icone, 'classe', espessura)` (`animations/vanilla/icon-svg.ts`), o mesmo desenho do Hugeicons, sem a biblioteca.

## Acessibilidade equivalente
Leia o TSX e reproduza papéis, teclado, foco e avisos, não só o visual:
- os mesmos `role` e `aria-*` (`radiogroup` e `radio` com `aria-checked`, `separator` com `aria-valuenow` e `aria-valuetext`, botão de menu com `aria-haspopup`, `aria-expanded` e `aria-controls` só aberto);
- o mesmo teclado (setas, Home, End, Enter, Esc, Tab, letras), a mesma parada de Tab (tabindex móvel) e para onde o foco volta;
- as mesmas regiões `aria-live` e as mesmas frases;
- `inert` onde o React usa `inert`, `disabled` ou `aria-disabled` onde o React usa.

## Validação (só chame de pronto com evidência)
1. `node --import ./scripts/lib/register-ts.mjs --test src/features/export/html-port-policy.test.ts`.
2. `node scripts/check-exports.mjs --only=component:<ids> --formats=html` (grava o `report.json`).
3. Comportamento em Chrome sem janela (`scripts/lib/chrome.mjs`): pelo teclado, com dois exemplares na página, com `prefers-reduced-motion: reduce` e nos dois temas.
4. `npm run verify`, `npm run catalog:index` (atualiza `html-relations.json`) e `npm run export:coverage`.

## Exemplos prontos
Lote 1: `copy-button`, `split-button`, `rating`, `checkbox-group`, `mask-input`, `editable`, `scroll-area` e `resizable`. O mais curto é `copy-button`. Para menu em popover, veja `split-button`. Para separador arrastável com teclado, `resizable`. Para formulário com validação, `mask-input`.
