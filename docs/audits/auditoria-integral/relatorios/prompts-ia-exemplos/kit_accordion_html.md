# Implementar componente: Acordeão (Accordion)

> Especificação gerada pelo THOTH em 25/11/2026, a partir do código-fonte do recurso. Tecnologia de destino: HTML, CSS e JavaScript puro.

## Objetivo

Perguntas frequentes com abertura suave de altura automática.

Tipo: navegação, do Kit HTML do THOTH (biblioteca Orthos UI, grupo “Navegação”). O resultado esperado é o mesmo componente, com o mesmo comportamento e acessibilidade.

## Contexto visual

Tema claro por padrão, com escuro pelo sistema ou por data-theme="dark"; cantos de 8 a 18 px, bordas finas, sombras suaves e fonte Geist/Inter (ou a do sistema).

Tokens principais do componente:

| Token | Valor (tema claro) |
|---|---|
| `--ac-accent` | #3b5bfd |
| `--ac-r-sm` | 8px |
| `--ac-r-full` | 999px |
| `--ac-border` | #e6e6e3 |
| `--ac-text` | #0b0b0c |
| `--ac-text-3` | #6b6c72 |
| `--ac-text-2` | #55565b |

## Tecnologia de destino

HTML, CSS e JavaScript puro.

Há uma implementação pronta nesta tecnologia (abaixo). Portabilidade: Portátil.

## Comportamento esperado

Quando usar:
- Perguntas frequentes e conteúdo opcional.

Quando evitar:
- Conteúdo que quase todos precisam ler.

Boas práticas:
- Títulos que respondem “o que tem aqui”.

O comportamento é ativado por atributos data-ac (veja a API) e pelo JavaScript do componente.

Requisitos de navegação:

- Item atual marcado com aria-current (navegação) ou aria-selected (abas), além do destaque visual.
- Widgets compostos (abas, menus, árvores) têm um só ponto de Tab e setas entre os itens (roving tabindex), com Home e End.
- Partes que abrem e fecham usam aria-expanded e aria-controls no botão.
- Diga o que acontece quando não cabe: rolagem lateral, itens recolhidos em “mais” ou menu.

## Propriedades

| Propriedade | Tipo | Padrão | Descrição |
|---|---|---|---|
| `data-ac="accordion"` | container | — | Ativa; cada .ac-accordion__item tem __trigger (botão) e __panel com um <div> dentro |
| `data-type="multiple"` | atributo | single | Permite vários abertos |
| `.is-open` | classe | — | Item aberto (inicial e atual) |

## Responsividade

Diga como fica em 375 px: itens recolhidos, rolagem lateral ou menu.

## Acessibilidade

- Botões com aria-expanded e aria-controls.
- Painéis com role="region" ligados ao botão por aria-labelledby.

## Dependências

- `accordion.css`: Tokens --ac-*, base .ac e as regras deste componente (recorte de orthos.css).
- `accordion.js`: Comportamento (recorte de orthos.js): ativa os elementos com data-ac.

## Referência de implementação

Código pronto em HTML, CSS e JavaScript puro. Os caminhos indicam a estrutura de pastas esperada.

### `accordion.html` (HTML)

```html
<div class="ac-accordion" data-ac="accordion" style="width:min(480px,100%)">
  <div class="ac-accordion__item is-open"><button class="ac-accordion__trigger" type="button">Posso cancelar quando quiser?<svg class="ac-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.001 5.00003V19.002"/><path d="M19.002 12.002L4.99998 12.002"/></svg></button><div class="ac-accordion__panel"><div><p>Sim. O cancelamento vale no fim do ciclo e você mantém o acesso até lá.</p></div></div></div>
  <div class="ac-accordion__item"><button class="ac-accordion__trigger" type="button">Há desconto anual?<svg class="ac-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.001 5.00003V19.002"/><path d="M19.002 12.002L4.99998 12.002"/></svg></button><div class="ac-accordion__panel"><div><p>O plano anual sai 20% mais barato que doze meses no mensal.</p></div></div></div>
  <div class="ac-accordion__item"><button class="ac-accordion__trigger" type="button">Meus dados ficam no Brasil?<svg class="ac-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.001 5.00003V19.002"/><path d="M19.002 12.002L4.99998 12.002"/></svg></button><div class="ac-accordion__panel"><div><p>Sim, em data centers em São Paulo, com backup diário.</p></div></div></div>
</div>
```

