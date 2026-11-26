# Inventário dos recursos ativos

Gerado por `node scripts/inventory.mjs` a partir de `src/catalog/catalog-index.json` (2026-11-26).
Totais: **86** componentes React, **165** animações (inclui as famílias), **56** modelos de tela, **6** exemplos. O Kit HTML (85 peças) tem inventário próprio em `src/catalog/kit`.

Status de cada recurso hoje: **cadastrado** (existe e passa nas conferências automáticas). Nenhum está "testado" ou "validado": isso depende do QA no navegador (`docs/audits/`).

## Cobertura da lista pedida no briefing (seção 6)
Uma linha por termo; "peças" = quantas do catálogo casam com o termo (por id, nome ou etiqueta). **0 = lacuna real a conferir**, não prova de ausência (o nome pode ser diferente).


## Leitura crítica da cobertura (feita à mão sobre a tabela)
- **Fortes:** botões, campos, seleção, modais, abas, cartões, selos, avatares, paginação, tabelas, toasts, esqueletos, estados vazios, progresso, envio de arquivos.
- **Fracos (uma peça só ou aproximada):** Headers (apenas `navigation-menu`, sem cabeçalho de aplicativo dedicado), Sidebars (apenas `sidebar`), Calendários (apenas `date-picker`, sem calendário de mês completo nem agenda), Uploads (apenas `dropzone`, sem lista de arquivos com progresso).
- **Lacunas reais:** modelo de **página de documentação**; efeitos de **neumorfismo** e **mesh gradient**.
- O casamento é por nome e etiqueta; um termo com acertos não garante que a peça esteja completa ou testada.

### Componentes (6.1)

| Termo | Peças | Exemplos |
|---|---|---|
| Botões | 7 | button, copy-button, button-group, split-button |
| Inputs | 7 | text-field, otp-input, money-input, mask-input |
| Textareas | 2 | text-field, prompt-input |
| Selects | 4 | select, combobox, checkbox-group, command-palette |
| Checkboxes | 3 | checkbox, checkbox-group, tree-view |
| Radio buttons | 3 | radio-group, segmented-control, choice-cards |
| Switches | 1 | switch |
| Modais | 2 | dialog, confirm |
| Tooltips | 5 | editable, stat-card, tooltip, spinner |
| Popovers | 2 | popover, hover-card |
| Dropdowns | 2 | select, dropdown-menu |
| Tabs | 3 | tabs, expandable-tabs, code-block |
| Accordions | 2 | accordion, image-accordion |
| Cards | 6 | mask-input, choice-cards, card, stat-card |
| Badges | 1 | status-badge |
| Avatares | 2 | avatar, overflow-list |
| Breadcrumbs | 1 | breadcrumbs-pagination |
| Paginação | 1 | breadcrumbs-pagination |
| Tabelas | 9 | editable, data-table, action-bar, table-of-contents |
| Navegação | 10 | split-button, news-stack, drawer, tabs |
| Sidebars | 1 | sidebar |
| Headers | 1 | navigation-menu |
| Notificações | 5 | alert, banner-queue, confirm, notification-center |
| Toasts | 1 | toast |
| Skeletons | 1 | skeleton |
| Loaders | 4 | button, spinner, progress-ring, skeleton |
| Empty states | 1 | empty-state |
| Progress bars | 3 | stepper, progress, progress-ring |
| Uploads | 4 | dropzone, context-menu, progress, tree-view |
| Calendários | 5 | date-picker, wheel-picker, data-table, activity-heatmap |

Todos os termos têm ao menos uma peça.

### Páginas e layouts (6.2)

| Termo | Peças | Exemplos |
|---|---|---|
| Landing pages | 3 | landing-page, hero-sections, stats-sections |
| Dashboards | 3 | app-shell, dashboard-overview, admin-table |
| Painéis administrativos | 3 | app-shell, dashboard-overview, admin-table |
| Autenticação | 6 | auth-split, auth-screens, hero-sections, cta-sections |
| Perfil | 2 | profile, profile-cards |
| Configurações | 1 | settings |
| Documentação | 0 | — |
| Catálogos | 2 | storefront-sections, showcase-sections |
| Páginas de produto | 3 | product-page, hero-sections, changelog-sections |
| Tabelas de gerenciamento | 3 | user-management, admin-table, comparison-sections |
| Onboarding | 1 | onboarding-checklist |
| Páginas de erro | 2 | error-pages, not-found-pages |
| Checkout | 1 | checkout |

**Sem nenhuma peça encontrada:** Documentação.

### Animações e efeitos (6.3 e 6.5)

