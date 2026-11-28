# 0024. Organização das categorias e da ordem das peças

Data: 2026-11-28. Status: aceita.

## Contexto
A organização de componentes, animações e modelos de tela, e a ordem em que cada tela os apresenta, foi revista. O que havia:
- Componentes: 28 categorias, seis delas com uma peça só (Interruptores, Painéis laterais, Dicas, Avisos rápidos, Esqueletos, Estados vazios) e peças longe do que fazem (o Campo de prompt e as Reações em "Campos", o Deslizar para confirmar em "Campos", a Barra de chamada e a Bola arrastável em "Navegação").
- Animações: "Texto" com 27 efeitos de naturezas opostas, os menus espalhados entre "Ao clicar", "Ao passar o mouse" e "Microinterações", e "Entrada" separada de "Saída" por três peças.
- Modelos de tela: 20 categorias, quase todas com uma ou duas telas, e "Marketing" com 22.
- A ordem das peças era a de concatenação dos registries, em lotes. Só a ordem das categorias de componentes e animações era controlada.

## Decisão
**A ordem fica em `src/catalog/categories.ts`.** Cada categoria ganha o campo opcional `order`, a lista dos ids das peças na ordem em que aparecem. A posição na lista de categorias é a ordem das categorias. Quem não está em `order` vem depois, na ordem do registry. `sortByCategories` (`src/catalog/order.ts`) aplica isso em `catalog/index.ts`; por isso "Todos", a navegação anterior/próxima, a Área de testes, o índice leve (`catalog-index.json`) e as páginas leem a mesma sequência, sem reordenar por conta própria. Os modelos de tela passaram a ter a mesma estrutura (`layoutCategories`), com o nome como `id`, porque cada tela guarda o nome da categoria.

**Componentes: 28 → 21 categorias.** Ficam as ids antigas que sobram; `forms`, `switches`, `drawers`, `tooltips`, `toasts`, `accordions`, `skeletons` e `empty-states` deixam de existir. Nova: `messaging`. Renomeadas: `inputs`, `date-pickers`, `radio-groups`, `alerts`, `modals`, `popovers`, `dropdowns`, `tabs`, `tables`, `loaders` e `layout`.

| Antes | Depois |
| --- | --- |
| Botões 8 · Campos 16 · Datas 3 · Padrões de formulário 2 · Listas de opções 4 · Caixas de seleção 3 · Botões de opção 4 · Interruptores 1 · Selos e avatares 4 · Alertas 2 · Cartões 5 · Janelas 2 · Painéis laterais 1 · Dicas 1 · Balões 4 · Avisos rápidos 1 · Tabelas 2 · Abas 2 · Acordeões 3 · Menus suspensos 2 · Navegação 10 · Carregamento 3 · Esqueletos 1 · Estados vazios 1 · Gráficos 6 · Exibição de dados 10 · Mídia 8 · Estrutura 3 | Botões 9 · Campos e formulários 12 · Listas de opções 4 · Seletores de valor 6 · Caixas de seleção 3 · Opções e interruptores 6 · Alertas e avisos 4 · Janelas e painéis 3 · Dicas e balões 3 · Menus e comandos 3 · Abas e acordeões 4 · Navegação 7 · Cartões 6 · Tabelas e listas 3 · Exibição de dados 9 · Selos e avatares 3 · Carregamento e estados vazios 5 · Gráficos 6 · Mídia 7 · Conversa e mensagens 5 · Estrutura e molduras 4 |

Movidas: Alternador, Interruptor → Opções e interruptores; Controle deslizante, Seletor de cor, Avaliação → Seletores de valor; Deslizar para confirmar, Bola arrastável → Botões; Barra de salvar, Campo de assinatura → Campos e formulários; Campo de prompt, Reações, Balão de conversa, Mensagem de voz, Barra de chamada → Conversa e mensagens; Código QR → Mídia; Tecla de atalho, Linha do tempo → Exibição de dados; Tour guiado → Navegação; Central de notificações → Alertas e avisos; Paleta de comandos → Menus e comandos; Moldura de proporção → Estrutura e molduras; Lista de dados → Tabelas e listas; Pilha de tarefas → Cartões; Esqueleto e Estado vazio → Carregamento e estados vazios.

**Animações: 11 → 12 categorias.** Nova: `menus` (Navegação gosmenta, Menu em camadas, Navegação em cartões, Menu fluido, Ícone de menu), 5. `exit` some e entra em `entrance` ("Entrada e saída", 8). `text` se divide em `text` ("Texto: entrada e troca", 12) e `text-style` ("Texto: estilos e efeitos", 16, com Brilhos, que saiu de "Fundos e ambiente"). Hoje: Entrada e saída 8 · Ao passar o mouse 16 · Ao clicar 11 · Menus e navegação 5 · Microinterações 5 · Carregamento 6 · Troca de página 2 · Rolagem 9 · Texto: entrada e troca 12 · Texto: estilos e efeitos 16 · 3D e profundidade 15 · Fundos e ambiente 7. Antes: Entrada 5 · Saída 3 · Ao passar o mouse 17 · Ao clicar 14 · Carregamento 6 · Troca de página 2 · Texto 27 · Rolagem 9 · Microinterações 6 · 3D e profundidade 15 · Fundos e ambiente 8.