### `accordion.css` (CSS isolado)

```css
:root { --ac-font: "Geist", "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; --ac-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; /* escala de texto: 12px é o mínimo para qualquer texto; 16px nos campos em telas de toque (com menos que isso o Safari do iPhone dá zoom na página ao focar o campo) */ --ac-fs-xs: 12px; --ac-fs-sm: 13px; --ac-fs-base: 14px; --ac-fs-md: 15px; --ac-fs-lg: 17px; --ac-fs-xl: 20px; --ac-fs-2xl: 22px; --ac-fs-3xl: 28px; --ac-fs-touch: 16px; --ac-bg: #fbfbfa; --ac-surface: #ffffff; --ac-surface-2: #f4f4f2; --ac-surface-3: #ebebe8; --ac-border: #e6e6e3; --ac-border-strong: #d4d4d0; /* borda de campo: 3:1 contra o fundo (WCAG 1.4.11); as outras bordas continuam suaves */ --ac-border-input: #8e8f95; --ac-text: #0b0b0c; --ac-text-2: #55565b; --ac-text-3: #6b6c72; --ac-primary: #0b0b0c; --ac-primary-text: #fafafa; --ac-accent: #3b5bfd; --ac-ring: color-mix(in oklab, var(--ac-accent) 80%, transparent); --ac-success: #0f7a41; --ac-warning: #965a00; --ac-danger: #c4261b; --ac-success-bg: #e8f6ee; --ac-warning-bg: #fdf3e1; --ac-danger-bg: #fdecea; --ac-r-sm: 8px; --ac-r: 12px; --ac-r-lg: 18px; --ac-r-full: 999px; --ac-shadow-sm: 0 1px 2px rgb(10 10 12 / .06); --ac-shadow: 0 1px 2px rgb(10 10 12 / .05), 0 6px 20px -6px rgb(10 10 12 / .12); --ac-shadow-lg: 0 2px 6px rgb(10 10 12 / .06), 0 24px 60px -12px rgb(10 10 12 / .25); --ac-ease: cubic-bezier(.22, 1, .36, 1); --ac-ease-spring: cubic-bezier(.34, 1.56, .64, 1); --ac-dur: .22s; /* escala de movimento (pesquisa 2026: 150–200 ms na interface, 300–400 ms em sobreposições) */ --ac-dur-fast: 150ms; --ac-dur-base: 200ms; --ac-dur-slow: 320ms; --ac-dur-overlay: 400ms; --ac-ease-standard: cubic-bezier(.4, 0, .2, 1); --ac-ease-out: cubic-bezier(.23, 1, .32, 1); /* forma: o botão continua pílula por padrão; troque para var(--ac-r-sm) para cantos de 8px */ --ac-btn-radius: var(--ac-r-full); --ac-target-min: 24px; --ac-on-accent: #fff; --ac-on-danger: #fff; --ac-on-success: #fff; --ac-on-warning: #fff; }
:root { color-scheme: light dark; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
:root[data-theme="light"] { color-scheme: only light; }
:root[data-theme="dark"] { color-scheme: dark; }
:root[data-theme="dark"] { --ac-bg: #0a0a0b; --ac-surface: #121214; --ac-surface-2: #19191c; --ac-surface-3: #222226; --ac-border: #232327; --ac-border-strong: #33333a; --ac-border-input: #6b6b73; --ac-text: #f4f4f5; --ac-text-2: #a6a7ad; --ac-text-3: #8b8c93; --ac-primary: #f4f4f5; --ac-primary-text: #0b0b0c; --ac-accent: #7b93ff; --ac-success: #4ad08a; --ac-warning: #f2b54a; --ac-danger: #ff6b5e; --ac-success-bg: #11281b; --ac-warning-bg: #2c2210; --ac-danger-bg: #2f1411; --ac-on-accent: #0b0b0c; --ac-on-danger: #0b0b0c; --ac-on-success: #0b0b0c; --ac-on-warning: #0b0b0c; --ac-shadow-sm: 0 1px 2px rgb(0 0 0 / .4); --ac-shadow: 0 1px 2px rgb(0 0 0 / .4), 0 8px 24px -8px rgb(0 0 0 / .6); --ac-shadow-lg: 0 2px 6px rgb(0 0 0 / .4), 0 30px 70px -12px rgb(0 0 0 / .8); }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { --ac-bg: #0a0a0b; --ac-surface: #121214; --ac-surface-2: #19191c; --ac-surface-3: #222226; --ac-border: #232327; --ac-border-strong: #33333a; --ac-border-input: #6b6b73; --ac-text: #f4f4f5; --ac-text-2: #a6a7ad; --ac-text-3: #8b8c93; --ac-primary: #f4f4f5; --ac-primary-text: #0b0b0c; --ac-accent: #7b93ff; --ac-success: #4ad08a; --ac-warning: #f2b54a; --ac-danger: #ff6b5e; --ac-success-bg: #11281b; --ac-warning-bg: #2c2210; --ac-danger-bg: #2f1411; --ac-on-accent: #0b0b0c; --ac-on-danger: #0b0b0c; --ac-on-success: #0b0b0c; --ac-on-warning: #0b0b0c; --ac-shadow-sm: 0 1px 2px rgb(0 0 0 / .4); --ac-shadow: 0 1px 2px rgb(0 0 0 / .4), 0 8px 24px -8px rgb(0 0 0 / .6); --ac-shadow-lg: 0 2px 6px rgb(0 0 0 / .4), 0 30px 70px -12px rgb(0 0 0 / .8); }
}
.ac, .ac * { box-sizing: border-box; }
.ac, .ac *, [class^="ac-"], [class*=" ac-"] { -webkit-tap-highlight-color: transparent; }
.ac-icon { width: 16px; height: 16px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.ac-accordion { border-top: 1px solid var(--ac-border); font-family: var(--ac-font); }
.ac-accordion__item { border-bottom: 1px solid var(--ac-border); }
.ac-accordion__trigger { display: flex; width: 100%; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 2px; border: 0; background: none; color: var(--ac-text); font: 500 var(--ac-fs-md) var(--ac-font); text-align: left; cursor: pointer; }
.ac-accordion__trigger .ac-icon { transition: transform .3s var(--ac-ease); color: var(--ac-text-3); }
.ac-accordion__trigger[aria-expanded="true"] .ac-icon { transform: rotate(45deg); }
.ac-accordion__trigger:focus-visible { outline: none; box-shadow: inset 0 0 0 2px var(--ac-ring); border-radius: 6px; }
.ac-accordion__panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .35s var(--ac-ease); }
.ac-accordion__panel > div { overflow: hidden; color: var(--ac-text-2); font-size: var(--ac-fs-base); line-height: 1.6; }
.ac-accordion__panel > div > p { margin: 0 0 16px; }
.ac-accordion__item.is-open .ac-accordion__panel { grid-template-rows: 1fr; }
@supports (color: oklch(0 0 0)) {
  :root { --ac-accent: oklch(55.6% .23 268); --ac-success: oklch(48% .12 154); --ac-warning: oklch(51% .12 66); --ac-danger: oklch(52% .2 28); }
  :root[data-theme="dark"] { --ac-accent: oklch(71% .15 271); --ac-success: oklch(78% .15 154); --ac-warning: oklch(81% .13 78); --ac-danger: oklch(71% .17 29); }
}
@media (prefers-color-scheme: dark) {
  @supports (color: oklch(0 0 0)) {
    :root:not([data-theme="light"]) { --ac-accent: oklch(71% .15 271); --ac-success: oklch(78% .15 154); --ac-warning: oklch(81% .13 78); --ac-danger: oklch(71% .17 29); }
  }
}
@media (prefers-reduced-motion: reduce) {
  .ac, .ac *, .ac *::before, .ac *::after, [class^="ac-"], [class*=" ac-"], [class^="ac-"]::before, [class*=" ac-"]::before, [class^="ac-"]::after, [class*=" ac-"]::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
}
```