| Termo | Peças | Exemplos |
|---|---|---|
| Hover | 3 | hover-effects, hover-lift, glare-hover |
| Transições | 4 | entrance-exit, pixel-transition, theme-reveal, loading-transition |
| Entradas e saídas | 6 | entrance-exit, fade-up, masonry, fade-out |
| Carregamento | 5 | stateful-button, loading-transition, dots-wave, stylus-loader |
| Feedback de ações | 4 | confetti-burst, stateful-button, hold-to-confirm, check-draw |
| Microinterações | 10 | hover-effects, magnetic-button, target-cursor, click-effects |
| Navegação | 14 | scale-in, underline-grow, sticky-cursor, flowing-menu |
| Scroll | 10 | scroll-effects, scroll-reveal, scroll-progress, progressive-blur |
| Profundidade | 20 | folder, flip-words, depth-text, fold-text |
| SVG | 12 | decay-card, blob-cursor, gooey-nav, stylus-loader |
| CSS | 12 | spotlight, underline-grow, glare-hover, folder |
| Motion | 12 | magnetic-button, dock-magnify, dot-grid, sticky-cursor |
| Glassmorphism | 6 | hover-effects, glass-surface, glass-icons, fluid-glass |
| Neumorphism | 0 | — |
| Gradientes | 6 | skeleton-shimmer, text-shimmer, gradient-text, aurora |
| Backgrounds animados | 33 | dot-grid, text-shimmer, gradient-text, photo-heading |
| Mesh gradients | 0 | — |
| Noise / granulado | 5 | decay-card, fuzzy-text, flickering-grid, threads |
| Blur | 7 | scale-in, glass-surface, word-reveal, focus-words |
| Glow | 14 | hover-effects, spotlight, magic-bento, glass-surface |
| Bordas animadas | 7 | slide-in, magic-bento, progressive-blur, ambient-effects |
| Efeitos de cursor | 22 | cursor-effects, magnetic-button, spotlight, dot-grid |
| Elementos flutuantes | 1 | antigravity |
| 3D | 20 | folder, flip-words, depth-text, fold-text |

**Sem nenhuma peça encontrada:** Neumorphism, Mesh gradients.

## Componentes

