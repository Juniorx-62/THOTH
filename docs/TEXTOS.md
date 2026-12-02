# Textos da interface

Como escrever no THOTH. Vale para tudo o que aparece na tela: menus, títulos, botões, dicas, mensagens, descrições do catálogo e o conteúdo das demonstrações.

## Princípios

1. **Português do Brasil, para quem não é da área.** Quem nunca programou deve entender o que cada tela faz e o que acontece ao clicar. Prefira a palavra comum ao jargão. Quando o termo técnico for indispensável (React, CSS, propriedade), explique-o na primeira vez ou mostre-o como texto secundário.
2. **Diga o que a pessoa ganha ou faz.** Prefira "Copie o código para usar no seu projeto" a "Code export". Prefira "Passe o mouse para repetir" a "Hover to loop".
3. **Frases curtas e voz ativa.** Uma ideia por frase, sem rodeios.
4. **Botões e itens de menu usam o verbo no infinitivo:** Copiar, Baixar, Salvar, Abrir no editor. As instruções dentro de frases usam o imperativo: "Clique em Copiar".
5. **Títulos em caixa de frase:** "Como usar no seu projeto", não "Como Usar No Seu Projeto".
6. **Sem travessão (—) nos textos da interface.** Use vírgula, dois-pontos, parênteses ou ponto.
7. **Unidades separadas por espaço** ("300 ms", "375 px"). Datas no formato brasileiro (15/11/2026) e dinheiro em reais (R$ 1.234,56).
8. **Mensagens de erro dizem o que aconteceu e o que fazer.** "Não foi possível copiar. O navegador bloqueou a área de transferência; copie o texto manualmente."
9. **Estados vazios explicam a área e mostram o primeiro passo.** "Você ainda não tem favoritos. Toque na estrela de qualquer componente para guardá-lo aqui."

## O que não se traduz

- Nomes próprios: THOTH, React, Tailwind CSS, Motion, TanStack, Hugeicons, CodeMirror, HTML, CSS, JavaScript, TypeScript, IndexedDB, WCAG.
- Tudo o que é código: identificadores, nomes de propriedades e valores (`variant="primary"`), classes CSS, nomes de arquivos, ids e chaves de dados.
- Nomes de teclas: Ctrl, Shift, Alt, Esc, Enter, Tab.