### `accordion.js` (JS isolado)

```js
(function (global) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let uid = 0; const id = p => `${p}-${++uid}`;
  /* ---------------- componentes ---------------- */
  const C = {};
  C.accordion = el => {
    const single = el.dataset.type !== 'multiple';
    $$('.ac-accordion__item', el).forEach(item => {
      const tr = $('.ac-accordion__trigger', item), pn = $('.ac-accordion__panel', item);
      pn.id = pn.id || id('acc'); tr.setAttribute('aria-controls', pn.id); tr.setAttribute('aria-expanded', item.classList.contains('is-open'));
      pn.setAttribute('role', 'region'); pn.setAttribute('aria-labelledby', tr.id = tr.id || id('acct'));
      tr.addEventListener('click', () => {
        const on = !item.classList.contains('is-open');
        if (single) $$('.ac-accordion__item.is-open', el).forEach(o => { o.classList.remove('is-open'); $('.ac-accordion__trigger', o).setAttribute('aria-expanded', 'false'); });
        item.classList.toggle('is-open', on); tr.setAttribute('aria-expanded', on);
      });
    });
  };
  /* ---------------- init ---------------- */
  function init(root = document) {
    const els = $$('[data-ac]', root); if (root.matches && root.matches('[data-ac]')) els.unshift(root);
    els.forEach(el => {
      el.dataset.ac.split(/\s+/).forEach(name => {
        if (!C[name]) return; const flag = 'acInit' + name.replace(/-./g, m => m[1].toUpperCase());
        if (el.dataset[flag]) return; el.dataset[flag] = '1';
        try { C[name](el); } catch (err) { console.error('[Orthos] falha ao iniciar', name, err); }
      });
    });
  }
  if (global.Orthos) console.warn('[Orthos] já existe um Orthos nesta página. Recortes de componentes diferentes não foram feitos para conviver: para usar vários, inclua orthos.css e orthos.js inteiros.');
  global.Orthos = { init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init()); else init();
})(window);
```

