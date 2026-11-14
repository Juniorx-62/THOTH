# Orthos UI — análise como fonte de referência

> Fase 1 · somente leitura. `git status` do Orthos continua limpo depois da análise.
> A pasta foi servida por um servidor estático externo (só GET, a partir da scratchpad) para as capturas.

| Campo | Valor |
|---|---|
| Caminho de origem | `C:\Users\4Selet\Downloads\orthos-ui` |
| Natureza | Biblioteca de componentes própria, em HTML + CSS + JS puro, com site de documentação |
| Arquivos centrais | `src/orthos.css` (177.780 B · 1.690 linhas) · `src/orthos.js` (265.498 B · 2.684 linhas, IIFE ES2020+) · `dist/` idêntico a `src/` |
| Dependências de execução | **nenhuma** (sem URL externa no código) |
| Documentação | `docs/componentes.md`, `arquitetura.md`, `design-system.md`, `acessibilidade.md`, `convencoes.md`, `decisoes.md`, `pendencias.md`, `referencias.md` |
| Site de demos | `index.html` + `site/demos*.js` (catálogo: 81 páginas de componente + 4 modelos) |
| Pode rodar sem alterar o repo? | **Sim**: basta servir a pasta como estático. |
| Proximidade com o THOTH | **média em código** (JS imperativo vs. React), **alta em desenho e cobertura**: é a fonte mais ampla das três. |

Capturas (1440×900, tema claro) em [`captures/orthos/`](captures/orthos/):

| Grupo | Capturas |
|---|---|
| Modelos de tela | `tpl-dashboard.png`, `tpl-login.png`, `tpl-checkout.png`, `tpl-pricing.png` |
| Dados | `table.png`, `stats.png`, `charts.png` |
| Navegação | `command.png`, `tour.png` |
| Feedback e overlays | `sheet.png`, `toast.png` |
| Formulários | `combobox.png`, `datepicker.png`, `people.png`, `dirty.png` |

No navegador, a 375px, o modelo de painel não teve estouro horizontal (`scrollWidth` = 375).

---

## 1. Resumo técnico

### Ativação

- `Orthos.init(root)` procura `[data-ac]`, que aceita vários nomes separados por espaço.
- Cada componente é inicializado uma única vez: a marca fica em `data-ac-init-<nome>`.
- Uma falha num componente é isolada por `try/catch` e não derruba os outros.
- A carga é automática no `DOMContentLoaded`.

### Atributos globais por delegação

- `data-ac-open="#id"` abre o alvo.
- `data-ac-close="valor"` fecha o diálogo mais próximo e passa o valor como `returnValue`.
- Clique fora fecha o diálogo ou o painel.
- `data-tip` funciona com uma única dica (`#ac-tip`, `role=tooltip`) compartilhada pela página.

### API global

`window.Orthos`, com os apelidos `Seleta` e `Acervo`:
- `init`, `toast` (+ `toast.promise`), `command`, `open`, `close`, `confirm`, `alert`;
- `skeleton`, `tour`, `lightbox`, `loading`, `logo`, `dirty`, `transition`, `reveal`, `icon`, `place`;
- os dados `results` e `countries`.

### Plataforma moderna

`<dialog>.showModal`, Popover API, `visualViewport`, `IntersectionObserver`, `ResizeObserver`, `MutationObserver`, `CSS.highlights`, `startViewTransition`, `animation-timeline` e `@property`.

### Tokens

Prefixo `--ac-*` em `:root` (CSS L8-70).