Componentes e animações têm nome em português na tela ("Dica") e o termo usual em inglês ao lado ("Tooltip"); veja [Nomes das peças](#nomes-das-peças).

## Glossário da interface

| Inglês | Português |
|---|---|
| Dashboard | Início |
| Library | Biblioteca |
| Components | Componentes |
| HTML kit | Orthos UI |
| Animation Lab | Animações |
| Layouts / Layout Gallery | Modelos de tela |
| Guides | Guias |
| Playground (props) | Área de testes |
| Code Playground | Editor de código |
| Design System (Studio) | Sistema de design |
| Inspiration (Board) | Inspirações |
| Favorites | Favoritos |
| Settings | Configurações |
| Search | Buscar (ação), Busca (campo ou área) |
| Preview / Live preview | Prévia / Prévia ao vivo |
| Props | Propriedades |
| Controls | Controles |
| Variants | Variações |
| States | Estados |
| Source code | Código-fonte |
| Usage | Como usar |
| Dependencies | Dependências (pacotes que o código usa) |
| Reference | Referência |
| Keyboard & screen readers | Teclado e leitores de tela |
| Copy / Copied | Copiar / Copiado |
| Download | Baixar |
| Reset | Voltar ao padrão |
| Theme: light, dark, system | Tema: claro, escuro, do sistema |
| Reduced motion | Movimento reduzido |
| Viewport width: full, tablet, mobile | Largura da tela: total, tablet, celular |
| Canvas background: grid, plain, checker | Fundo: grade, liso, xadrez |
| Duration / Delay | Duração / Atraso |
| Easing | Curva de aceleração (easing) |
| Spring | Mola |
| Play / Pause / Restart / Loop | Reproduzir / Pausar / Reiniciar / Repetir |
| Snippet | Trecho salvo |
| Run / Auto-run | Executar / Executar ao editar |
| Design tokens | Tokens de design (valores de cor, fonte e espaçamento reutilizados em tudo) |
| Contrast | Contraste |
| Backup / Restore | Cópia de segurança / Restaurar |
| Toast | Aviso rápido |
| Tooltip | Dica |
| Popover | Balão |
| Dialog / Modal | Diálogo / Janela |
| Drawer / Sheet | Painel lateral |
| Dropdown menu | Menu suspenso |

## Nomes das peças

Cada componente e cada animação tem um **nome curto em português** (`name`), que é um substantivo e não uma descrição (“Dica”, e não “Texto que aparece ao passar o mouse”), e o **termo usual em inglês** (`term`: “Tooltip”). A tela mostra os dois, e a busca acha a peça por qualquer um. O que a peça faz vai na descrição. Quando não há nome consagrado em português, o nome traduz o termo de um jeito curto (“Ondulação” para *ripple*); termos que o mercado usa sem traduzir ficam iguais (“Dock”, “Kanban”). Os componentes também conservam o nome técnico do código (`techName(def)`, em `src/catalog/define.ts`), que aparece num selo na página.

Os nomes das animações estão em `src/catalog/catalog-index.json`. Os dos componentes:

| Nome na tela | Em inglês | Nome no código |
|---|---|---|
| Abas | Tabs | `Tabs` |
| Abas expansíveis | Expandable tabs | `ExpandableTabs` |
| Acordeão | Accordion | `Accordion` |
| Alerta | Alert | `Alert` |
| Alternador | Toggle group | `ToggleGroup` |
| Anel de progresso | Progress ring | `ProgressRing` |
| Antes e depois | Compare slider | `CompareSlider` |
| Autocompletar | Combobox | `Combobox` |
| Avaliação | Rating | `Rating` |
| Avatar | Avatar | `Avatar` |
| Aviso rápido | Toast | `Toast` |
| Balão | Popover | `Popover` |
| Balão de conversa | Chat bubble | `ChatBubble` |
| Barra de ações | Action bar | `ActionBar` |
| Barra de chamada | Huddle bar | `HuddleBar` |
| Barra de progresso | Progress bar | `Progress` |
| Barra de salvar | Save bar | `SaveBar` |
| Barra de tempo | Time scrubber | `TimeScrubber` |
| Bloco de código | Code block | `CodeBlock` |
| Bola arrastável | Draggable ball | `DragBall` |
| Botão | Button | `Button` |
| Botão de copiar | Copy button | `CopyButton` |
| Botão de gerar | Generate button | `GenerateButton` |
| Botão de segurar | Hold button | `HoldButton` |
| Botão dividido | Split button | `SplitButton` |
| Botão flutuante | Speed dial | `SpeedDial` |
| Botões de opção | Radio group | `RadioGroup` |
| Caixa de seleção | Checkbox | `Checkbox` |
| Campo com máscara | Masked input | `MaskInput` |
| Campo de assinatura | Signature pad | `SignaturePad` |
| Campo de etiquetas | Tag input | `TagInput` |
| Campo de hora | Time field | `TimeField` |
| Campo de moeda | Currency input | `MoneyInput` |
| Campo de prompt | Prompt input | `PromptInput` |
| Campo de senha | Password field | `PasswordField` |
| Campo de texto | Text field | `Input` |
| Campo numérico | Number field | `NumberField` |
| Carrossel | Carousel | `Carousel` |
| Cartão | Card | `Card` |
| Cartão de indicador | Stat card | `StatCard` |
| Cartão de prévia | Hover card | `HoverCard` |
| Cartões de escolha | Choice cards | `ChoiceCards` |
| Central de notificações | Notification center | `NotificationCenter` |
| Confirmação | Confirm dialog | `Confirm` |
| Conta dobrável | Folding bill | `FoldingBill` |
| Controle de volume | Volume control | `VolumeControl` |
| Controle deslizante | Slider | `Slider` |
| Controle segmentado | Segmented control | `SegmentedControl` |
| Código de verificação | OTP input | `OtpInput` |
| Código QR | QR code | `QrCode` |
| Deslizar para confirmar | Slide to confirm | `SlideConfirm` |
| Dica | Tooltip | `Tooltip` |
| Diálogo | Dialog | `Dialog` |
| Esqueleto | Skeleton | `Skeleton` |
| Estado vazio | Empty state | `EmptyState` |
| Etapas | Stepper | `Stepper` |
| Fila de avisos | Banner queue | `BannerQueue` |
| Galeria sanfona | Image accordion | `ImageAccordion` |
| Globo | Globe | `Globe` |
| Gradiente em malha | Mesh gradient | `MeshGradient` |
| Grupo de botões | Button group | `ButtonGroup` |
| Grupo de caixas de seleção | Checkbox group | `CheckboxGroup` |
| Grupo de campo | Input group | `InputGroup` |
| Gráfico de barras | Bar chart | `BarChart` |
| Gráfico de linha | Line chart | `LineChart` |
| Gráfico de radar | Radar chart | `RadarChart` |
| Gráfico de rosca | Donut chart | `DonutChart` |
| Indicador de carregamento | Spinner | `Spinner` |
| Interruptor | Switch | `Switch` |
| Linha do tempo | Timeline | `Timeline` |
| Lista compacta | Overflow list | `OverflowList` |
| Lista de dados | Data list | `DataList` |
| Lista de opções | Select | `Select` |
| Lista de verificação | Checklist | `Checklist` |
| Mapa de calor | Activity heatmap | `ActivityHeatmap` |
| Medidor de uso | Context meter | `ContextMeter` |
| Mensagem de voz | Voice note | `VoiceNote` |
| Menu de contexto | Context menu | `ContextMenu` |
| Menu de navegação | Navigation menu | `NavigationMenu` |
| Menu lateral | Sidebar | `Sidebar` |
| Menu suspenso | Dropdown menu | `DropdownMenu` |
| Moldura de dispositivo | Device frame | `DeviceFrame` |
| Moldura de proporção | Aspect ratio | `AspectFrame` |
| Nó de ação | Action node | `ActionNode` |
| Painel lateral | Drawer | `Drawer` |
| Painéis redimensionáveis | Resizable panels | `Resizable` |
| Paleta de comandos | Command palette | `CommandPalette` |
| Pilha de novidades | News stack | `NewsStack` |
| Pilha de tarefas | Task stack | `TaskStack` |
| Puxar para atualizar | Pull to refresh | `PullToRefresh` |
| Quadro Kanban | Kanban board | `Kanban` |
| Raspadinha | Scratch card | `ScratchReveal` |
| Reações | Emoji reactions | `EmojiReactions` |
| Recorte de foto | Photo cropper | `PhotoCropper` |
| Reprodutor de etapas | Step player | `StepPlayer` |
| Rótulo flutuante | Floating label | `LabelInput` |
| Seletor de cor | Color picker | `ColorPicker` |
| Seletor de data | Date picker | `DatePicker` |
| Seletor de tema | Theme picker | `ThemePicker` |
| Seletor em roda | Wheel picker | `WheelPicker` |
| Selo de status | Status badge | `StatusBadge` |
| Sumário | Table of contents | `TableOfContents` |
| Superfície suave | Soft surface | `SoftSurface` |
| Tabela de dados | Data table | `DataTable` |
| Tecla de atalho | Keyboard key | `Kbd` |
| Texto editável | Inline edit | `Editable` |
| Tour guiado | Guided tour | `Tour` |
| Trilha e paginação | Breadcrumbs and pagination | `Breadcrumbs` |
| Troca de ativos | Asset swap | `AssetSwap` |
| Área de envio | Dropzone | `Dropzone` |
| Área de rolagem | Scroll area | `ScrollArea` |
| Árvore | Tree view | `TreeView` |

## Categorias

**Componentes:** Botões · Campos e formulários · Listas de opções · Seletores de valor · Caixas de seleção · Opções e interruptores · Alertas e avisos · Janelas e painéis · Dicas e balões · Menus e comandos · Abas e acordeões · Navegação · Cartões · Tabelas e listas · Exibição de dados · Selos e avatares · Carregamento e estados vazios · Gráficos · Mídia · Conversa e mensagens · Estrutura e molduras.

**Animações:** Entrada e saída · Ao passar o mouse · Ao clicar · Menus e navegação · Microinterações · Carregamento · Troca de página · Rolagem · Texto: entrada e troca · Texto: estilos e efeitos · 3D e profundidade · Fundos e ambiente.

**Modelos de tela:** Estrutura de aplicativo · Painéis e análises · Entrada e cadastro · Conta e configurações · Usuários e permissões · Formulários e etapas · Produtividade e agenda · Loja · Páginas de apresentação · Cabeçalho, rodapé e captação · Institucional · Estados da tela.

A ordem das categorias é a das listas acima, e as peças de cada uma seguem a lista `order` dela (ADR 0024).

## Conteúdo das demonstrações

Os textos dentro das prévias (nomes, produtos, mensagens, números) também ficam em português, com dados fictícios plausíveis no Brasil: nomes como Ana Souza e Rafael Lima, valores em reais, cidades brasileiras e datas dd/mm. Os dados são sempre de exemplo; nada simula métricas reais de quem usa o THOTH.