## Instruções de implementação

Implemente esse recurso no projeto atual, respeitando sua arquitetura, identidade visual, tecnologias e convenções existentes.

1. Antes de implementar, analise a estrutura do projeto de destino: framework, pasta de componentes, sistema de estilos (Tailwind, CSS Modules, CSS puro…), tokens de cor e tipografia, ícones e convenções de nome.
2. Crie a implementação com HTML semântico, CSS próprio com classes prefixadas (para não colidir com o resto da página) e JavaScript puro só onde houver comportamento. Não use React nem dependa de bibliotecas que o projeto não tem.
3. Reproduza o comportamento, os estados e a acessibilidade descritos acima. Quando algo não for possível na tecnologia de destino, diga o que ficou diferente.
4. Não faça refatorações desnecessárias e não altere funcionalidades que não estejam relacionadas à tarefa.
5. Valide a implementação em execução real: teclado, leitor de tela (nomes e anúncios), 375 px e 1280 px de largura, tema claro e escuro (se o projeto tiver) e o console sem erros.

## Critérios de aceite

- Funciona com as variações e os estados descritos, com os dados reais do projeto.
- Item atual marcado com aria-current (navegação) ou aria-selected (abas), além do destaque visual.
- Widgets compostos (abas, menus, árvores) têm um só ponto de Tab e setas entre os itens (roving tabindex), com Home e End.
- Sem erros no console; sem rolagem lateral em 375 px.
- Usa as convenções, os tokens e as dependências que o projeto já tem.