| ID | Nome | Categoria | Etiquetas |
|---|---|---|---|
| `button` | Botão | buttons | ação, cta, carregando, ícone, enviar |
| `copy-button` | Botão de copiar | buttons | área de transferência, copiar, clipboard, confirmação, microinteração |
| `toggle-group` | Alternador e barra de ferramentas | buttons | barra de ferramentas, formatação, editor, alternar, toolbar |
| `button-group` | Grupo de botões | buttons | botões unidos, ações, barra de ações, segmentado, vertical |
| `split-button` | Botão com mais ações | buttons | botão dividido, menu de ações, publicar, exportar, teclado |
| `hold-button` | Botão de segurar | buttons | segurar, confirmar, excluir, destrutivo, pressionar e segurar |
| `text-field` | Campo de texto | inputs | formulário, validação, rótulo, contador, prefixo |
| `otp-input` | Código de verificação | inputs | código, verificação, autenticação, colar, otp |
| `number-field` | Campo numérico | inputs | quantidade, números, teclado, contador, spinbutton |
| `password-field` | Campo de senha | inputs | senha, segurança, validação, cadastro, password |
| `money-input` | Campo de dinheiro | inputs | moeda, valor, saque, pagamento, centavos |
| `slider` | Controle deslizante | inputs | faixa, volume, limite, nativo, slider |
| `dropzone` | Envio de arquivos | inputs | envio, arrastar e soltar, arquivos, anexos, upload |
| `mask-input` | Campo com máscara | inputs | máscara, CPF, CNPJ, CEP, telefone |
| `input-group` | Campo com complementos | inputs | prefixo, sufixo, ícone, botão de copiar, busca |
| `editable` | Texto editável | inputs | edição no lugar, renomear, título, descrição, validação |
| `rating` | Avaliação | inputs | estrelas, nota, avaliação, opinião, meia estrela |
| `color-picker` | Seletor de cor | inputs | cor, paleta, hex, transparência, matiz |
| `prompt-input` | Campo de mensagem para IA | inputs | IA, chat, prompt, assistente, mensagem |
| `date-picker` | Seletor de data | date-pickers | calendário, data, período, intervalo, atalhos |
| `time-field` | Campo de hora | date-pickers | hora, horário, relógio, agendamento, minutos |
| `wheel-picker` | Seletor em roda | date-pickers | data, hora, roda, rolagem, celular |
| `save-bar` | Barra de alterações não salvas | forms | alterações, formulário, salvar, configurações, não salvo |
| `select` | Lista de opções | selects | opções, formulário, teclado, grupos, select |
| `combobox` | Busca com lista | selects | busca, filtro, autocompletar, criar, seleção múltipla |
| `tag-input` | Campo de etiquetas e pessoas | selects | etiquetas, seleção múltipla, menções, responsáveis, chips |
| `checkbox` | Caixa de seleção | checkboxes | formulário, marcar, checkbox, parcial, selecionar tudo |
| `checkbox-group` | Grupo de caixas de seleção | checkboxes | caixas de seleção, selecionar todos, parcial, limite, formulário |
| `radio-group` | Botões de opção | radio-groups | formulário, escolha única, planos, cartões, radio |
| `segmented-control` | Controle segmentado | radio-groups | alternador, filtro, período, modo de visualização, teclado |
| `choice-cards` | Escolha em cartões | radio-groups | opções, planos, cartões, seleção, primeiros passos |
| `switch` | Interruptor | switches | ligar, desligar, alternar, configurações, toggle |
| `status-badge` | Selo de status | badges | status, etiqueta, selo, situação, ao vivo |
| `avatar` | Avatar | badges | usuário, perfil, foto, iniciais, presença |
| `kbd` | Teclas de atalho | badges | teclado, atalho, tecla, combinação, mac |
| `overflow-list` | Lista com mais | badges | mais, excesso, overflow, etiquetas, avatares |
| `alert` | Alerta | alerts | aviso, mensagem, faixa, destaque, callout |
| `banner-queue` | Faixas de aviso em fila | alerts | faixa do sistema, aviso, anúncio, manutenção, cobrança |
| `card` | Cartão | cards | contêiner, superfície, painel, elevação, duas camadas |
| `stat-card` | Cartão de indicador | cards | indicador, métrica, painel, variação, tendência |
| `scratch-reveal` | Raspadinha | cards | raspadinha, revelar, cupom, surpresa, canvas |
| `news-stack` | Pilha de novidades | cards | novidades, avisos, pilha, menu lateral, dispensar |
| `dialog` | Diálogo | modals | janela, modal, confirmação, sobreposição, formulário |
| `confirm` | Confirmar e alertar | modals | confirmação, destrutivo, excluir, promise, assíncrono |
| `drawer` | Painel lateral | drawers | painel, gaveta, lateral, celular, navegação |
| `tooltip` | Dica | tooltips | dica, rótulo, atalho, passar o mouse, barra de ferramentas |
| `popover` | Balão | popovers | flutuante, painel, formulário, configurações, celular |
| `hover-card` | Cartão de prévia | popovers | prévia, perfil, menção, passar o mouse, hover |
| `guided-tour` | Tour guiado | popovers | primeiros passos, onboarding, passo a passo, destaque, tour |
| `notification-center` | Central de notificações | popovers | notificações, caixa de entrada, sino, avisos, menções |
| `toast` | Aviso rápido | toasts | notificação, aviso, desfazer, retorno, arrastar |
| `data-table` | Tabela de dados | tables | tabela, grade, ordenar, seleção, admin |
| `action-bar` | Barra de ações em lote | tables | seleção, ações em lote, barra flutuante, lista, tabela |
| `tabs` | Abas | tabs | navegação, alternador, teclado, rolagem, tabs |
| `expandable-tabs` | Abas que se expandem | tabs | abas, ícones, barra, navegação, compacto |
| `accordion` | Acordeão | accordions | perguntas frequentes, expandir, recolher, faq, accordion |
| `dropdown-menu` | Menu suspenso | dropdowns | menu, ações, mais opções, teclado, submenu |
| `context-menu` | Menu de contexto | dropdowns | botão direito, menu, shift+f10, teclado, arquivos |
| `breadcrumbs-pagination` | Trilha e paginação | navigation | trilha, breadcrumb, paginação, navegação, páginas |
| `stepper` | Etapas | navigation | assistente, passo a passo, progresso, primeiros passos, finalizar compra |
| `timeline` | Linha do tempo | navigation | atividade, feed, histórico, status, processo |
| `sidebar` | Menu lateral | navigation | menu, navegação, barra lateral, gaveta, recolher |
| `navigation-menu` | Menu de navegação | navigation | menu, navegação, mega menu, cabeçalho, site |
| `table-of-contents` | Índice da página | navigation | índice, sumário, rolagem, âncora, artigo |
| `command-palette` | Paleta de comandos | navigation | paleta de comandos, busca, Ctrl K, atalhos, spotlight |
| `spinner` | Indicador de carregamento | loaders | carregando, aguarde, indeterminado, marca, spinner |
| `progress` | Barra de progresso | loaders | envio, porcentagem, medidor, upload, progressbar |
| `progress-ring` | Progresso circular | loaders | progresso, anel, círculo, porcentagem, meta |
| `skeleton` | Esqueleto de carregamento | skeletons | carregando, espaço reservado, brilho, velocidade percebida, skeleton |
| `empty-state` | Estado vazio | empty-states | sem resultados, primeiro uso, vazio, marca, empty state |
| `bar-chart` | Gráfico de barras | charts | gráfico, barras, colunas, svg, histograma |
| `line-chart` | Gráfico de linha e área | charts | gráfico, linha, svg, série temporal, tendência |
| `donut-chart` | Gráfico de rosca | charts | gráfico, rosca, pizza, proporção, porcentagem |
| `radar-chart` | Gráfico de radar | charts | gráfico, radar, teia, comparação, competências |
| `activity-heatmap` | Mapa de calor de atividade | charts | mapa de calor, calendário, atividade, contribuições, heatmap |
| `globe` | Globo interativo | charts | globo, mapa, mundo, 3D, terra |
| `tree-view` | Árvore de itens | data-display | árvore, pastas, arquivos, hierarquia, caixa de seleção |
| `data-list` | Lista de dados | data-display | detalhes, rótulo e valor, ficha, copiar, status |
| `code-block` | Bloco de código | data-display | código, trecho, copiar, abas, sintaxe |
| `kanban` | Quadro Kanban | data-display | kanban, quadro, tarefas, arrastar e soltar, colunas |
| `carousel` | Carrossel | data-display | carrossel, slides, destaques, galeria, deslizar |
| `compare-slider` | Comparação antes e depois | media | antes e depois, comparar, divisor, foto, edição de imagem |
| `image-accordion` | Galeria em sanfona | media | galeria, sanfona, fotos, faixas, destaques |
| `resizable` | Painéis redimensionáveis | layout | painéis, divisória, redimensionar, arrastar, layout |
| `scroll-area` | Área de rolagem | layout | rolagem, barra de rolagem, lista, carrossel, sombra |
| `device-frame` | Moldura de dispositivo | layout | moldura, navegador, celular, vitrine, captura de tela |

