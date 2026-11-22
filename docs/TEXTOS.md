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

Os componentes React têm nome em português na tela ("Botão") e conservam o nome técnico do código ("Button"), que aparece como texto secundário. Use `techName(def)` (em `src/catalog/define.ts`) para exibi-lo.

## Glossário da interface

| Inglês | Português |
|---|---|
| Dashboard | Início |
| Library | Biblioteca |
| Components | Componentes |
| HTML kit | Kit HTML |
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

## Nomes dos componentes React

| Nome no código | Nome na tela |
|---|---|
| Accordion | Acordeão |
| ActivityHeatmap | Mapa de calor de atividade |
| Alert | Alerta |
| Avatar | Avatar |
| Badge (Status Badge) | Selo de status |
| BannerQueue | Faixas de aviso em fila |
| BarChart | Gráfico de barras |
| Breadcrumbs & Pagination | Trilha e paginação |
| Button | Botão |
| CopyButton | Botão de copiar |
| Card | Cartão |
| Checkbox | Caixa de seleção |
| ChoiceCards | Escolha em cartões |
| Combobox | Busca com lista |
| CommandPalette | Paleta de comandos |
| CompareSlider | Comparação antes e depois |
| Confirm & Alert | Confirmar e alertar |
| ContextMenu | Menu de contexto |
| DataTable | Tabela de dados |
| DatePicker | Seletor de data |
| Dialog | Diálogo |
| Drawer | Painel lateral |
| DropdownMenu | Menu suspenso |
| Dropzone | Envio de arquivos |
| EmptyState | Estado vazio |
| ExpandableTabs | Abas que se expandem |
| Globe | Globo interativo |
| HoverCard | Cartão de prévia |
| ImageAccordion | Galeria em sanfona |
| Input (Text Field) | Campo de texto |
| LineChart | Gráfico de linha e área |
| MoneyInput | Campo de dinheiro |
| NotificationCenter | Central de notificações |
| NumberField | Campo numérico |
| OtpInput | Código de verificação |
| PasswordField | Campo de senha |
| Popover | Balão |
| Progress | Barra de progresso |
| PromptInput | Campo de mensagem para IA |
| RadioGroup | Botões de opção |
| SaveBar | Barra de alterações não salvas |
| Segmented | Controle segmentado |
| Select | Lista de opções |
| Skeleton | Esqueleto de carregamento |
| Slider | Controle deslizante |
| Spinner | Indicador de carregamento |
| StatCard | Cartão de indicador |
| Stepper | Etapas |
| Switch | Interruptor |
| Tabs | Abas |
| TagInput | Campo de etiquetas e pessoas |
| Timeline | Linha do tempo |
| Toast | Aviso rápido |
| ToggleGroup & Toolbar | Alternador e barra de ferramentas |
| Tooltip | Dica |
| Tour | Tour guiado |
| WheelPicker | Seletor em roda |

## Categorias

**Componentes:** Botões · Campos · Datas · Padrões de formulário · Listas de opções · Caixas de seleção · Botões de opção · Interruptores · Selos e avatares · Alertas · Cartões · Janelas · Painéis laterais · Dicas · Balões · Avisos rápidos · Tabelas · Abas · Acordeões · Menus suspensos · Navegação · Carregamento · Esqueletos · Estados vazios · Gráficos · Exibição de dados · Mídia · Estrutura.

**Animações:** Entrada · Saída · Ao passar o mouse · Ao clicar · Carregamento · Troca de página · Texto · Rolagem · Microinterações · 3D e profundidade · Fundos e ambiente.

**Modelos de tela:** Painéis · Configurações · Usuários · Formulários · Entrada e cadastro · Tabelas administrativas · Permissões · Primeiros passos · Perfil · Análises · Estrutura de aplicativo · Lista e detalhe · Loja · Estados da tela · Marketing · Produtividade · Conta e assinatura · Agendamento · Atendimento · Institucional.

## Conteúdo das demonstrações

Os textos dentro das prévias (nomes, produtos, mensagens, números) também ficam em português, com dados fictícios plausíveis no Brasil: nomes como Ana Souza e Rafael Lima, valores em reais, cidades brasileiras e datas dd/mm. Os dados são sempre de exemplo; nada simula métricas reais de quem usa o THOTH.
