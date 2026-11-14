# Inventário consolidado de componentes

Cruza as três fontes com o catálogo atual do THOTH: 26 componentes, 26 animações, 10 layouts e 6 exemplos. Os inventários completos de cada fonte estão em:
- [orthos-analysis.md](orthos-analysis.md)
- [4selet-v2-analysis.md](4selet-v2-analysis.md)
- [4squad-analysis.md](4squad-analysis.md)

## Legenda

**Colunas de fonte** (Orthos, 4Selet V2, 4Squad): nome da peça na fonte, ou "—" quando não existe.

**Estratégia** (detalhes em [integration-strategy.md](integration-strategy.md)):
- **A**: importação ou adaptação direta do código;
- **B**: reprodução nativa em React com tokens THOTH;
- **C**: incorporação isolada (iframe/sandbox);
- **D**: referência em tela cheia.

**Prioridade:**
- **P1**: lacuna real e frequente em produtos;
- **P2**: amplia um componente existente;
- **P3**: nicho ou vitrine.

**Classificação:** 1 componente base · 2 componente composto · 3 padrão de interface · 4 tela/modelo · 5 animação · 6 utilitário/hook.

---

## 1. Já existe no THOTH: enriquecer com variações

| Capacidade | THOTH | Orthos | 4Selet V2 | 4Squad | Melhor referência | Estr. | Prior. | O que acrescentar |
|---|---|---|---|---|---|---|---|---|
| Botão | `button` | Botão (shimmer, square) | Button (16 variantes) | Botao (`motivo` / `aoFaltar`) | 4Squad | B | P2 | estado "motivo": botão que explica o que falta em vez de `disabled` |
| Campo de texto | `text-field` | Campo + contador | Input (prefixo, sufixo, máscara) | CampoTexto / CampoSenha | Orthos | B | P2 | contador com `aria-live`, prefixo e sufixo |
| Select | `select` | Lista de opções (busca por digitação) | Select2 / TomSelect | CampoSelecao (Radix) | Orthos | B | P2 | busca por digitação, optgroup |
| Combobox | `combobox` | Busca com lista | Combobox / FilterDropdown | — | Orthos | B | P2 | multisseleção com checkbox e "Limpar" |
| OTP | `otp-input` | otp (input único, estados) | InputOTP | CampoCodigo | Orthos | B | P2 | estados pending, error e success; input único `one-time-code` |
| Checkbox / rádio / switch | 3 componentes | choice | CheckBox / Switch | Marcador | 4Squad | B | P3 | marcação animada |
| Tabs | `tabs` | Abas + rolagem automática | Tabs + overflow com setas | Abas (contador, esmaecido) | 4Squad / 4Selet | B | P2 | overflow com setas e fade; contador por aba |
| Dropdown menu | `dropdown-menu` | Menu (letra inicial) | DropdownMenu (submenu) | MenuAcoes (perigo → confirmar) | Orthos | B | P2 | submenu; navegação por letra; item destrutivo com confirmação |
| Accordion | `accordion` | Acordeão (multiple) | Accordion | CartaoRecolhivel | — | — | — | coberto |
| Dialog | `dialog` | Diálogo (`aria-busy` segura aberto) | LayerDialog (sm–xl) | Janela "segura" (pulsa) | 4Squad | B | P2 | janela segura: não fecha por clique fora depois de editar |
| Drawer | `drawer` | Painel lateral | DetailSheet (linhas de dado + skeleton) | PainelLateral (inline / offcanvas, setas) | 4Selet + 4Squad | B | P2 | modo inline sem véu; navegar ← →; linhas de detalhe |
| Tooltip / popover | `tooltip`, `popover` | Dica, balão, **hovercard** | tooltip "warm window" | BalaoPrevia, PainelFlutuante | Orthos | B | P2 | hovercard; janela de aquecimento entre dicas |
| Toast | `toast` | toast.promise, swipe, pill, Alt+T | SweetAlert2 | AvisosRapidos | Orthos | B | P2 | `promise`, arrastar para dispensar, atalho de foco |
| Data table | `data-table` | ordenação, seleção em massa, "Desfazer" | Table composta, ações fixas, vira cartões | `.b-tabela` (vagas de ação) | 4Selet + 4Squad | B | **P1** | modo cartões responsivo; coluna de ações fixa; menu de linha; desfazer |
| Breadcrumbs / paginação | `breadcrumbs-pagination` | trilha + pager | PageHeader + TablePagination | Trilha (`max` com "…") + VerMais | 4Squad | B | P3 | colapso do meio; "ver mais" |
| Skeleton | `skeleton` | **esqueleto automático** (lê o DOM) | placeholder-glow | Esqueletos com a forma real | Orthos | B | P2 | esqueleto gerado a partir do conteúdo |
| Empty state | `empty-state` | Estado vazio | EmptyPlaceholder (ilustração) + ChartEmpty | Vazio + SemValor + DiaVazio | 4Selet | B | P2 | três níveis: linha, gráfico e página |
| Progresso / spinner | `progress`, `spinner` | barra, anel, pontos, orbit | Meter | Carregando (atraso de 250ms) | 4Squad | B | P2 | espera com atraso mínimo; `<meter>` |
| Gráficos | `line-chart`, `bar-chart` | área com comparação, hbars, meta, stack | Sparkline, Donut | Graficos (área, colunas, horas, empilhada, meta) | 4Squad | B | P2 | comparação com período anterior; "Ver tabela"; rosca; meta |
| Copy | `copy-button` | Campo copiável | ShareableLink | CampoCopiavel | 4Squad | B | P3 | variante campo |