**Modelos de tela: 20 → 12 categorias.** Estrutura de aplicativo 4 · Painéis e análises 2 · Entrada e cadastro 2 · Conta e configurações 4 · Usuários e permissões 3 · Formulários e etapas 2 · Produtividade e agenda 3 · Loja 6 · Páginas de apresentação 14 · Cabeçalho, rodapé e captação 6 · Institucional 9 · Estados da tela 2. Antes: Painéis 1 · Configurações 1 · Usuários 1 · Formulários 1 · Entrada e cadastro 2 · Tabelas administrativas 1 · Permissões 1 · Primeiros passos 1 · Perfil 2 · Análises 1 · Estrutura de aplicativo 2 · Lista e detalhe 1 · Loja 6 · Estados da tela 2 · Marketing 22 · Produtividade 2 · Conta e assinatura 1 · Agendamento 1 · Atendimento 1 · Institucional 7.

**O que da proposta do avaliador não entrou, e por quê.**
- Estados vazios continuaria com uma peça só: juntei a Carregamento ("Carregamento e estados vazios"), porque os dois descrevem o que a tela mostra enquanto não há conteúdo.
- A Conta dobrável fica em Abas e acordeões (abre e fecha itens como um acordeão); só a Pilha de tarefas foi para Cartões, junto da Pilha de novidades.
- "Seletores" virou "Seletores de valor", para não se confundir com "Listas de opções"; "Estrutura de tela" virou "Estrutura e molduras", para não se confundir com Modelos de tela.
- Ilha dinâmica não é um menu (é uma pílula que muda de forma): fica em "Ao clicar".
- Superfície de vidro fica em "Ao passar o mouse": o brilho segue o mouse, e em "Fundos e ambiente" ela seria tratada como movimento contínuo.
- Transição em pixels fica em "Ao passar o mouse": troca o conteúdo dentro de um cartão, não leva de uma página a outra.
- Pasta fica em "Ao clicar": abre por clique (o gesto principal declarado é `press`).
- Revelação de texto fica em "Rolagem": o exemplo rola dentro da própria caixa, e as categorias de texto centralizam o exemplo.
- Texto dobrável foi para "Texto: entrada e troca" (a descrição o indica para a entrada de um título), e não para estilos.
- Integrações (diretório, sincronização e API) foi para "Páginas de apresentação", e não para "Cabeçalho, rodapé e captação": é uma página de produto, não uma barra nem um formulário de inscrição.
- Em Loja, a ordem segue a compra (vitrine, produto, pagamento, pedidos, depois planos), e não a do índice.
- Vários ids da proposta eram abreviados (`hero`, `faq`, `logo` e outros): valem os ids reais, como `hero-sections` e `faq-sections`.

## Alternativas
- Reordenar os arquivos dos registries: espalharia a mudança por dezenas de arquivos e quebraria na próxima peça nova.
- Ordenar por nome: perderia a ordem de aprendizado (do básico ao específico) e a de leitura de uma página.
- Manter as categorias de uma peça só: o filtro mostra um resultado e a lista da categoria não diz nada.

## Impacto
- Links antigos: `?category=<id que sumiu>` (`forms`, `switches`, `drawers`, `tooltips`, `toasts`, `accordions`, `skeletons`, `empty-states` e `exit`) não quebram: a lista ignora a categoria desconhecida e mostra "Todos". O id de família `menu-effects` agora leva a `menus` (`src/features/animations/retired-ids.ts`). Nenhum link do código, dos guias ou dos documentos usava as ids que sumiram.
- O perfil do prompt para IA (`COMPONENT_PROFILE`, `src/features/export/markdown.ts`) acompanha as categorias; `messaging` usa `display`.
- As telas de detalhe centralizam o exemplo de qualquer animação de texto (`isTextAnimation`), das duas categorias.
- `check:catalog` falha se uma ordem cita um id que não existe, repetido ou de outra categoria, se a categoria de um modelo de tela não existe, e avisa de categoria com uma peça só ou de peça fora da ordem. `src/catalog/order.test.ts` confere o índice leve (rode `npm run catalog:index` ao mexer na ordem).
- Peça nova: ponha o id na lista `order` da categoria (`docs/ADDING_CONTENT.md`).
- A galeria de Modelos de tela não tem filtro por categoria; ela mostra a categoria no selo de cada cartão e segue a nova ordem.
