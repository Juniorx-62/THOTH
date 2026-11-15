# Recomendações e proposta da Fase 2

> **Status:**
> - **Lote 1: autorizado e entregue** (F1 metadata de origem, F2 módulo Sources, F3 faceta de origem). Ver §4.
> - **Lote 2: autorizado e entregue** (os 9 componentes P1). Ver §5.
> - **Lote 3: autorizado e entregue** (tabela de dados e 6 enriquecimentos). Ver §6.
> - **Lote 4: autorizado e entregue** (layouts administrativos). Ver §7.
> - **Lote 5: autorizado e entregue** (animações e guias). Ver §8.
> - **Lote 6: autorizado e entregue.** 6a: layouts de comércio e estados, 13 componentes e hooks. 6b: tela de gestão com padrões de filtro e as melhorias P2. Ver §9 e §10.
> - Os itens P3 seguem como backlog.

## 1. Conclusões da Fase 1

1. **As três fontes se complementam:**

   | Fonte | Contribuição principal |
   |---|---|
   | **Orthos** | **amplitude**: 81 páginas, formulários avançados, feedback, movimento |
   | **4Squad** | **padrões administrativos e disciplina de estados**: moldura, usuários, permissões, aprovações; mesma stack do THOTH |
   | **4Selet V2** | **padrões de produto SaaS/financeiro**: KPIs com delta, LayerCard, SaveBar, filtros em sheet, dashboard personalizável |

2. **Nenhuma das três tem licença declarada.** O caminho seguro é a **reconstrução independente** (estratégia B). A cópia literal (A/C) depende de uma autorização do titular, registrada por item.
3. **O THOTH tem lacunas reais** que as fontes resolvem. São 9 componentes P1:
   - badge;
   - avatar;
   - alerta inline;
   - KPI card;
   - confirmar/alertar;
   - save-bar com `useDirty`;
   - segmentado;
   - seletor de data/intervalo;
   - stepper.

   Há ainda 19 enriquecimentos de componentes existentes, sendo o principal a **data table** responsiva com ações.
4. **Só o Orthos roda sem alterar o repositório.** O 4Selet e o 4Squad ficam documentados pelo código; as capturas reais dependem de uma cópia descartável.
5. **Nada do Orthos pode ser carregado no documento do THOTH.** O CSS global e a regra de movimento reduzido com `!important` quebrariam o Animation Lab. Uso direto, só em iframe.

## 2. Proposta da Fase 2

### 2.1 Funcionalidades

| # | Funcionalidade | Descrição |
|---|---|---|
| F1 | **Metadata de origem** | tipo `SourceOrigin` opcional nas definições de componente, animação e layout; registro estático `src/catalog/sources.ts` |
| F2 | **Módulo Sources** (`/sources`) | uma página por fonte (stack, licença, cobertura, decisões) + fichas de tela (estratégia D) com capturas; mapa "trazido × pendente" |
| F3 | **Faceta "Origem"** | filtro em `/components`, `/animations` e `/layouts`; selo de origem no detalhe; busca global por fonte |
| F4 | **Lote P1 de componentes** (B) | os 9 componentes novos + a data table com modo cartões e coluna de ações |
| F5 | **Lote P2 de enriquecimentos** (B) | variantes nos componentes existentes (botão com motivo, dialog seguro, drawer inline, toast.promise, skeleton automático, tabs com overflow) |
| F6 | **Novos layouts** (B) | App shell, Master–detail, Settings com save-bar, Permissões com árvore, Checkout, Pricing, Error pages |
| F7 | **Animações** (B) | ~12 animações do Orthos no Animation Lab (scramble, flip-words, marquee, tilt, flip, magnético, morph, aurora, contagem…) |
| F8 | **Guias de padrão** | hierarquia de feedback e os quatro estados de dados, como páginas de documentação com exemplos vivos |
| F9 | *(opcional)* **Espécimes vivos do Orthos** (C) | iframe isolado com uma cópia estática e versionada; só se a cópia for autorizada |
| F10 | *(opcional)* **Capturas do 4Selet e do 4Squad** | ambiente descartável fora dos repositórios, com dados fictícios; só com autorização |

### 2.2 Módulos afetados