## 2. Lacunas do THOTH: novos componentes

| Capacidade | Orthos | 4Selet V2 | 4Squad | Melhor referência | Classe | Estr. | Prior. |
|---|---|---|---|---|---|---|---|
| **Badge / status** | Selo e tecla | StatusBadge | Selo | 4Selet | 1 | B | **P1** |
| **Avatar + pilha** | Avatar | UserAvatar | Avatar / PilhaAvatares | 4Squad | 1 | B | **P1** |
| **Alerta inline / banner** | Alerta e faixa | Banner | Aviso | 4Selet | 1 | B | **P1** |
| **KPI / stat card** (delta + sparkline) | Cartões de indicadores | MetricCard + MetricDelta + Sparkline | CartaoNumero | 4Selet | 2 | B | **P1** |
| **Confirmar / alertar** (API imperativa por Promise) | `Orthos.confirm` / `alert` | SweetAlert | Confirmar / alertar | Orthos | 2 | B | **P1** |
| **Barra de alterações não salvas** (`useDirty` + SaveBar) | Alterações não salvas | SaveBar + form-dirty | `useAvisoAoSair` | 4Selet | 3 + 6 | B | **P1** |
| **Controle segmentado** | Segmentado | — | Segmentado | 4Squad | 1 | B | **P1** |
| **Seletor de data / intervalo** | Datepicker, Daterange | DatePicker (atalhos) | CampoDataHora, FiltroPeriodo | Orthos | 2 | B | **P1** |
| **Stepper / wizard** | Etapas | — | JanelaPassos, LinhaDoTempo | 4Squad | 2 | B | P1 |
| **Dropzone / upload** | Envio de arquivos | Medias | AreaEnvio, SeletorArquivos | Orthos | 2 | B | P2 |
| Campo numérico | number-field | — | — | Orthos | 1 | B | P2 |
| Slider | slider | — | — | Orthos | 1 | B | P2 |
| Toggle / toggle group / toolbar | toggle, toolbar | — | — | Orthos | 1 | B | P2 |
| Pessoas e tags (multisseleção com chips) | people, tags | — | SeletorPessoas | Orthos | 2 | B | P2 |
| Campo de senha com regras | password | Input password | CampoSenha + Requisito | Orthos | 2 | B | P2 |
| Campo de dinheiro | money | **MoneyInput** | — | 4Selet / Orthos | 2 | B | P2 |
| Escolha em cartões | choice-cards | — | EscolhaCartoes | 4Squad | 1 | B | P2 |
| Menu de contexto / menubar | contextmenu, menubar | — | — | Orthos | 2 | B | P2 |
| Hovercard | hovercard | — | BalaoPrevia | Orthos | 1 | B | P2 |
| Linha do tempo | Linha do tempo | — | LinhaDoTempo | Orthos | 1 | B | P2 |
| Páginas de erro / resultado | result (8 códigos) | — | PaginaErro | Orthos | 4 | B | P2 |
| Faixas em fila (banners de sistema) | banners | banners-carousel | FaixasTopo | 4Squad | 2 | B | P2 |
| Tour guiado | tour | Driver.js | Tour, ConviteTour, PainelPassos | 4Squad | 3 | B | P2 |
| Espera longa / sincronizando | wait, sync | — | EsperaLonga, Sincronizando | Orthos | 1 | B | P3 |
| Conversa / chat | chat, conversation | — | Conversa | Orthos | 2 | B | P3 |
| Calendário mensal com arrastar | — | — | CalendarioMes | 4Squad | 2 | B | P3 |
| Filtro com contagem / KPIs filtrantes | — | FilterDropdown | FiltroMenu, FiltroNumeros | 4Squad | 3 | B | P2 |
| Barra de filtros que recolhe para sheet | — | TableFilter + filter-offcanvas | — | 4Selet | 3 | B | P2 |
| Rosca (donut) | — | DonutChart | — | 4Selet | 2 | B | P3 |
| Telefone com país | phone | InputPhone | — | Orthos | 2 | B | P3 |
| Carrossel / galeria / lightbox | carousel, gallery | — | — | Orthos | 2 | B ou C | P3 |
| Player de vídeo | video | — | — | Orthos | 2 | C | P3 |
| Editor com IA | ai-editor | — | — | Orthos | 2 | C | P3 |
| Paleta de cores 3D | palette | — | SeletorCor | Orthos | 2 | C | P3 |
| LayerCard (superfície em duas camadas) | — | **LayerCard** | Cartao (2 camadas) | 4Selet | 1 | B | P2 (variante de `card`) |
| Recorte de foto | — | ImageCropper | RecorteFoto | 4Squad | 2 | B | P3 |

