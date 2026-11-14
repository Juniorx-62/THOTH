# 4Selet V2 — análise como fonte de referência

> Fase 1 · somente leitura. Nenhum arquivo do 4Selet V2 foi criado, alterado ou executado
> (sem composer, npm, artisan). Nenhum `.env` foi aberto; nenhum dado pessoal foi copiado.

| Campo | Valor |
|---|---|
| Caminho de origem | `C:\Users\4Selet\www\4selet-v2` |
| Natureza | SaaS multi-tenant de venda de produtos digitais (pt-BR), código interno |
| Stack declarada | Laravel 12 · PHP 8.2 · PostgreSQL · Tailwind 3 · Vite 5 |
| **Stack real da interface** | Blade + **Bootstrap 5** + **jQuery 3.7** + CSS próprio (`public/assets/css/main.css`, ~39,7 mil linhas / 872 KB) + scripts próprios em `public/assets/js/` |
| Pode rodar localmente sem alterar o repo? | **Não.** Sem `vendor/` e sem `node_modules/`; exige PHP, Composer, Postgres e `.env`. |
| Fonte de verdade | `resources/views/components/**` (167 arquivos), `public/assets/css/main.css`, `public/assets/js/*.js`, skill `.claude/skills/frontend/` |
| Proximidade com o THOTH | **A menor das três como código**; alta como **API de componentes e padrões de UX**. |

---

## 1. Resumo técnico

### O Tailwind está configurado, mas não é usado

- `resources/css/app.css` contém só as três diretivas `@tailwind`.
- `resources/js/app.js` e `bootstrap.js` só configuram o axios.
- Nenhuma view usa `@vite`.
- O que existe são classes **com nome de Tailwind/shadcn** (`text-sm`, `bg-primary`, `text-muted-foreground`), definidas à mão no `main.css`, mais utilitários do time (`.margint18`, `.f-size-14`, `.gap8`).
- **Consequência:** valores não podem ser copiados como classes; precisam ser mapeados para a escala do Tailwind 4 / tokens THOTH.

### Comportamento

- **Bootstrap 5** (`data-bs-*`) para modal, offcanvas, dropdown, collapse e tab.
- **jQuery 3.7** (o checkout e o billing usam 3.2.1).
- **Scripts próprios**:
  - `requisicaoformulario.js`: formulários AJAX por atributo, toasts e confirmações;
  - `form-dirty.js`: alterações não salvas;
  - `remote-dialog.js`: diálogo que busca JSON e preenche campos;
  - `tabs-overflow.js`;
  - `sidebar-resize.js`;
  - `dashboard-grid.js`: grade arrastável;
  - `donut-chart.js`;
  - `flickering-grid.js`;
  - `charts.js` (ApexCharts).
- **Alpine 3.14 é carregado mas não é usado** (nenhuma diretiva). Não há Livewire.
- **Bibliotecas carregadas por CDN**:
  - formulários e seleção: Select2, Tom Select, Spectrum, jquery.mask, maskMoney, intl-tel-input, bootstrap-validator;
  - datas: datetimepicker, moment, daterangepicker;
  - editores: Summernote, Ace;
  - feedback, interação e animação: SweetAlert2, SortableJS, Driver.js, ApexCharts, GSAP.
  - Algumas sem versão fixa (`@latest`).

### Tokens e temas