| Grupo | Tokens e valores |
|---|---|
| Cor | `--ac-bg`, `--ac-surface`, `--ac-surface-2`, `--ac-surface-3`, `--ac-border`, `--ac-border-strong`, `--ac-border-input`, `--ac-text`, `--ac-text-2`, `--ac-text-3`, `--ac-primary`, `--ac-accent` (#3b5bfd / #7b93ff), `--ac-success`, `--ac-warning`, `--ac-danger` + `*-bg`, `--ac-on-*`, `--ac-ring` |
| Cor em oklch | versões no fim do arquivo, dentro de `@supports` |
| Tipografia | `--ac-font` (Geist, Inter… **não carregadas**), `--ac-mono`, `--ac-fs-xs` 12 → `--ac-fs-3xl` 28 e `--ac-fs-touch` 16 |
| Raio | 8 / 12 / 18 / 999px; o botão é pílula por padrão (`--ac-btn-radius`) |
| Sombra | 3 níveis, com opacidade alta no escuro |
| Movimento | 150 / 200 / 320 / 400ms; curvas `standard`, `out` e `spring` |
| Ausentes | escala de espaçamento e de z-index (os z-index são fixos: 1000 a 3000) |

### Temas

- Claro por padrão.
- Escuro por `:root[data-theme="dark"]` **e** por `prefers-color-scheme` (fora de `data-theme="light"`).
- Pendência registrada: cerca de 90 hex literais fora dos tokens.

### Nomenclatura

- BEM: `.ac-bloco__elemento--variante`.
- Estados `is-*`, ARIA e `data-state` / `data-loading` / `data-collapsed`.

### Ícones

Cerca de 40 ícones Hugeicons (MIT) embutidos como paths em `ICONS`.

### Acessibilidade e responsividade

- Uma regra global de movimento reduzido mais 13 blocos por componente.
- Container queries em tabela, steps, vídeo, shell, auth, checkout e pricing.
- Abaixo de 640px, o diálogo vira painel inferior.
- `pointer: coarse` aumenta campos e alvos.
- Ajuste ao teclado virtual por `visualViewport`.

---

## 2. Inventário (81 páginas · 69 comportamentos JS)

Como ler a contagem:
- As **81** são páginas do catálogo. Algumas agrupam várias peças (`choice` = 3, `progress` = 4, `charts` = 4).
- Três páginas são comportamentos automáticos, não componentes à parte: `tabs-many`, `sheet-mobile` e `carousel-images`.
- O código tem **69 comportamentos `C.*`**. O 70º valor de `data-ac` encontrado é o literal `"nome"`, de um comentário.
- Há ainda cerca de 20 famílias só de CSS e 8 APIs criadas sob demanda.

Colunas:
- **Ativação**: o `data-ac`, "CSS" ou a API.
- **THOTH hoje**: o que o catálogo já tem de equivalente. "—" quer dizer que não existe.
- **Valor**: 🟢 lacuna real no THOTH; 🟡 variação útil de algo existente; ⚪ já coberto.

### Fundamentos (7)

| Componente | Ativação | Variantes / opções | A11y | THOTH hoje | Valor |
|---|---|---|---|---|---|
| Botão | CSS | secondary, ghost, danger, accent, sm/lg, icon, square, shimmer; `data-loading` | nativo | `button` | ⚪ |
| Botão magnético | `magnetic` | `data-strength` | decorativo | — (Animation Lab) | 🟡 |
| Selo e tecla | CSS | solid, success, warning, danger, ponto pulsante | — | `Kbd` interno; badge não catalogado | 🟢 |
| Avatar + pilha | CSS | `data-status` | — | — | 🟢 |
| Dica | `data-tip` | `data-tip-side` | `role=tooltip`, foco por teclado, Esc | `tooltip` | ⚪ |
| Alternador, grupo e toolbar | `toggle`, `toggle-group`, `toolbar` | outline, separador | radiogroup; roving tabindex | — | 🟢 |
| Ícones que se transformam | `morph-icon` | labels on/off, revert | `aria-pressed` | — | 🟡 |

### Formulários (21)

| Componente | Ativação | Destaques | THOTH hoje | Valor |
|---|---|---|---|---|
| Campo de texto (+ contador) | CSS + `counter` | `aria-invalid`, contador com `aria-live` | `text-field` | ⚪ |
| Validação de formulário | `validate` | foco no primeiro inválido; `ac:valid` cancelável | — | 🟢 |
| Código de verificação | `otp` | input único `one-time-code`; estados pending, error, success | `otp-input` | ⚪ |
| Caixa, rádio e interruptor | CSS | inputs nativos, indeterminado | `checkbox`, `radio-group`, `switch` | ⚪ |
| Controle deslizante | `slider` | sufixo | — | 🟢 |
| Controle segmentado | `segmented` | `role=group` | — (só interno) | 🟢 |
| Busca com lista | `combo` | combobox/listbox, activedescendant | `combobox` | ⚪ |
| Seletor de data | `datepicker` | grid com setas | — | 🟢 |
| Envio de arquivos | `dropzone` | progresso por arquivo | — | 🟢 |
| Paleta de cores 3D | `palette` | radiogroup | — | 🟡 |
| Lista de opções | `select` (sobre `<select>`) | busca por digitação, optgroup | `select` | ⚪ |
| Campo numérico | `number-field` | spinbutton, PageUp/PageDown | — | 🟢 |
| Pessoas e tags | `people`, `tags` | multiseleção; Backspace remove | — | 🟢 |
| Intervalo de datas | `daterange` | atalhos de período | — | 🟢 |
| Alterações não salvas | `dirty` | savebar, `beforeunload` | — | 🟢 |
| Campo de dinheiro | `money` | min, max, taxa, "usar máximo" | — | 🟢 |
| Telefone com país | `phone` | lista de países | — | 🟡 |
| Campo de senha | `password` | regras ao vivo, confirmar | — | 🟢 |
| Campo copiável | `copyfield` | estado copiado | `copy-button` | 🟡 |
| Escolha em cartões | CSS | rádio nativo | — | 🟢 |
| Editor com IA | `ai-editor` | `CSS.highlights`, Alt+F10, `ac:ask` | — | 🟡 |

### Navegação (10)

| Componente | Ativação | Destaques | THOTH hoje | Valor |
|---|---|---|---|---|
| Abas | `tabs` | indicador animado; setas, Home, End | `tabs` | ⚪ |
| Menu lateral | `sidebar` | recolher e redimensionar | shell interno | 🟡 |
| Menu suspenso | `menu` | letra inicial, Tab, Esc | `dropdown-menu` | ⚪ |
| Paleta de comandos | `Orthos.command` | grupos, aliases, keywords | `CommandPalette` interno | 🟡 |
| Trilha e paginação | CSS + `pagination` | siblings | `breadcrumbs-pagination` | ⚪ |
| Etapas | `stepper` | estados atual e feito | — | 🟢 |
| Acordeão | `accordion` | single / multiple | `accordion` | ⚪ |
| Menu de contexto e barra de menus | `contextmenu`, `menubar` | Shift+F10 | — | 🟢 |
| Abas com rolagem | automático | sombras de estouro | — | 🟡 |
| Tour | `Orthos.tour` | `once` por localStorage | — | 🟢 |

### Feedback (16)

| Componente | Ativação | Destaques | THOTH hoje | Valor |
|---|---|---|---|---|
| Aviso rápido | `Orthos.toast` | promise, pill, swipe, Alt+T, até 5 por pilha | `toast` | 🟡 (promise, swipe) |
| Alerta e faixa | CSS | 3 tons | — | 🟢 |
| Diálogo | `data-ac-open` | `<dialog>` nativo; `aria-busy` segura aberto | `dialog` | ⚪ |
| Painel lateral | idem | head, body, foot | `drawer` | ⚪ |
| Progresso | CSS | barra, anel, spinner, pontos | `progress`, `spinner` | ⚪ |
| Esqueleto automático | `Orthos.skeleton` | gera os ossos a partir do conteúdo real | `skeleton` | 🟡 |
| Estado vazio | CSS | — | `empty-state` | ⚪ |
| Balão e cartão de prévia | `popover`, `hovercard` | atraso e lado configuráveis | `popover` | 🟡 (hovercard) |
| Erro e resultado | `result` | 8 códigos × público, retry-at | — | 🟢 |
| Carregamento com logo | `logo-loader`, `Orthos.loading` | SVG sanitizado | — | 🟡 |
| Faixas em fila | `banners` | prioridade, intervalo | — | 🟢 |
| Diálogo no celular | automático | teclado virtual | — | 🟡 |
| Confirmar e alertar | `Orthos.confirm` / `alert` | Promise; foco em Cancelar | — | 🟢 |
| Quatro pontos | `orbit` | — | `spinner` | 🟡 |
| Espera longa | `wait` | nota e luzes | — | 🟢 |
| Sincronizando | `sync` | variante pontos | — | 🟢 |

### Dados (14)

| Componente | Ativação | Destaques | THOTH hoje | Valor |
|---|---|---|---|---|
| Tabela de dados | `table` | ordenação, seleção em massa, "Desfazer", cartões abaixo de 640px | `data-table` | 🟡 |
| Cartões de indicadores | `number`, `spark`, `bars`, `spotlight` | contagem animada, sparkline, delta | — | 🟢 |
| Gráficos | `area` + CSS | área com comparação, barras horizontais, meta, empilhado, "Ver tabela" | `line-chart`, `bar-chart` | 🟡 |
| Cartão recolhível | `collapsible` | linhas de dado | `card` | 🟡 |
| Tabela em cartões | `stack` | `data-label` | — | 🟡 |
| Linha do tempo | CSS | done, current, failed, next | — | 🟢 |
| Conversa | `chat` | `role=log`, retry | — | 🟢 |
| Carrossel | `carousel` | autoplay, thumbs, lightbox | — | 🟢 |
| Galeria e visualizador | `gallery`, `Orthos.lightbox` | masonry, featured | — | 🟢 |
| Carrossel de imagens | `carousel` + thumbs | — | — | 🟡 |
| Destaque com fotos | `hero` | — | — | 🟡 |
| Coverflow 3D | `coverflow` | — | — | 🟡 |
| Conversa em sequência | `conversation` | estilo iOS, digitando | — | 🟡 |
| Player de vídeo | `video` | atalhos J/K/L, vidro | — | 🟡 |

### Movimento (13)

Todos são candidatos ao **Animation Lab**, não à biblioteca de componentes.

| Animação | Ativação | THOTH hoje | Valor |
|---|---|---|---|
| Texto por palavra | `text-effect` | stagger de texto (similar) | 🟡 |
| Brilho e embaralhamento | CSS + `scramble` | — | 🟢 |
| Faixa rolante | CSS | — | 🟢 |
| Inclinação 3D | `tilt` | — | 🟢 |
| Cartão que vira | `flip` | — | 🟢 |
| Faixa rolante 3D | `marquee3d` | — | 🟡 |
| Grade retrô | CSS | — | 🟡 |
| Esfera 3D | `sphere` | — | 🟡 (sem pausa: pendência) |
| Anel 3D | `ring3d` | — | 🟡 |
| Palavras que viram | `flip-words` | — | 🟢 |
| Revelar ao rolar | `reveal`, `scroll-progress` | scroll-reveal (similar) | 🟡 |
| Fundo animado | CSS (`@property`) | — | 🟢 |
| Imagem em pontos | `halftone` | — | 🟡 |

Comportamentos sem página própria no site: `copy`, `counter`, `spotlight`, `number` e `card-number`.

---

## 3. Modelos de tela (4)

Definidos em `site/demos-modelos.js` (entradas L39, L87, L116, L154; hooks L181-198), com CSS em `orthos.css` L1364-1450.

| Modelo | Conteúdo | Componentes | Observação |
|---|---|---|---|
| Painel de controle (`tpl-dashboard`) | menu lateral, topo com busca, 4 KPIs com sparkline, gráfico com painel de apoio, tabela | `.ac-shell`, sidebar, card/stat, spark, bars, goal, table + stack, badge, avatar | container queries em 900, 720, 420 e 300px; "supporting pane" do Material 3 |
| Tela de entrada (`tpl-login`) | painel de imagem + formulário em etapas (senha ou código) | `.ac-auth`, validate, password, otp | **a troca de etapa vive no site, não na biblioteca** |
| Pagamento (`tpl-checkout`) | formulário curto + resumo do total | `.ac-checkout`, validate, card-number (detecta bandeira) | container em 760px |
| Página de preços (`tpl-pricing`) | mensal/anual, 3 planos (um em destaque), perguntas frequentes | `.ac-pricing`, `.ac-plan--featured`, segmented, accordion | **a troca de preço vive no site** |

---

## 4. Licenças

| Item | Situação | Consequência para o THOTH |
|---|---|---|
| Código próprio (`src/`, `site/`) | **sem arquivo de licença** (registrado no README e em `docs/pendencias.md`); padrão legal: todos os direitos reservados. O titular é o próprio usuário (repositório Juniorx-62/Orthos-UI). | cópia literal só com autorização explícita do titular, registrada na Fase 2. `docs/decisoes.md` D02 confirma que o Orthos foi reimplementado a partir de referências, sem cópia. |
| Ícones Hugeicons | MIT (`@hugeicons/core-free-icons` 4.3.5), paths embutidos sem cabeçalho | se algum path for reutilizado, incluir o aviso MIT. O THOTH usa Lucide (ISC); preferir Lucide. |
| Fotos | Licença da Unsplash, 15 créditos em `assets/fotos/CREDITOS.md` | não importar; as demos do THOTH usam gradientes e placeholders |
| Vídeo | Pexels, 81 MB, crédito em `assets/video/CREDITOS.md` | **não importar** (tamanho e licença) |
| Marca Orthos | `brand/*.svg`, sem licença declarada | não usar dentro do THOTH, exceto como identificação da fonte |

---

## 5. Pontos de atenção para portar ou isolar

1. **CSS global sem prefixo.** `:root` recebe todos os tokens e `color-scheme`. Também são globais `::view-transition-*(root)`, `::highlight(ac-ai)` e a regra de movimento reduzido com `!important` sobre `.ac *` e `[class^="ac-"]`.
2. **`class="ac"` no body faria todas as animações da página durarem .01ms** com movimento reduzido, incluindo as do Motion e do Animation Lab, que hoje são liberadas por `[data-allow-motion]`. Nunca carregar o `orthos.css` no documento do THOTH. Para qualquer uso direto, usar iframe.
3. **Cascade layers.** O `orthos.css` não tem `@layer`, então vence os utilitários do Tailwind 4. Importá-lo na mesma página exigiria `@import … layer(components)`.
4. **Tema divergente.** O Orthos é claro por padrão e lê `data-theme` + media query. O THOTH é escuro por padrão e lê `data-theme`. Num iframe, o tema precisa ser passado explicitamente.
5. **O JS manipula o DOM.** São 66 `innerHTML`, 14 inserções no body, flutuantes movidos para o body ou para o `<dialog>`. Não há `destroy`. Tudo isso é incompatível com a reconciliação do React; dentro de um componente React, só funciona em nó "morto" via `useEffect`.
6. **SSR.** O script usa `window` e `document` já no topo. Só pode rodar no cliente, e não há proteção contra carga dupla.
7. **Fontes não carregadas.** O Orthos declara Geist e Inter, mas não as carrega. No THOTH, a Geist já existe.
8. **Pendências conhecidas** (`docs/pendencias.md`):
   - o hero entra em loop rápido com movimento reduzido;
   - o anel 3D mantém o `requestAnimationFrame` ativo;
   - a esfera não tem pausa;
   - não houve teste com leitor de tela real nem no Firefox.

---

## 6. Compatibilidade com o THOTH

| Aspecto | Orthos | THOTH | Adaptação |
|---|---|---|---|
| Modelo | HTML + `data-ac` + JS imperativo | componentes React declarativos | reconstrução (B) ou iframe (C) |
| Tokens | `--ac-*`, claro por padrão | `--color-*` gerados de `brand/tokens/source.ts`, escuro por padrão | mapa de tokens (seção 7) |
| Overlays | `<dialog>` nativo + Popover API | `<dialog>` nativo + Motion | **mesma base**, portabilidade conceitual alta |
| Ícones | Hugeicons embutidos | Lucide | trocar |
| Idioma | pt-BR na interface | inglês na interface | traduzir textos de exemplo |
| Movimento reduzido | global com `!important` | `data-motion` + `[data-allow-motion]` | manter o modelo do THOTH |

## 7. Mapa de tokens sugerido (Orthos → THOTH)

| Orthos | THOTH |
|---|---|
| `--ac-bg` | `--color-background` |
| `--ac-surface` | `--color-surface` |
| `--ac-surface-2` | `--color-surface-elevated` / `--color-muted` |
| `--ac-surface-3` | `--color-muted` |
| `--ac-border` / `--ac-border-strong` | `--color-border` / `--color-border-strong` |
| `--ac-text` / `-2` / `-3` | `--color-fg` / `--color-fg-muted` / `--color-fg-subtle` |
| `--ac-primary` | `--color-fg` (ação neutra) ou `--color-primary` |
| `--ac-accent` | `--color-primary` (Egyptian Blue) |
| `--ac-success` / `-warning` / `-danger` | `--color-success` / `--color-warning` / `--color-error` |
| `--ac-r-sm` / `--ac-r` / `--ac-r-lg` | `--radius-md` / `--radius-lg` / `--radius-xl` |
| `--ac-dur-*`, `--ac-ease-*` | `--duration-*`, `--ease-*` |

**Recomendação:** o Orthos é a fonte mais ampla. Ele cobre lacunas reais do THOTH: formulários avançados, feedback de estado, dados e todo o grupo de movimento.

| Uso | Estratégia |
|---|---|
| Componentes que entram no catálogo | **B**, reconstrução em React com tokens THOTH |
| Galeria de referência viva | **C**, iframe isolado com uma cópia autorizada de `orthos.css`/`orthos.js` (estática e versionada), só se o titular autorizar a cópia |
| Os 4 modelos | **D**, referência em tela cheia (captura + reconstrução) |

Ver [integration-strategy.md](integration-strategy.md).