| Módulo | Mudança |
|---|---|
| Component Library | novos componentes, variantes, filtro e selo de origem |
| Animation Lab | novas animações, com a mesma `AnimationDefinition` |
| Layout Gallery | novos layouts; upgrades em Dashboard, AdminTable, Settings, Permissions e Users |
| Busca global / Command palette | faceta de origem, tipo "source" |
| Inspiration Board | sem mudança estrutural; as fichas D usam um modelo parecido, mas vivem em `/sources` (são dados do catálogo, não do usuário) |
| Dashboard | card "Fontes" com a cobertura |
| Navegação | item "Sources" na sidebar |
| Code Playground | sem mudança |

### 2.3 Importação, preview, isolamento e cópia

- **Importação:** nenhuma. Cada peça é reescrita em `src/catalog/components/<id>/` seguindo `defineComponent`, com `reference` apontando para a fonte e `origin: SourceOrigin`.
- **Preview:** o canvas atual do Playground (grade de construção, temas, controles).
- **Isolamento:**
  - B não precisa de isolamento, porque é código nativo;
  - C (opcional) usa iframe `sandbox="allow-scripts"` e tema via `postMessage` (ver [integration-strategy.md §5](integration-strategy.md#5-isolamento-técnico-se-a-estratégia-c-for-aprovada)).
- **Copiar/adaptar:** o botão de copiar entrega o código **THOTH** reconstruído, nunca o original. A ficha mostra "adaptações" (tokens, a11y corrigida, Radix removido).
- **Independência:**
  - nenhum import, `fetch` ou leitura de disco dos diretórios originais;
  - capturas e cópias autorizadas ficam versionadas dentro do THOTH;
  - um teste de build com as pastas de origem renomeadas comprova a independência.

### 2.4 Arquivos a criar ou alterar (estimativa)

| Arquivo | Ação |
|---|---|
| `src/catalog/types.ts` | + `SourceOrigin`, campo `origin?` nas três definições |
| `src/catalog/sources.ts` | novo: registro das 3 fontes |
| `src/catalog/screens-reference.ts` | novo: fichas D (29 telas) |
| `src/catalog/components/{badge,avatar,alert,stat-card,confirm,save-bar,segmented,date-picker,stepper}/` | novos (definition + componente) |
| `src/catalog/components/data-table/*`, `button/*`, `dialog/*`, `drawer/*`, `toast/*`, `skeleton/*`, `tabs/*` | variantes |
| `src/catalog/components/registry.ts`, `categories.ts` | registrar e criar categorias |
| `src/catalog/animations/definitions/text-effects.tsx`, `depth.tsx` | novos grupos |
| `src/catalog/layouts/screens/{AppShell,MasterDetail,Checkout,Pricing,ErrorPages}.tsx` + `registry.ts` | novos layouts |
| `src/routes/sources/index.tsx`, `src/routes/sources/$sourceId.tsx` | módulo Sources |
| `src/features/search/search-index.ts`, `src/components/app/navigation.ts` | faceta e navegação |
| `src/lib/use-dirty.ts`, `use-delayed-visible.ts` | hooks |
| `public/sources/screens/*` | capturas (as do Orthos já existem em `docs/reference-ecosystem/captures/`) |
| `docs/ADDING_CONTENT.md`, `docs/ARCHITECTURE.md` | documentar origem e fontes |

Não há dependências novas. A estratégia B não precisa de Radix, Bootstrap, jQuery ou Hugeicons.

### 2.5 Riscos

| Risco | Mitigação |
|---|---|
| Licença não autorizada para cópia | B por padrão; A e C só por item autorizado; registro em `origin.license` |
| Escopo grande demais | entregar em lotes (abaixo), com deploy e validação visual por lote |
| Perder a identidade THOTH ao reproduzir | só tokens THOTH; revisão visual contra o guia da marca |
| CSS e JS do Orthos vazarem para o app | nunca importar no documento; só iframe sem `allow-same-origin` |
| Regressão em componentes existentes | variantes aditivas (props novas com padrão = comportamento atual); testes reais com ponteiro em 10 resoluções |
| Dados pessoais nas capturas | só o Orthos (dados fictícios); 4Selet e 4Squad só em ambiente descartável sem dados de produção |
| Bundle maior | componentes por rota (já é o padrão); o iframe C carrega sob demanda |

### 2.6 Ordem de implementação sugerida

| Lote | Conteúdo | Resultado |
|---|---|---|
| **1** | F1 + F2 (sem capturas novas) + F3 | infraestrutura de origem e módulo Sources com as 3 fontes e as 4 fichas do Orthos |
| **2** | F4: os 9 componentes P1 | maior ganho de cobertura |
| **3** | F4: data table responsiva + F5 (enriquecimentos) | catálogo existente amadurece |
| **4** | F6: layouts App shell, Master–detail, Settings e Permissões | padrões administrativos do 4Squad e do 4Selet |
| **5** | F7 + F8: animações e guias de padrão | Animation Lab e documentação |
| **6** | F6 restante (Checkout, Pricing, Error pages) + P2 restantes | completude |
| *opcional* | F9, F10 | dependem de autorização específica |

Cada lote termina com typecheck, build, verificação real no navegador (cliques de ponteiro, 10 resoluções, os dois temas) e deploy.

## 3. Decisões que preciso de você

1. **Aprovar a Fase 2**, no todo ou por lotes, e a ordem acima.
2. **Licença:** autoriza que eu **copie e adapte** código literal das três fontes (você é o titular)? Ou mantemos só a **reconstrução independente**? A recomendação é reconstrução por padrão, com cópia pontual autorizada.
3. **Módulo Sources** separado (híbrido, recomendado) ou só a faceta de origem dentro dos módulos existentes?
4. **Opcionais:** espécimes vivos do Orthos em iframe (F9)? Capturas do 4Selet e do 4Squad em ambiente descartável (F10)?
5. **Idioma da interface:** o THOTH está em inglês e as fontes em pt-BR. Os componentes reconstruídos seguem em inglês, como manda a convenção do THOTH?

## 4. Lote 1 — entregue

| Item | Onde |
|---|---|
| F1 · Metadata de origem | `src/catalog/sources/` com 3 fontes, 86 capacidades e 29 fichas de tela; tipos `SourceOrigin`, `SourceCapability` e `SourceScreen` |
| F2 · Módulo Sources | `/sources`: visão geral, cobertura e lacunas P1. `/sources/:id`: fatos, licença, cobertura e as abas Capabilities (filtro por status), Screens (fichas com captura ou "documentada pelo código") e Captures (só Orthos) |
| F3 · Faceta de origem | filtro "Equivalent in" em `/components`, `/animations` e `/layouts`; seção "In the source projects" no detalhe de componente e de layout; tipo "Sources" na busca global (Ctrl+K), com deep link `#cap-<id>` |

Decisões tomadas no Lote 1:

- **Relação honesta.** Nenhum item atual foi derivado das fontes, então toda ligação aparece como `equivalent` (mesmo papel, construído de forma independente). `derived` fica para os itens reconstruídos nos lotes seguintes.
- **Sem campo nas definições.** A origem é calculada a partir do registro de capacidades, para não tocar nos arquivos de definição (que outra sessão estava editando) e manter um único ponto de verdade.
- **Detalhe de animação.** A seção "In the source projects" só aparece quando a animação tem equivalente. Ela foi adicionada depois que a auditoria 02 terminou de editar esse arquivo.
- **Capturas.** As 15 do Orthos foram copiadas para `public/sources/orthos/`. Nenhuma captura nova foi feita.

## 5. Lote 2 — entregue

Os 9 componentes P1, reconstruídos nativamente em React + tokens THOTH, sem código copiado das fontes (relação `derived` em `src/catalog/sources/capabilities.ts`):

| Componente | Pasta | Categoria | Principais referências |
|---|---|---|---|
| Status Badge | `components/badge/` | Badges & Avatars (nova) | 4Selet StatusBadge, 4Squad Selo, Orthos Selo |
| Avatar + AvatarStack | `components/avatar/` | Badges & Avatars | 4Squad Avatar/PilhaAvatares, Orthos, 4Selet |
| Alert | `components/alert/` | Alerts (nova) | 4Selet Banner, 4Squad Aviso, Orthos Alerta |
| Segmented Control | `components/segmented/` | Radio Groups | 4Squad Segmentado, Orthos |
| Stepper | `components/stepper/` | Navigation | 4Squad JanelaPassos, Orthos Etapas |
| Stat Card + Sparkline | `components/stat-card/` | Cards | 4Selet MetricCard/MetricDelta/Sparkline, 4Squad CartaoNumero, Orthos |
| Confirm & Alert (`useConfirm`) | `components/confirm/` | Modals | Orthos `confirm()`, 4Squad Confirmar |
| Unsaved Changes Bar + `useDirty` | `components/save-bar/` | Form Patterns (nova) | 4Selet SaveBar/form-dirty, Orthos dirty, 4Squad |
| Date Picker + Calendar | `components/date-picker/` | Date Pickers (nova) | Orthos datepicker/daterange, 4Squad Periodo, 4Selet DatePicker |

O que se manteve das fontes e o que mudou:

- **Ideias de UX mantidas:**
  - o delta colorido pelo significado (`goodWhen`);
  - a barra que só existe com alterações pendentes;
  - o confirm que fica aberto e mostra o erro quando a ação falha;
  - "type to confirm";
  - os presets de período;
  - o stepper que, estreito, vira "Step N of M".
- **Dívidas não replicadas:**
  - ids fixos;
  - erros sem anúncio;
  - combobox sem papéis ARIA (4Selet);
  - dependência de Radix (4Squad);
  - CSS global (Orthos).

Ajustes feitos junto:

- **Troca de tema suave:** os botões mudavam de cor depois do resto da tela, por causa das próprias transições. Agora a troca congela as transições e faz um crossfade único (View Transitions API). Com movimento reduzido, a troca é instantânea.
- **Formatação determinística:** BarChart, LineChart, StatCard e Calendar usam `en-US` como locale padrão (configurável), para o texto do servidor e do cliente ser o mesmo, evitando erro de hydration em navegadores pt-BR.

## 6. Lote 3 — entregue

São melhorias aditivas em componentes que também formam o kit de interface do próprio THOTH. Sem as props novas, cada componente se comporta exatamente como antes.

| Componente | O que ganhou | Props novas | Referências |
|---|---|---|---|
| Data Table | ações de linha (ícones inline + menu "…") numa coluna fixa à direita; modo cartões abaixo de 36rem de container, com rótulo por valor e papéis ARIA explícitos; demo de remover com "Desfazer" no toast | `rowActions`, `layout: 'scroll' \| 'cards'`, `Column.primary` | 4Selet Table, 4Squad `.b-tabela`, Orthos tabela + stack |
| Button | estado bloqueado que explica o motivo (focável, `aria-disabled`, motivo em `aria-describedby`, balão no hover, foco ou clique) | `disabledReason` | 4Squad Botao (`motivo` / `aoFaltar`) |
| Dialog | se não pode fechar pelo fundo (ex.: formulário editado), o clique fora dá um "pulso" no painel | — (comportamento de `dismissible={false}`) | 4Squad Janela segura |
| Drawer | modo não modal (sem véu, página utilizável) para detalhe ao lado de uma lista; navegação anterior/próximo com posição | `modal`, `onPrevious`, `onNext`, `position` | 4Squad PainelLateral, 4Selet DetailSheet |
| Toast | `promise()` (carregando → sucesso/erro no mesmo toast), `update()`, variante `loading`, arrastar para dispensar | API `promise`, `update` | Orthos `toast.promise` e swipe |
| Skeleton | `SkeletonFrom`: o conteúdo real vira o próprio esqueleto (`aria-busy` + `inert`) | componente `SkeletonFrom` | Orthos esqueleto automático |
| Tabs | setas nas bordas quando as abas transbordam; a aba selecionada sempre rola para a vista | — (automático) | Orthos abas com rolagem, 4Selet tabs-overflow, 4Squad Abas |

Correções feitas junto (encontradas nos testes do lote):

- **Toasts no canto errado (bug anterior):** a região de toasts é um `[popover]`, e o estilo padrão do navegador dá `inset: 0` a popovers. Com só `bottom`/`right` definidos, `top`/`left` venciam e todo toast do app aparecia colado no canto superior esquerdo, sobre o cabeçalho. Agora as posições resetam o `inset`.
- **Drawer não modal sob o cabeçalho:** um `<dialog>` não modal não vai para a top layer, então ficava preso no contexto de empilhamento do palco. Agora ele é renderizado via portal no `<body>`.

## 7. Lote 4 — entregue

| Layout | Tipo | O que traz | Referências |
|---|---|---|---|
| **App Shell** (`app-shell`) | novo | menu lateral que recolhe para um trilho de ícones de 56px e se abre ao passar o mouse (com atraso, para não disparar de passagem); largura redimensionável de 200 a 360px, arrastando ou com ← → (`role="separator"`); contadores e pontos de atenção; seletor de workspace; abaixo de 768px de moldura vira uma gaveta modal com véu e Esc | 4Squad MenuLateral/GavetaMenu, 4Selet Sidebar + sidebar-resize, Orthos menu lateral |
| **Master–Detail** (`master-detail`) | novo | lista com busca, filtro segmentado com contagens, ↑ ↓ para navegar; detalhe com "3 of 6" e anterior/próximo; conversa e resposta; em molduras estreitas, um painel por vez com "Voltar" | 4Selet detail sheet, 4Squad Aprovações/PainelLateral |
| **Settings** (`settings`) | refeito | valores controlados com `useDirty` e `SaveBar`: a barra só existe enquanto algo difere do salvo, mostra quantas alterações, Descartar restaura, ⌘/Ctrl+S salva; um ponto marca as seções com edições pendentes; navegação de seções funcional | 4Selet Section + SaveBar, Orthos dirty |
| **Roles & Permissions** (`permissions-matrix`) | ampliado | nova visão "By role" com árvore: marcar uma permissão concede a área, desmarcar a área limpa as filhas, estado misto, permissões só do owner travadas com o motivo, "N of M" por papel, "Reset to default"; a matriz original continua como segunda visão; uma única barra de salvar para as duas | 4Squad PermissoesPessoa/Papeis |

As telas ficam dentro da moldura escalada da galeria, então gavetas e sobreposições usam posicionamento absoluto dentro da própria tela (sem `fixed` nem portais), e respondem à largura da moldura por container queries.

Correções feitas junto:

- **Página de detalhe de layout transbordando a 375px:** a coluna "Structure" não tinha `min-w-0`, e os caminhos em mono do painel "In the source projects" alargavam a grade. Afetava os layouts com equivalentes nas fontes.
- **Estado misto na árvore de permissões:** uma área parcial agora fica desmarcada com o traço de "misto", então clicar nela concede a área inteira (a convenção), em vez de limpá-la.

## 8. Lote 5 — entregue

**Animation Lab:** passou de 26 para 37 animações, com a nova categoria "Ambient". Todas foram reconstruídas em React + Motion ou CSS, tomando o Orthos (e o 4Selet, na grade cintilante) como referência, sem cópia de código.

| Animação | Categoria | Disparo | Engine |
|---|---|---|---|
| Text Scramble | Text | timeline | JS (rAF) |
| Text Shimmer | Text | timeline | CSS |
| 3D Flip Words | Text | timeline | Motion |
| 3D Tilt Card | Hover | hover | Motion (springs) |
| Cursor Spotlight | Hover | hover | CSS (variáveis) |
| Flip Card | Click | press | Motion |
| Menu ↔ Close Morph | Micro | press | Motion |
| Marquee | Ambient | timeline | CSS |
| Aurora Background | Ambient | timeline | CSS |
| Retro Perspective Grid | Ambient | timeline | CSS |
| Flickering Grid | Ambient | timeline | Canvas |

Cada animação traz controles, um quadro estático quando parada, código copiável com `prefers-reduced-motion` e acessibilidade: o texto real como nome acessível, `aria-pressed`/`aria-expanded` nos alternadores e as decorações em `aria-hidden`.

**Guias (`/guides`):** um módulo novo em Library, com atalho `g u`.

- **Feedback Hierarchy:** seis níveis, da conta inteira até a ação destrutiva, cada um com um exemplo ao vivo (banner, alerta, selo, toast, alert dialog e confirm), quando usar, quando não usar, e as regras gerais.
- **Four Data States:** um mesmo cartão em Loading, Empty, Error, Error + data e Ready, com "Try again" que passa por Loading. Inclui um roteiro para escolher o estado.

As duas fichas de padrão do 4Squad ("hierarquia de feedback" e "quatro estados") agora apontam para esses guias, pelo novo tipo `guide` no registro de fontes.

Correções feitas junto:

- **Hydration no EasingCurve (bug anterior):** o caminho da curva de mola era gerado com dígitos completos, e `Math.exp`/`cos` divergem nas últimas casas entre o Node e o navegador. Isso dava erro de hydration em toda animação com mola. As coordenadas agora são arredondadas para duas casas.
- **SkeletonFrom:** selos e avatares coloridos mantinham a cor no esqueleto. Agora wrappers inline perdem o fundo, e `role="img"`/`data-bone` viram um osso único.

## 9. Lote 6a — entregue

**Layouts:** a galeria passou de 12 para 15 telas, com as categorias novas "Commerce" e "States".

| Layout | Categoria | O que traz | Referências |
|---|---|---|---|
| **Checkout** (`checkout`) | Commerce | bandeira do cartão detectada enquanto se digita, máscaras de número, validade e CVC, cupom (`THOTH20`), resumo do pedido; a validação acontece ao enviar, lista os erros e leva o foco ao primeiro campo inválido; estado de sucesso com o final do cartão | Orthos checkout |
| **Pricing** (`pricing`) | Commerce | mensal/anual em `SegmentedControl` com a economia anual, três planos com destaque, tabela comparativa e FAQ em `Accordion` | Orthos pricing |
| **Error pages** (`error-pages`) | States | 404, 403, 401, 500, 503 e offline num mesmo shell, cada um com o que aconteceu, de quem é a culpa e uma única ação útil; o 503 conta os segundos até tentar de novo, o 500 traz um ID de erro copiável | 4Squad páginas de erro |

**Componentes:** a biblioteca passou de 35 para 48 componentes, todos nas categorias existentes.

| Componente | Categoria | O que traz |
|---|---|---|
| Number Field | Inputs | `role="spinbutton"`, botões com repetição ao segurar, ↑ ↓, Shift ×10, Home/End, valor limitado ao sair do campo |
| Slider | Inputs | `input range` nativo, preenchimento por variável CSS, marcas e valor formatado |
| Password Field | Inputs | mostrar/ocultar com `aria-pressed`, regras com estado e medidor de força ("N of M requirements met") |
| Money Input | Inputs | valor em centavos digitado como numa caixa registradora, colar valores, taxa, mínimo e máximo com mensagens |
| File Dropzone | Inputs | arrastar ou escolher, `accept` e tamanho máximo, arquivos recusados com o motivo |
| Choice Cards | Radio Groups | `fieldset` com rádios reais, selo, descrição e opção indisponível com o motivo |
| Tag & People Input | Selects | combobox com chips, sugestões com avatar, tags livres, limite, Backspace remove a última |
| Toggle Group & Toolbar | Buttons | seleção única ou múltipla; toolbar com um único ponto de tabulação (roving tabindex) e separadores |
| Context Menu | Dropdowns | clique direito ou Shift+F10, abre no ponteiro, navegação por setas, item destrutivo |
| Hover Card | Popovers | atrasos de entrada e saída, Esc fecha, conteúdo ligado por `aria-describedby` |
| Guided Tour | Popovers | destaque do alvo, cartão com "Step N of M", ← →, Esc pula e devolve o foco |
| Timeline | Navigation | estados feito, atual, falhou e futuro; variante de progresso |
| Banner Queue | Alerts | fila por prioridade, "1 of N", dispensar |

**Hooks e melhorias:**

- **Spinner:** nova prop `delay`, para o indicador só aparecer se a espera passar do atraso (sem piscar em respostas rápidas). Cobre o "delayed visible" do 4Selet.
- **Drawer (bottom sheet):** fecha ao arrastar a alça para baixo além de um quarto da altura, ou com um gesto rápido. Cobre o "touch" do 4Squad.

**Fontes:** as 16 capacidades correspondentes foram marcadas como cobertas (relação "derived", lote 6). As telas de checkout e pricing do Orthos e de erros do 4Squad agora apontam para os novos layouts.

Correções feitas junto:

- **Guided Tour:** ao fechar, o foco voltava ao próprio cartão em vez do botão que abriu o tour. A posição do foco agora é guardada antes de o cartão recebê-lo.
- **Money Input:** dependia de `keydown`, que teclados virtuais não enviam. Agora interpreta os dígitos no `onChange`.
- **Contraste:** Banner Queue e Timeline tinham texto ilegível no tema claro. Agora usam cores fixas sobre os fundos de tom.
- **Tag Input:** o avatar repetia o nome no nome acessível do chip. Agora está em `aria-hidden`.
- **Context Menu:** duas instâncias na mesma página geravam ids repetidos. Agora usam `useId`.

## 10. Lote 6b — entregue

**Management Table** (`admin-table`, antes "Admin Data Table"): a tela de faturas virou a composição completa de gestão e cobre os três padrões que faltavam.

| Padrão | O que a tela faz | Referências |
|---|---|---|
| KPIs que filtram (`filter-counts`) | quatro blocos (todas, atrasadas, rascunhos, pagas) com total e quantidade; pressionar um filtra a tabela (`aria-pressed`) e pressionar de novo limpa; os números seguem os outros filtros | 4Squad FiltroNumeros |
| Filtros com contagens (`filter-counts`) | cliente (multi-seleção) e período mostram quantas faturas cada opção deixaria; cada contagem ignora o próprio filtro e respeita os demais, inclusive o status | 4Squad FiltroMenu |
| Barra que vira sheet (`filter-sheet`) | abaixo de 768px de moldura, só a busca fica na barra e o resto vai para um bottom sheet com caixas e rádios com contagens; as escolhas são um rascunho, o rodapé diz "Show N invoices" e só aplica ao pressionar; Esc ou o fundo fecham e o foco volta ao botão "Filters (n)" | 4Selet TableFilter + filter-offcanvas |
| Tela de gestão (`management-table`) | busca, chips removíveis com "Clear all", ordenação, ações por linha (lembrete só quando atrasada, excluir desabilitado quando paga), paginação real com "Showing 1–8 of 24", cartões abaixo de 36rem e estado vazio inline com "Clear filters" | 4Selet Minhas vendas, 4Squad Equipe |

**Melhorias P2** (todas reconstruídas sem cópia de código):

| Capacidade | Componente | O que entrou |
|---|---|---|
| Text field | Text Field | `prefix`/`suffix` como texto fixo ligado ao campo (entram na descrição acessível) e contador `showCount` com `maxLength`, que só anuncia quando falta pouco |
| Select | Select | grupos de opções (`group`, com `role="group"` rotulado) e typeahead também com a lista fechada, como no `<select>` nativo; repetir a letra alterna entre as opções |
| Combobox | Combobox | novo `MultiCombobox`: caixas de seleção, Enter alterna e mantém a lista aberta, contagem no campo e "Clear" |
| One-time code | One-time Code | `status` verifying/error/success: células somente leitura e `aria-busy` ao verificar, tremida única no erro (sem ela com movimento reduzido) com foco de volta à primeira célula, mensagens numa região `polite` |
| Dropdown menu | Dropdown Menu | submenus (→/Enter abre, ←/Esc volta um nível, abertura por hover com atraso) e typeahead de várias letras |
| Tooltip & popover | Tooltip, Popover | janela de aquecimento compartilhada (`skipDelay`): depois de um tooltip, o vizinho abre sem atraso; Popover com `sheetBelow` vira bottom sheet modal em telas estreitas |
| Empty state | Empty State | níveis `inline` (linha de tabela, `role="status"`) e `page` (tela inteira, `h1`), além dos existentes |
| Two-layer card | Card | novo `LayerCard`: casca com barra de título e rodapé em volta de um cartão interno |
| Progress & loading | Progress | `delay` no indeterminado (nada aparece em respostas rápidas) e novo `Meter` sobre um `<meter>` nativo para cotas e capacidade |
| Charts | Line Chart, Bar Chart | comparação com o período anterior (linha tracejada e variação no tooltip), linha de meta com "N to go" por barra, e alternância Chart/Table que mostra os mesmos dados como tabela |

Com isso, todas as capacidades P1 e P2 do inventário estão cobertas. Ficam 17 itens P3 (14 lacunas e 3 melhorias), como backlog.

Correções feitas junto:

- **Dropdown Menu:** o Escape fechava o menu sem devolver o foco ao botão, ao contrário do que a documentação dizia. O `useDismiss` agora informa o motivo (`pointer` ou `escape`), e só o Escape devolve o foco.
- **Dropdown Menu e Select:** o typeahead continuava a palavra anterior depois de uma seta (por exemplo, "m", ↓, "s" procurava "ms"). Qualquer tecla de navegação agora reinicia a busca.
- **Dropdown Menu:** o painel nasce invisível até ser posicionado, e o foco às vezes não entrava. O foco agora vai no quadro seguinte.
- **One-time Code (bug anterior):** redigitar o mesmo caractere numa célula preenchida não avançava, porque o valor não mudava e o `onChange` não disparava. Agora avança, e na última célula reenvia o código (útil para tentar de novo depois de um erro).