## Modelos de tela

| ID | Nome | Categoria | Etiquetas |
|---|---|---|---|
| `app-shell` | Estrutura de aplicativo | Estrutura de aplicativo | barra lateral, recolhível, redimensionável, navegação, painel lateral |
| `master-detail` | Lista e detalhe | Lista e detalhe | lista, detalhe, caixa de entrada, tela dividida, teclado |
| `dashboard-overview` | Painel de visão geral | Painéis | kpi, barra lateral, gráfico, atividade |
| `settings` | Página de configurações | Configurações | formulário, preferências, barra de salvar, seções, alterações não salvas |
| `user-management` | Gestão de usuários | Usuários | tabela, membros, ações em massa, filtros |
| `multi-step-form` | Formulário em etapas | Formulários | assistente, etapas, finalizar compra, resumo |
| `auth-split` | Entrada em tela dividida | Entrada e cadastro | login, link mágico, sso, tela dividida |
| `auth-screens` | Telas de entrada | Entrada e cadastro | login, cadastro, senha, código de verificação, recuperar senha |
| `admin-table` | Tabela de gestão | Tabelas administrativas | faturas, filtros, contagem por filtro, kpi, painel de filtros |
| `permissions-matrix` | Funções e permissões | Permissões | rbac, funções, árvore, matriz, caixa de seleção |
| `onboarding-checklist` | Lista de primeiros passos | Primeiros passos | primeiros passos, lista de tarefas, progresso, ativação |
| `profile` | Página de perfil | Perfil | usuário, linha do tempo, capa, abas |
| `profile-cards` | Cartões de perfil | Perfil | perfil, cartão, criador, currículo, equipe |
| `analytics-report` | Relatório de análise | Análises | relatório, minigráfico, comparação, período |
| `checkout` | Finalizar compra | Loja | pagamento, formulário, validação, resumo do pedido, cupom |
| `pricing` | Preços | Loja | planos, marketing, período de cobrança, comparação, perguntas frequentes |
| `product-page` | Página de produto | Loja | produto, e-commerce, galeria, variações, frete |
| `order-history` | Histórico de pedidos | Loja | pedidos, rastreio, linha do tempo, nota fiscal, comprar de novo |
| `pricing-plans` | Preços sob medida | Loja | preços, planos, calculadora, adicionais, assentos |
| `storefront-sections` | Vitrine e sacola | Loja | loja, catálogo, sacola, frete grátis, cupom |
| `error-pages` | Páginas de erro | Estados da tela | 404, erros, manutenção, offline, estados vazios |
| `not-found-pages` | Página não encontrada | Estados da tela | 404, página não encontrada, erros, busca, terminal |
| `landing-page` | Página de apresentação | Marketing | landing page, destaque, recursos, como funciona, chamada para ação |
| `bento-grid` | Grade bento | Marketing | bento, recursos, grade, mosaico, gráfico |
| `testimonials` | Depoimentos | Marketing | depoimentos, avaliações, prova social, estrelas, caso de cliente |
| `hero-sections` | Seções de destaque | Marketing | hero, destaque, primeira dobra, janela do produto, palavra que troca |
| `feature-sections` | Seções de recursos | Marketing | recursos, funcionalidades, abas automáticas, sanfona, prévia |
| `bento-tiles` | Blocos bento animados | Marketing | bento, blocos animados, recursos, mosaico, ia |
| `social-proof-sections` | Prova social | Marketing | depoimentos, avaliações, prova social, casos de clientes, mural |
| `logo-sections` | Logos de clientes | Marketing | logos, clientes, prova social, certificações, selos |
| `stats-sections` | Números em destaque | Marketing | estatísticas, números, contador, calculadora, waffle |
| `cta-sections` | Chamadas para ação | Marketing | chamada para ação, cta, cadastro, instalação, terminal |
| `navigation-bars` | Barras de navegação | Marketing | navegação, menu, mega menu, barra fixa, seção atual |
| `footer-sections` | Rodapés | Marketing | rodapé, mapa do site, newsletter, idioma, situação dos sistemas |
| `announcement-banners` | Avisos e faixas | Marketing | anúncio, faixa, evento, cookies, consentimento |
| `newsletter-signup` | Inscrição na newsletter | Marketing | newsletter, inscrição, e-mail, edições, formulário |
| `waitlist-signup` | Lista de espera | Marketing | lista de espera, pré-lançamento, fila, convites, cadastro |
| `faq-sections` | Perguntas frequentes | Marketing | perguntas frequentes, faq, busca, sanfona, conversa |
| `how-it-works-sections` | Como funciona | Marketing | como funciona, passos, etapas, processo, primeira semana |
| `comparison-sections` | Comparações | Marketing | comparação, concorrentes, economia, antes e depois, tabela |
| `integrations-directory` | Integrações | Marketing | integrações, diretório, api, sincronização, desenvolvedores |
| `showcase-sections` | Vitrine de projetos | Marketing | portfólio, projetos, casos, vitrine, carrossel |
| `photo-gallery` | Galeria de fotos | Marketing | galeria, fotos, visualizador, mosaico, filtros |
| `download-sections` | Download do aplicativo | Marketing | download, aplicativo, instalador, celular, materiais |
| `month-calendar` | Calendário do mês | Produtividade | calendário, agenda, eventos, mês, teclado |
| `task-board` | Quadro de tarefas | Produtividade | kanban, tarefas, projeto, colunas, limite de trabalho |
| `helpdesk-inbox` | Caixa de entrada | Atendimento | helpdesk, caixa de entrada, conversas, três painéis, notas internas |
| `cancel-subscription` | Cancelar assinatura | Conta e assinatura | assinatura, cancelamento, retenção, etapas, pesquisa de motivo |
| `booking` | Agendamento | Agendamento | agendamento, reserva, horários, etapas, salão |
| `about-sections` | Sobre a empresa | Institucional | sobre, missão, valores, história, equipe |
| `team-sections` | Equipe | Institucional | equipe, pessoas, liderança, fusos horários, trabalho remoto |
| `careers-sections` | Carreiras | Institucional | carreiras, vagas, benefícios, processo seletivo, candidatura |
| `timeline-sections` | Linha do tempo da empresa | Institucional | linha do tempo, história, roteiro, marcos, votos |
| `contact-sections` | Contato | Institucional | contato, formulário, escritórios, atendimento, agendamento |
| `blog-sections` | Blog | Institucional | blog, artigos, sumário, progresso de leitura, paginação |
| `changelog-sections` | Novidades do produto | Institucional | novidades, changelog, versões, lançamentos, notas de versão |