## 3. Animações (Animation Lab)

Hoje o THOTH tem 26 animações em três grupos: entrada e saída, interação e sequências.

| Animação | Fonte | Engine sugerida | Estr. | Prior. |
|---|---|---|---|---|
| Brilho e embaralhamento de texto | Orthos | CSS + JS | B | P2 |
| Palavras que viram em 3D | Orthos | Motion | B | P2 |
| Faixa rolante (marquee) | Orthos | CSS | B | P2 |
| Inclinação 3D (tilt) | Orthos | Motion | B | P2 |
| Cartão que vira (flip) | Orthos | Motion | B | P2 |
| Botão magnético | Orthos | Motion | B | P2 |
| Ícones que se transformam | Orthos | Motion (paths) | B | P2 |
| Fundo animado (aurora, `@property`) | Orthos | CSS | B | P3 |
| Grade retrô em perspectiva | Orthos | CSS | B | P3 |
| Faixa rolante 3D, esfera 3D, anel 3D | Orthos | CSS 3D | B ou C | P3 |
| Imagem em pontos (halftone) | Orthos | canvas | C | P3 |
| Grade cintilante (flickering grid) | 4Selet V2 | canvas | B | P3 |
| Contagem animada de número | Orthos (`number`) | Motion | B | P2 |

## 4. Utilitários e hooks (classe 6)

| Utilitário | Fonte | Uso no THOTH |
|---|---|---|
| `useDirty` (snapshot + comparação + nova linha de base) | 4Selet (`form-dirty.js`), Orthos (`dirty`) | SaveBar, Settings |
| `useDelayedVisible` (mostra a espera só depois de N ms, com mínimo) | 4Squad (`useEsperaVisivel`) | Spinner, Skeleton |
| `useCoarsePointer` / alvos de 44px | 4Squad (`toque.ts`) | todos os controles |
| `useDragToClose` (gaveta que fecha puxando) | 4Squad (`useArrastarParaFechar`) | Drawer bottom |
| `place()` (posicionamento de flutuantes) | Orthos | Popover, Tooltip, Hovercard |
| `useVisualViewport` (teclado virtual) | Orthos | Dialog e Drawer no celular |

## 5. Não importar

- Peças de domínio:
  - 4Squad: BotaoGerar, prévias de Instagram, TrocaDeAcesso, tons de post;
  - 4Selet: badges de pagamento, compra e saque, Medias.
- Código legado ou com dívida de acessibilidade:
  - Dialog e Sheet antigos do 4Selet;
  - `console/agente/` e `console/geracao/` do 4Squad.
- Mídia de terceiros: fotos Unsplash e vídeo Pexels do Orthos; vídeos de guia e fotos de entrada do 4Squad.
- Bibliotecas: Radix, Bootstrap, jQuery e plugins por CDN. O THOTH segue sem essas dependências.

## Totais

| | Quantidade |
|---|---|
| Capacidades analisadas | ~80 (sem contar as variantes) |
| Enriquecimentos de componentes existentes | 19 (o acordeão já está coberto) |
| Componentes novos | 36 (9 P1, 17 P2, 10 P3) |
| Animações novas | ~15 |
| Hooks utilitários | 6 |
