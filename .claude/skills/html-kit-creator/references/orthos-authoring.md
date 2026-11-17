# Escrever no Orthos UI (resumo prático)

**Todos os caminhos deste arquivo são relativos à pasta do Orthos UI** (nesta máquina, `C:\wamp64\www\Orthos-UI`), não ao THOTH.

Resumo de `docs/criando-componentes.md`, `docs/convencoes.md` e `docs/arquitetura.md` do projeto Orthos UI, conferido em 17/11/2026. Se algo aqui divergir de lá, vale o Orthos UI.

## Estrutura do projeto

```
src/orthos.css     tokens e estilos (um bloco por componente)
src/orthos.js      comportamentos (objeto C) e API pública (window.Orthos)
site/demos*.js     catálogo de demonstrações por tema (demos.js cria window.DEMOS e window.DEMO_HOOKS)
site/guia.js       guia de uso de cada peça (window.GUIA)
site/markdown.js   gera o Markdown que o THOTH importa
tests/componentes.html   suíte no navegador (window.RESULTADO)
dist/              gerado por python build.py (vai no mesmo commit)
docs/              documentação permanente
```

Servidor local: `python -m http.server 8124` na pasta (há uma configuração em `.claude/launch.json` de lá). Site em `http://localhost:8124`, testes em `http://localhost:8124/tests/componentes.html`.

## Nomes e marcação

| Padrão | Exemplo | Uso |
| --- | --- | --- |
| `ac-bloco`, `ac-bloco__elemento`, `ac-bloco--variante` | `.ac-dialog__title`, `.ac-btn--ghost` | classes |
| `is-estado` | `.is-open`, `.is-active` | estado aplicado pelo JS (sem equivalente ARIA) |
| `.ac` | `<body class="ac">` | base de `box-sizing`; elementos criados no `<body>` dependem dela |
| `.ac-sr` | `<span class="ac-sr">` | texto só para leitor de tela |
| `data-ac="nome"` | `data-ac="tabs"` | ativa comportamentos (kebab-case, vários separados por espaço) |
| `data-<opção>` | `data-max`, `data-per-page` | configuração |
| `data-ac-<ação>` | `data-ac-open`, `data-ac-close` | gatilhos globais |
| `data-state`, `data-loading` | `data-state="pending"` | estado legível por CSS |
| `data-ac-init-<nome>` | | marca gravada por `init`: não escreva à mão |

Estado com equivalente ARIA usa o atributo ARIA (`aria-expanded`, `aria-pressed`, `aria-selected`, `aria-invalid`, `aria-busy`), não classe.

## CSS

- Bloco `/* ---------- Nome ---------- */` antes do bloco "camadas contidas".
- Só tokens `--ac-*` para cor, raio, sombra, tipografia e duração (`--ac-text`, `--ac-surface`, `--ac-border`, `--ac-accent`, `--ac-fs-sm`, `--ac-r-lg`, `--ac-dur-fast`, `--ac-ease`…). Ajuste por instância com nomes curtos no próprio elemento (`--size`, `--gap`).
- Valor de tema escuro que não vem de token vai nos dois lugares: `:root[data-theme="dark"]` e `@media (prefers-color-scheme: dark)`.
- Texto nunca abaixo de `--ac-fs-xs` (12 px). Campo de digitação entra na lista de `@media (pointer: coarse)` que aplica `--ac-fs-touch` (16 px).
- Camadas internas com `z-index`: inclua o bloco na lista de `isolation: isolate`.
- `@keyframes` com prefixo `ac-`. Animação contínua define o estado parado em `@media (prefers-reduced-motion: reduce)`.
- Componente que depende da própria largura usa container query.

## JavaScript

```js
/* Nome: o que faz e qualquer decisão que não seja óbvia */
C['nome-composto'] = el => {
  const max = +(el.dataset.max || 10);                 // configuração por data-*
  el.setAttribute('role', 'group');                    // ARIA acrescentada aqui
  el.addEventListener('click', () => {
    el.dispatchEvent(new CustomEvent('ac:change', { detail: { value: 1 }, bubbles: true }));
  });
  el._nomeComposto = { set: v => { /* … */ } };        // controle programático opcional
};
```

- Registre em `C.nome` ou `C['nome-composto']`; `init` cuida da ativação única.
- Gere ids com `id('prefixo')`, escape texto com `esc()`.
- Reaproveite: `openPop()` e `place()` (flutuantes), `menuKeys()` (menus e listas), `toast()`, `reveal()` (rolar; nunca `scrollIntoView`, que rola a página de fora quando o Orthos roda num iframe, como no THOTH), `icon()`.
- Eventos `ac:*` com `bubbles: true`; canceláveis quando quem ouve puder impedir a ação.
- `reduce()` para movimento reduzido. Pare animações e temporizadores fora da tela ou quando `!el.isConnected`.
- Ícone novo: miolo do SVG do Hugeicons em `ICONS`, sem atributos de traço.
- Função nova da API: no objeto `global.Orthos` do fim do arquivo e no comentário do cabeçalho.
- Sem dependências e sem sintaxe que exija transpilação. Comentários em português.

## Demonstração (entrada do catálogo do site)

```js
{
  id: 'nome',                 // rota #/nome; vira o id no THOTH (/kit/nome): não muda depois de publicado
  grupo: 'Formulários',       // Fundamentos, Formulários, Navegação, Feedback, Dados, Movimento ou Modelos
  nome: 'Nome em português',
  aka: 'English name',        // busca e "Em inglês"
  desc: 'O que é e quando aparece.',
  ref: { nome: 'Biblioteca · Componente', url: 'https://…' },
  novo: '2026-11-18',         // AAAA-MM-DD; vira addedAt no THOTH
  wide: true,                 // opcional: demo em largura total (telas, tabelas)
  html: `<div data-ac="nome">…</div>`,
  api: [['data-max', 'número', '10', 'Limite de itens.']],
  a11y: ['Setas movem o foco entre os itens.'],
}
```

- A demo funciona só com a biblioteca: nada de símbolos do site (`<use href="#…">`), funções do site ou moldura de aparelho.
- Script só da demonstração (dados de exemplo, botões de "repetir") vai em `window.DEMO_HOOKS[id] = raiz => { … }`; no THOTH ele aparece como "Script da demo" e não entra no invólucro React.
- Modelos de tela usam id com prefixo `tpl-`.
- Fotos em `assets/fotos/` com créditos em `CREDITOS.md` (sufixos de tamanho em `docs/desenvolvimento.md` de lá).

## Guia, testes e documentação

- `site/guia.js`: `nome: { usar: ['…'], evitar: ['…'], dicas: ['…'] }`, os três obrigatórios.
- `tests/componentes.html`: os testes de montagem e de código copiado são criados para cada demo; acrescente testes de comportamento (teclado, foco, eventos, casos de borda) no formato `await t('nome: …', async () => { mount('nome'); … ok(condição, 'mensagem') })`. Rode a suíte inteira com a janela visível.
- `python build.py` gera `dist/`; `python build.py --check` confere sem gravar.
- Atualize `docs/componentes.md` (linha e contagem do grupo), o README de lá se o total mudar, `docs/design-system.md` para token novo e `docs/decisoes.md`/`docs/pendencias.md` quando couber.

## Vocabulário da interface (Orthos UI)

celular (não mobile), ao passar o mouse (não hover), dica, cartão, balão, painel, chamada para ação, prévia, rolagem, arrastar, e-mail. Nome do componente em português; o termo em inglês fica em `aka`.