- Variáveis no estilo shadcn em `main.css` (linhas ~12–67): `--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--tertiary`, `--muted`, `--muted-foreground`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--radius: 0.5rem`.
- Extras:
  - `--fancy-shadow` (sombra em camadas);
  - `--sidebar-w-collapsed: 54px` e `--sidebar-w-expanded: 270px`;
  - `--field-*` para campos;
  - `--layer-dialog-width` de 448, 560, 720 e 960px.
- **Tema escuro** por `body.dark`, a partir da preferência salva no servidor. Não usa `prefers-color-scheme`.
- **Fontes**: Inter e Geist Mono (Google Fonts); Instrument Serif nas telas de auth.
- **Ícones**:
  - Lucide 0.486 (ISC) por `<i data-lucide>`;
  - paths do Phosphor injetados com prefixo `ph-` (`lucide-overrides.js`);
  - `x-ph-icon` com ~16 paths Phosphor inline;
  - Hugeicons em 5 views.
- **Convenções**:
  - componentes Blade de classe (~130, em `app/View/Components`) e anônimos com `@props` (os mais novos);
  - BEM com modificador de um sublinhado (`status-badge_success`);
  - tooltips por atributo (`hover-tooltip-*`);
  - textos fixos em pt-BR.
- **Acessibilidade e movimento no CSS**: 38 blocos `prefers-reduced-motion`, 139 regras `:focus-visible`, `prefers-reduced-transparency`, `(hover: hover) and (pointer: fine)`.
- **Breakpoints**: desktop-first, `max-width`, com 768 como principal (depois 743, 640, 1199, 575.98 e 480).

---

## 2. Componentes reutilizáveis

**Adapt.** = valor para o THOTH:
- alta: a API e o desenho portam bem para React;
- média: o conceito vale, mas a implementação é toda refeita;
- baixa: acoplado ao backend ou legado.

| Componente | Arquivos (em `resources/views/components/`) | Categoria | O que é | Variantes / estados | Comportamento | Adapt. | Equivalente atual no THOTH |
|---|---|---|---|---|---|---|---|
| Button | `button/button.blade.php` | Ação | `<a>` com `route`, senão `<button>`; ícone Lucide | 16 variantes (default, secondary, destructive, success, outline, ghost, icon…), xs–lg/full/icon | trava de submit em `requisicaoformulario.js` | alta | `button` |
| StatusBadge (+ variantes de domínio) | `status-badge.blade.php`, `badge/*` | Exibição | pílula com tom e ícone | neutral, success, warning, danger, info · sm | — | alta (as de domínio: baixa) | — (badge: novo) |
| Banner | `banner.blade.php` | Feedback | aviso inline com ícone, título, descrição e ações | default, alert, error, secondary · base/sm | — | alta | — (alerta inline: novo) |
| **LayerCard** | `layer-card/*` | Layout | **casca `--tertiary` com barra de título + cartão interno `--card`**; assinatura visual do sistema | primary, `_table` | — | **alta** | `card` (variação "duas camadas": nova) |
| **MetricCard + MetricDelta** | `metric-card.blade.php`, `metric-delta.blade.php` | Dados | KPI com ícone por tom, tooltip, legenda, delta e gráfico | tinted · delta up/down/neutro | — | **alta** | — (KPI: novo) |
| Sparkline | `sparkline.blade.php` + `app/View/Components/Sparkline.php` | Dados | SVG 200×40 (linha + área com gradiente) | tom; série vazia vira linha de base | cálculo no servidor | alta | `line-chart` (mini: nova variante) |
| Meter | `meter.blade.php` | Dados | barra de proporção com `<meter>` nativo | inline / empilhado | — | alta | `progress` (variação) |
| DonutChart / ChartEmpty | `donut-chart.blade.php`, `chart-empty.blade.php`, `assets/js/donut-chart.js` | Dados | rosca com legenda interativa; vazio com "onda falsa" | compacto, vazio | JS próprio | média / alta | — (rosca: nova) |
| **Section** | `section/section.blade.php` | Form / layout | LayerCard com título e descrição; com `form=true` vira formulário com dirty guard | form / estático · sujo/limpo | `form-dirty.js` | **alta** | layout `Settings` |
| **SaveBar** | `save-bar.blade.php`, `assets/js/form-dirty.js` | Form | "Você tem alterações não salvas" + Salvar, visível só com o form sujo | standalone · oculta/revelada | snapshot + MutationObserver | **alta** | — (nova) |
| PageHeader + Breadcrumb | `page-header/*`, `breadcrumb/*` | Navegação | trilha, título, contador, badge, descrição e ações | `_section` | — | alta | `breadcrumbs-pagination` + `PageHeader` interno |
| Form (AJAX por atributos) | `form/form.blade.php`, `requisicaoformulario.js` | Form | sucesso, redirect, reload, toast e confirmação por atributo | travado no envio | jQuery + SweetAlert2 | baixa (código) / média (contrato de UX) | — |
| Input / Select / Textarea / CheckBox / Switch | `input/`, `select/`, `textarea/`, `check-box/`, `switch/` | Form | rótulo, obrigatório, tooltip, prefixo e sufixo, máscara, senha, copiar | erro, disabled | jquery.mask, maskMoney | média | `text-field`, `select`, `checkbox`, `switch` |
| **MoneyInput** | `money-input.blade.php` (+ `main.js`) | Form | valor em destaque com centavos, min/max/taxa, "Usar valor máximo" | dica de validação (`aria-live`) | JS próprio | **alta** | — (novo) |
| InputPhone / InputOTP / DatePicker | `input-phone/`, `input-otp/`, `date-picker/` | Form | telefone internacional; OTP; intervalo de datas com atalhos e sincronia com a URL | — | intl-tel-input, daterangepicker | média | `otp-input` (telefone e intervalo: novos) |
| Combobox / FilterDropdown | `combobox/*`, `dropdown-select/` | Form / filtro | dropdown com busca, checkboxes, "Limpar filtros" e "Nenhum resultado" | single / multi | JS inline global | média | `combobox` |
| **LayerDialog** | `layer-dialog/*` | Overlay | modal em camadas, título/descrição, rodapé "Fechar" + ações | sm/md/lg/xl · estático | Bootstrap + `remote-dialog.js` | **alta** | `dialog` |
| Dialog (legado) | `dialog/*` | Overlay | modal Bootstrap com API do shadcn | — | Bootstrap | baixa | — |
| **DetailSheet / OffcanvasRow** | `sheet/*`, `offcanvas/offcanvas-row.blade.php` | Overlay | painel lateral de detalhe com linhas ícone + rótulo + valor preenchidas por `data-field`, com skeleton | start / end · carregando | offcanvas + fetch | **alta** | `drawer` |
| DropdownMenu | `dropdown-menu/*` (9 subpartes) | Overlay | label, grupos, separador, submenu | disabled | Bootstrap | alta | `dropdown-menu` |
| Tabs | `tabs/*`, `assets/js/tabs-overflow.js` | Navegação | pills com estado na querystring e setas quando há overflow | ícones, com logo | Bootstrap + JS | alta | `tabs` (overflow: novo) |
| Accordion / Collapsible | `accordion/*`, `collapsible/*` | Disclosure | seções colapsáveis | — | Bootstrap collapse | média | `accordion` |
| **Table (nova)** | `table/*` (root, frame, header, head, row, cell, actions, action, menu, menu-item, menu-form, body, footer) | Dados | tabela composta em LayerCard, densa, coluna de ações fixa, menu de linha; **≤768px vira cartões** com `data-label` | dense, stack · vazio, linha selecionada | Bootstrap dropdown | **alta** | `data-table` |
| **TableFilter + filter sheet** | `table/table-filter.blade.php`, `table/partials/*` | Dados / filtro | barra com busca, filtros, período, avançado (UTM), exportar, restaurar; **recolhe para um offcanvas com contador de ativos** | colapsável / inline | GET na URL | **alta** (padrão) / baixa (código) | — (novo) |
| TablePagination | `table/table-pagination.blade.php` | Dados | "x–y de N", por página, preserva a query | oculta se vazio | form GET | média | `breadcrumbs-pagination` |
| Sidebar / AccountSwitcher | `sidebar/*`, `accounts-dropdown/*`, `assets/js/sidebar-resize.js` | Shell | recolhível (54/270px) **e redimensionável** (200–420px, com setas); alertas por item; offcanvas no mobile; seletor de conta | desktop / mobile | collapse + JS | média | layouts `Dashboard` (shell) |
| EmptyPlaceholder | `empty-placeholder/*` | Feedback | ilustração de círculos concêntricos com ícones + CTA | modal / link | — | média | `empty-state` |
| Skeleton | `skeleton/*` | Feedback | wrapper de `placeholder-glow` | — | — | alta | `skeleton` |
| CopyButton / ShareableLink | `copy-button.blade.php`, `shareable-link/*` | Ação | copiar com troca de ícone; link truncado + abrir em nova aba | copiado, disabled | Clipboard API | alta | `copy-button` |
| Tooltip (por atributo) | `assets/js/main.js` (~l. 1913+) | Overlay | tooltip único com seta, inversão de lado, "warm window", oculto no mobile | 4 lados | JS + MutationObserver | alta (especificação) | `tooltip` |
| Avatar / UserAvatar | `avatar/*`, `user-avatar.blade.php` | Exibição | inicial como fallback, imagem por cima | tamanhos | `onerror` | alta | — (novo) |
| FlickeringGrid | `flickering-grid.blade.php`, `assets/js/flickering-grid.js` | Decorativo | canvas de quadrados piscando; pausa com reduced-motion | — | canvas | alta | — (Animation Lab) |
| Medias / ImageCropper | `medias/*`, `image-cropper/*` | Upload | biblioteca de mídia em modal + recorte | — | jQuery | baixa | — |

---

## 3. Telas e composições de referência

| Tela | Arquivo(s) (em `resources/views/`) | Tipo | Padrões de UX notáveis |
|---|---|---|---|
| Dashboard da conta | `account/dashboard/index.blade.php`, `assets/js/dashboard-grid.js` | Dashboard | **grade de widgets de 4 colunas arrastável com autosave** (≥1200px, ponteiro fino); "Adicionar ao painel"; "Restaurar layout padrão"; períodos na querystring; tour de onboarding |
| Minhas vendas | `account/financial/sales/index.blade.php` (+ `subviews/sales-offcanvas.blade.php`) | Gerenciamento | KPIs com sparkline no topo e tabela embaixo; filtros avançados/UTM; **detalhe em sheet lateral com skeleton** |
| Carteira | `account/financial/wallet/index.blade.php` | Dashboard + form | 6 KPIs coloridos; banners de pendência; saque em modal com **valor em destaque** e resumo dt/dd; simulador |
| Assinaturas | `account/financial/subscriptions/index.blade.php` | Gerenciamento | ações destrutivas em modal estático |
| Produto (abas) | `account/product/show.blade.php` + `show-tabs/*` | Detalhe + settings | cabeçalho "hero" com thumb e status; 11 abas; alertas acumulados num banner |
| Configurações do produto | `account/product/show-tabs/settings.blade.php` | Settings | **uma seção por tema, cada uma com form próprio e save-bar só quando suja** |
| Webhooks | `account/apps/webhooks/index.blade.php` | CRUD | editar busca JSON (`data-remote-url`) e preenche a janela |
| Tickets de suporte | `account/support-tickets/index.blade.php` | Gerenciamento | KPIs + filtro + tabela + sheet de detalhe |
| Cores e preferências (área de membros) | `account/members-area/colors-and-preferences/index.blade.php` | Settings | estado vazio ilustrado com CTA que abre modal com abas |
| Meu perfil | `my-profile/index.blade.php` | Settings | **matriz de notificações por canal** (e-mail, app, desktop); 2FA com OTP em modal |
| Login | `auth/login.blade.php`, `components/auth/showcase.blade.php` | Auth | tela dividida 50/50 com **vitrine animada do produto** à direita (some no mobile) e FlickeringGrid |
| Admin: conta | `admin/account/show.blade.php` | Detalhe denso | 12 abas, abas aninhadas, edição densa de cadastro e taxas |
| Checkout público | `checkout/index.blade.php` (3.083 linhas) | Checkout | pilha separada e legada; order bump, cupom, countdown, parcelamento |

**Captura visual:** não foi possível sem instalar dependências, configurar `.env` e banco, o que alteraria o repositório. As telas estão documentadas a partir do código. Os layouts do THOTH já cobrem parte delas (`Dashboard`, `AdminTable`, `Settings`, `Auth`, `Profile`).

---

## 4. Padrões transversais que valem levar ao THOTH

1. **Superfície em duas camadas (LayerCard).** Casca com barra de título e cartão interno. Dá a identidade "Vercel/Linear" e casa bem com o `surface-card` do THOTH.
2. **Seção-formulário com dirty guard + SaveBar.** Snapshot no primeiro contato, comparação a cada input, nova linha de base após salvar. Em React: um hook `useDirty` + componente `SaveBar`.
3. **Barra de filtros que recolhe para um sheet**, com contador de ativos no gatilho e estado todo na URL.
4. **Detalhe em sheet com preenchimento remoto**, com skeleton por campo enquanto carrega.
5. **KPIs com delta, sparkline e meter.** O delta é um DTO `{tone, direction, label, tooltip}`.
6. **Dashboard personalizável.** Grade de 4 colunas com compactação, arraste com limiar e autosave com debounce de 500ms; respeita reduced-motion.
7. **Ações de linha**: ícones com tooltip + menu "…" com itens destrutivos destacados.
8. **Tabela vira cartões** em ≤768px, com `data-label` no `::before`.
9. **Estados vazios em três níveis**: linha da tabela, gráfico (onda falsa) e página (ilustração + CTA).

---

## 5. Compatibilidade com o THOTH

| Aspecto | 4Selet V2 | THOTH | Adaptação |
|---|---|---|---|
| Renderização | Blade no servidor, estado no DOM e na URL | React 19 + TanStack Start | reconstrução total |
| Estilo | Bootstrap 5 + CSS próprio de 872 KB + "Tailwind falso" | Tailwind 4 + tokens `--color-*` | mapear tokens (`--tertiary` → `surface`, `--card` → `surface-elevated`, `--muted-foreground` → `fg-muted`) |
| Comportamento | jQuery + Bootstrap + plugins por CDN | React + `<dialog>` + Motion | reescrever como componentes e hooks |
| Ícones | Lucide (ISC) + Phosphor | Lucide | Lucide direto; Phosphor só se necessário |
| Tema | `body.dark` vindo do servidor | `data-theme` local-first | trivial |

---

## 6. Licença e restrições

- **Sem arquivo LICENSE.** O `composer.json` declara `"license": "MIT"`, mas é **herança do esqueleto `laravel/laravel`** (o README também é o padrão do Laravel). Não é uma licença dada pelos autores.
- **Tratar como código proprietário/interno.** A cópia literal depende de autorização do titular. O caminho padrão é a **reconstrução independente** (estratégia B).
- **Terceiros**, por conhecimento geral; os textos de licença não foram conferidos no repositório:
  - **MIT**: Bootstrap, jQuery, SweetAlert2, Select2, Summernote, daterangepicker, Driver.js, SortableJS, intl-tel-input e Phosphor;
  - **ISC**: Lucide;
  - **Apache-2.0**: Tom Select;
  - **verificar**: GSAP, ApexCharts e Hugeicons.
  - O THOTH **não** precisa de nenhum deles.
- **Dados:** telas de vendas, carteira, assinaturas e admin exibem dados financeiros e pessoais quando rodam. Nada disso entra no THOTH; os exemplos usam dados fictícios.

---

## 7. Riscos de reaproveitamento

1. **Paradigma oposto**: nada é portável como código. O valor está na **API dos componentes, nos tokens e nos padrões de UX**.
2. **"Tailwind falso"**: classes com nome de Tailwind que não correspondem ao Tailwind real. Mapear valores, nunca copiar classes.
3. **Acoplamento ao backend**: `request()`, `request()->account()`, `route()`, enums, `FileStorageUtil`, `LengthAwarePaginator`, DTOs prontos do controller.
4. **Multi-tenant e i18n**: `accountCode` em todas as rotas, features por conta, strings fixas em pt-BR, formatação de moeda espalhada.
5. **Dívidas de acessibilidade a não replicar**:
   - ids fixos (`exampleModalLabel`, `offcanvasExampleLabel`, `accordionFlushExample`, `#otp`);
   - `aria-orientation` incorreto nas abas;
   - erros de campo sem `aria-invalid`/`aria-describedby`;
   - `<a>` dentro de `<button>` no shareable-link;
   - combobox sem papéis ARIA.
6. **Duas pilhas visuais**: checkout e billing não seguem o design system do painel. Não usar como referência de sistema.

**Recomendação:** o 4Selet V2 é a melhor fonte para **padrões de produto financeiro/SaaS**: KPIs com delta e sparkline, LayerCard, SaveBar, filtros que recolhem para sheet, detalhe em sheet e dashboard personalizável. Estratégia: **B, reprodução nativa** a partir da especificação visual e de comportamento, corrigindo as dívidas de acessibilidade. Ver [integration-strategy.md](integration-strategy.md).