## Animações (inclui as 11 famílias)

| ID | Nome | Categoria | Etiquetas |
|---|---|---|---|
| `entrance-exit` | Efeitos de entrada e saída | entrance | entrada, saída, aparecer, sumir, lista |
| `fade-up` | Aparecer subindo | entrance | revelar, aparecer, opacidade, deslocamento |
| `scale-in` | Ampliar e focar | entrance | balão, menu, desfoque, escala |
| `slide-in` | Deslizar pela borda | entrance | deslizar, direção, painel, painel lateral |
| `stagger-list` | Lista em cascata | entrance | cascata, lista, sequência, itens |
| `masonry` | Mosaico em colunas | entrance | mosaico, masonry, colunas, galeria, grade |
| `fade-out` | Desaparecer | exit | dispensar, remover, AnimatePresence |
| `collapse-remove` | Sumir e fechar o espaço | exit | lista, excluir, altura, sequência |
| `swipe-dismiss` | Deslizar para dispensar | exit | deslizar, aviso rápido, cartão, antecipação |
| `cursor-effects` | Efeitos de cursor | hover | cursor, mouse, rastro, fluido, bolhas |
| `hover-effects` | Efeitos ao passar o mouse | hover | hover, mouse, botão, cartão, brilho |
| `hover-lift` | Elevar ao passar o mouse | hover | cartão, elevação, whileHover |
| `magnetic-button` | Botão magnético | hover | ponteiro, mola, cursor, useSpring |
| `spotlight` | Holofote que segue o cursor | hover | brilho, cursor, grade de cartões, variáveis css |
| `underline-grow` | Sublinhado que cresce | hover | link, css, navegação, foco |
| `dock-magnify` | Dock com ampliação | hover | dock, ícones, barra de aplicativos, mola, magnification |
| `dot-grid` | Grade de pontos que reage ao cursor | hover | canvas, pontos, grade, cursor, onda |
| `sticky-cursor` | Destaque que segue o item | hover | menu, abas, destaque, indicador, navegação |
| `magnifier-lens` | Lupa sobre a foto | hover | lupa, zoom, foto, produto, detalhe |
| `image-trail` | Trilha de fotos no cursor | hover | cursor, fotos, trilha, galeria, portfólio |
| `magnet-lines` | Linhas magnéticas | hover | ímã, linhas, grade, ângulo, mouse |
| `target-cursor` | Cursor-alvo | hover | cursor, mira, alvo, botão, trava |
| `chroma-grid` | Grade que ganha cor | hover | grade, cor, foco, cartões, chroma grid |
| `magic-bento` | Blocos com brilho na borda | hover | bento, blocos, borda, brilho, magic bento |
| `flowing-menu` | Menu que escorre | hover | menu, letreiro, links, faixa, flowing menu |
| `glass-surface` | Superfície de vidro | hover | vidro, fosco, blur, glass, painel |
| `pixel-card` | Cartão de pixels | hover | pixels, cartão, cintilar, canvas, pixel card |
| `glass-icons` | Ícones de vidro | hover | ícones, vidro, botões, inclinar, glass icons |
| `grid-motion` | Parede em movimento | hover | parede, grade, fileiras, inclinada, grid motion |
| `decay-card` | Cartão que se desfaz | hover | cartão, distorção, ruído, svg, decay card |
| `fluid-glass` | Lente de vidro líquido | hover | lente, vidro, refração, líquido, fluid glass |
| `splash-cursor` | Fluido que segue o cursor | hover | fluido, líquido, redemoinho, tinta, splash cursor |
| `mask-reveal` | Lente de revelação | hover | máscara, revelar, lente, clip-path, foto |
| `glare-hover` | Reflexo ao passar o mouse | hover | reflexo, brilho, cartão, glare, css |
| `pixel-transition` | Transição em pixels | hover | pixels, grade, revelar, trocar, cartão |
| `blob-cursor` | Cursor de bolhas | hover | cursor, bolhas, gosma, goo, svg |
| `crosshair` | Mira que segue o cursor | hover | mira, cursor, coordenadas, linhas, prancheta |
| `pixel-trail` | Rastro de pixels | hover | pixels, rastro, cursor, canvas, grade |
| `ribbons` | Fitas que seguem o cursor | hover | fitas, serpentina, cursor, canvas, rastro |
| `swarm-cursor` | Enxame que segue o cursor | hover | enxame, partículas, vaga-lumes, cursor, canvas |
| `sticker-peel` | Adesivo que descola | hover | adesivo, descolar, selo, mola, clip-path |
| `ghost-cursor` | Cursor fantasma | hover | cursor, névoa, fantasma, rastro, canvas |
| `click-effects` | Cliques e microinterações | click | clique, toque, microinteração, confete, onda |
| `menu-effects` | Menus e navegação animados | click | menu, navegação, dock, barra, animado |
| `press-scale` | Encolher ao pressionar | click | toque, botão, whileTap, resposta |
| `ripple` | Onda a partir do clique | click | onda, material, ponteiro, resposta |
| `like-burst` | Explosão de curtida | click | favorito, partículas, comemoração, alternar |
| `theme-reveal` | Troca de tema com revelação circular | click | tema escuro, tema claro, círculo, clip-path, view transitions |
| `confetti-burst` | Confete ao clicar | click | confete, comemoração, sucesso, partículas, confetti |
| `click-spark` | Faísca ao clicar | click | faísca, clique, ponteiro, linhas, click spark |
| `card-stack` | Pilha de cartões | click | cartões, pilha, baralho, carrossel, card stack |
| `stateful-button` | Botão com estados | click | botão, carregando, sucesso, resposta, loading button |
| `hold-to-confirm` | Segurar para confirmar | click | confirmar, excluir, pressionar, ação destrutiva, hold to confirm |
| `gooey-nav` | Navegação gosmenta | click | navegação, gosma, gooey, menu, svg |
| `folder` | Pasta que abre | click | pasta, arquivo, folhas, abrir, folder |
| `staggered-menu` | Menu em camadas | click | menu, painel, camadas, links, staggered menu |
| `bubble-menu` | Menu de bolhas | click | menu, bolhas, mola, botão, bubble menu |
| `card-nav` | Barra que vira cartões | click | navegação, barra, cartões, expandir, card nav |
| `dynamic-island` | Ilha dinâmica | click | ilha, pílula, layout, mola, estado |
| `loading-transition` | Carregamento e troca de página | loading | carregamento, esqueleto, transição de página, espera, loading |
| `dots-wave` | Onda de pontos | loading | carregamento, css, keyframes, indeterminado |
| `skeleton-shimmer` | Brilho no esqueleto | loading | esqueleto, espaço reservado, degradê, css |
| `stylus-loader` | Indicador do estilete | loading | marca, logo, svg, carregamento |
| `directional-page` | Troca de página com direção | page | rota, abas, assistente, AnimatePresence, custom |
| `shared-element` | Cartão que se expande | page | layoutId, transformação, expandir, detalhe |
| `text-effects` | Efeitos de texto | text | texto, tipografia, letras, palavras, revelar |
| `word-reveal` | Palavras que surgem | text | título, cascata, desfoque, tipografia |
| `typewriter` | Máquina de escrever | text | terminal, digitação, cursor, monoespaçada |
| `text-scramble` | Texto embaralhado | text | decifrar, glitch, título, revelar |
| `text-shimmer` | Brilho no texto | text | carregamento, ia, degradê, background-clip |
| `flip-words` | Palavras que giram em 3D | text | destaque, título, girar, 3d, perspectiva |
| `number-counter` | Contagem crescente | text | indicador, kpi, contador, tabular-nums |
| `highlighter-draw` | Marca-texto desenhado | text | destaque, marca-texto, ênfase, tipografia, highlight |
| `number-roll` | Número deslizante | text | contador, odômetro, indicador, dinheiro, odometer |
| `reactive-letters` | Letras que reagem ao cursor | text | tipografia, fonte variável, letras, cursor, título |
| `circular-text` | Texto em círculo | text | círculo, selo, girar, arrastar, badge |
| `glitch-text` | Texto com falha | text | glitch, falha, interferência, título, clip-path |
| `gradient-text` | Texto com degradê em movimento | text | degradê, gradiente, título, destaque, background-clip |
| `stroke-text` | Letras desenhadas a traço | text | contorno, traço, desenhar, svg, stroke-dashoffset |
| `focus-words` | Foco que percorre as palavras | text | foco, desfoque, moldura, palavras, título |
| `split-flap` | Painel de letras que viram | text | painel, relógio, hora, placas, letras |
| `depth-text` | Texto com profundidade | text | 3d, relevo, extrusão, perspectiva, título |
| `echo-text` | Texto com eco | text | eco, rastro, cópias, cursor, título |
| `fold-text` | Texto que se desdobra | text | desdobrar, papel, 3d, letras, cascata |
| `fuzzy-text` | Texto trêmulo | text | canvas, tremer, sinal, ruído, glitch |
| `letter-shuffle` | Letras em roleta | text | roleta, sorteio, embaralhar, letras, rolo |
| `particle-text` | Texto de partículas | text | partículas, canvas, pontos, cursor, mola |
| `curved-text` | Texto que corre por uma curva | text | letreiro, curva, textPath, svg, faixa |
| `text-trail` | Corrente de letras | text | cursor, rastro, trilha, letras, corrente |
| `photo-heading` | Título com foto nas letras | text | foto, background-clip, título, máscara, paralaxe |
| `ascii-text` | Texto em ASCII | text | ascii, canvas, caracteres, onda, terminal |
| `outline-letters` | Letras que viram contorno | text | contorno, vetor, svg, máscara, cursor |
| `warp-text` | Texto que entorta sob o cursor | text | webgl, shader, lente, vidro, distorção |
| `falling-words` | Palavras que caem | text | gravidade, física, cair, palavras, pilha |
| `scroll-effects` | Efeitos de rolagem | scroll | rolagem, scroll, revelar, progresso, letreiro |
| `scroll-reveal` | Revelar ao rolar | scroll | in-view, intersection observer, revelar, página de apresentação |
| `scroll-progress` | Progresso da rolagem | scroll | useScroll, leitura, progresso, ligado à rolagem |
| `progressive-blur` | Desfoque progressivo na borda | scroll | desfoque, rolagem, lista, máscara, backdrop-filter |
| `scroll-text-reveal` | Texto revelado pela rolagem | scroll | rolagem, leitura, palavras, opacidade, scroll reveal |
| `container-scroll` | Tela que se endireita ao rolar | scroll | rolagem, 3D, perspectiva, hero, produto |
| `animated-list` | Lista animada | scroll | lista, rolagem, entrada, seleção, teclado |
| `scroll-stack` | Pilha na rolagem | scroll | pilha, sticky, rolagem, cartões, baralho |
| `infinite-scroll` | Lista que não acaba | scroll | lista, infinito, loop, vertical, infinite scroll |
| `velocity-marquee` | Faixas que aceleram com a rolagem | scroll | rolagem, letreiro, velocidade, faixas, useVelocity |
| `check-draw` | Marca de seleção desenhada | micro | caixa de seleção, svg, pathLength, tarefa |
| `icon-swap` | Troca de ícone | micro | copiar, AnimatePresence, mudança de estado, ícone |
| `morph-menu` | Ícone de menu que vira X | micro | hambúrguer, ícone, transformação, alternar, aria-expanded |
| `badge-bump` | Salto do contador | micro | notificação, contador, selo, key |
| `elastic-slider` | Controle elástico | micro | slider, controle, elástico, arrastar, borracha |
| `spring-switch` | Interruptor com mola | micro | interruptor, switch, mola, microinteração, squash |
| `depth-effects` | Efeitos 3D e de profundidade | depth | 3d, profundidade, perspectiva, inclinação, cubo |
| `tilt-3d` | Cartão inclinável em 3D | depth | 3d, perspectiva, cartão, reflexo, paralaxe |
| `flip-card` | Cartão que vira | depth | 3d, girar, cartão, revelar, alternar |
| `holo-card` | Cartão holográfico | depth | 3d, holográfico, cartão, arco-íris, reflexo |
| `ring-carousel` | Carrossel em anel 3D | depth | 3d, carrossel, galeria, arrastar, inércia |
| `cube-3d` | Cubo 3D de fotos | depth | 3d, cubo, girar, arrastar, inércia |
| `depth-parallax` | Paralaxe em camadas | depth | 3d, paralaxe, camadas, profundidade, hero |
| `page-turn` | Página que vira | depth | 3d, livro, página, revista, arrastar |
| `tag-sphere` | Esfera de etiquetas | depth | 3d, esfera, etiquetas, nuvem de tags, girar |
| `fan-cards` | Cartões em leque | depth | 3d, cartões, leque, pilha, fotos |
| `button-3d` | Botão com profundidade | depth | 3d, botão, tecla, pressionar, mola |
| `dome-gallery` | Globo de fotos | depth | globo, esfera, galeria, 3d, arrastar |
| `flying-posters` | Cartazes voando | depth | cartazes, túnel, voar, profundidade, flying posters |
| `cube-grid` | Cubos que seguem o cursor | depth | 3d, cubos, grade, cursor, css 3d |
| `orbit-images` | Fotos em órbita | depth | órbita, fotos, elipse, equipe, girar |
| `backdrop-picker` | Fundos animados | ambient | fundos, fundo animado, shader, destaque, hero |
| `ambient-effects` | Bordas, faixas e brilhos | ambient | faixa, borda, brilho, letreiro, feixe |
| `marquee` | Letreiro rolante | ambient | logos, letreiro, infinito, prova social |
| `aurora` | Fundo aurora | ambient | destaque, degradê, desfoque, fundo |
| `retro-grid` | Grade retrô em perspectiva | ambient | perspectiva, synthwave, fundo, css 3d |
| `flickering-grid` | Grade cintilante | ambient | canvas, textura, login, fundo, ruído |
| `border-beam` | Luz que corre pela borda | ambient | borda, brilho, destaque, cartão, border beam |
| `sparkles-text` | Partículas brilhantes | ambient | brilho, estrelas, comemoração, título, sparkles |
| `animated-beam` | Feixe animado entre etapas | ambient | fluxo, integração, diagrama, svg, degradê |
| `path-marquee` | Letreiro que corre por uma curva | ambient | marquee, letreiro, curva, SVG, offset-path |
| `star-border` | Borda estrelada | ambient | borda, brilho, estrela, botão, css |
| `antigravity` | Antigravidade | ambient | partículas, anel, flutuar, canvas, antigravity |
| `logo-loop` | Carrossel de logos | ambient | logos, marcas, faixa, loop, prova social |
| `plasma` | Plasma | ambient | plasma, ondas, shader, fundo, webgl |
| `silk` | Seda | ambient | seda, tecido, dobras, shader, fundo |
| `waves` | Ondas de linhas | ambient | ondas, linhas, curvas, shader, fundo |
| `dark-veil` | Véu escuro | ambient | véu, fumaça, escuro, shader, fundo |
| `light-rays` | Raios de luz | ambient | raios, luz, leque, shader, fundo |
| `liquid-chrome` | Cromo líquido | ambient | cromo, metal, líquido, reflexo, shader |
| `prismatic-burst` | Explosão prismática | ambient | prisma, raios, espectro, explosão, shader |
| `galaxy` | Galáxia | ambient | galáxia, estrelas, espiral, espaço, shader |
| `lightning` | Relâmpago | ambient | raio, relâmpago, tempestade, shader, fundo |
| `grid-scan` | Grade com varredura | ambient | grade, scanner, varredura, técnico, shader |
| `dither` | Meio-tom pontilhado | ambient | dither, pontilhado, retrô, pixel, shader |
| `pixel-snow` | Neve de pixels | ambient | neve, pixels, chuva, retrô, shader |
| `orb` | Orbe | ambient | orbe, esfera, brilho, assistente, shader |
| `threads` | Fios luminosos | ambient | fios, linhas, brilho, ruído, shader |
| `hyperspeed` | Hipervelocidade | ambient | velocidade, estrelas, túnel, espaço, shader |
| `gradient-blinds` | Persianas de degradê | ambient | persiana, lâminas, degradê, luz, shader |
| `laser-flow` | Fluxo de laser | ambient | laser, feixes, névoa, show, shader |
| `prism` | Prisma | ambient | prisma, cristal, triângulos, facetas, shader |
| `faulty-terminal` | Terminal com falhas | ambient | terminal, matriz, código, falha, shader |
| `aurora-shader` | Aurora boreal | ambient | aurora, boreal, cortinas, céu, shader |
| `grid-distortion` | Grade que se deforma | ambient | grade, distorção, lente, mouse, shader |
| `shape-blur` | Forma desfocada | ambient | forma, desfoque, quadrado, círculo, shader |
| `particles` | Constelação de partículas | ambient | partículas, constelação, linhas, canvas, particles |
| `ballpit` | Esferas de vidro | ambient | esferas, vidro, física, gravidade, colisão |
| `film-grain` | Granulado de filme | ambient | granulado, ruído, textura, canvas, filme |
| `electric-border` | Borda elétrica | ambient | borda, eletricidade, svg, turbulência, destaque |
| `meta-balls` | Bolhas que se fundem | ambient | metaballs, bolhas, líquido, canvas, fundo |
