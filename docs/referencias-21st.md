# Referências do 21st.dev (novembro de 2026)

Registro da exploração do [21st.dev](https://21st.dev) como fonte de referências para o THOTH: o que foi visto, o que foi escolhido e por quê, o que entrou no catálogo e como foi conferido.

## Como a exploração foi feita

- **Catálogo inteiro, não só a página inicial.** As 78 categorias da biblioteca (de "Heroes" e "Shaders" a "Tooltips" e "Video") foram baixadas e lidas: **4.711 entradas** com nome, autor, descrição, etiquetas e número de favoritos (bookmarks), ordenadas por favoritos dentro de cada categoria.
- **Demonstrações ao vivo.** 14 referências finalistas foram abertas e usadas de verdade (clique, digitação, teclado, arrastar), não avaliadas por captura de tela.
- **Código.** O código do componente só aparece no 21st.dev com login, então não foi usado. A referência técnica veio do pacote da própria demonstração (o HTML público em `cdn.21st.dev`), que traz o código compilado e legível: constantes de mola, curvas, tempos, regras de teclado e CSS.
- **Comparação com o THOTH.** Antes de escolher, cada candidata foi conferida contra os 73 componentes, as 63 animações e os 85 itens do Kit HTML, para não repetir o que já existe.

## O que já existia no THOTH (e foi descartado)

Muitos dos destaques do 21st.dev já têm equivalente no laboratório: dock com ampliação, luz na borda, holofote, cartões em pilha e em leque, carrossel em anel, texto embaralhado, palavras que giram, marquee, aurora, grade retrô, confete, tour guiado, barra de alterações não salvas, árvore de arquivos, carrossel, tabela de dados, calendário. Variações superficiais desses itens ficaram de fora.

## Selecionadas e implementadas

| Componente no THOTH | Referência (21st.dev) | Favoritos | Por que entrou |
| --- | --- | --- | --- |
| [Comparação antes e depois](../src/catalog/components/compare-slider/CompareSlider.tsx) · `compare-slider` | [Compare Reveal](https://21st.dev/@rmahammad/components/compare-reveal) (@rmahammad, MIT); a categoria é liderada por [Image Comparison Slider](https://21st.dev/@minhxthanh/components/image-comparison-slider) (1,6 mil) | 326 | Não havia nada parecido. É o mais completo da categoria: mola física, passeio inicial, teclado, duplo clique. Útil em edição de foto, reformas, redesenhos |
| [Campo de mensagem para IA](../src/catalog/components/prompt-input/PromptInput.tsx) · `prompt-input` | [Ai chat input](https://21st.dev/@jahed/components/ai-chat-input) (@jahed) | 1,9 mil | Padrão de produto de 2026 que faltava. Pílula que vira compositor, modelo, esforço, anexos com prévia, ditado e Parar |
| [Central de notificações](../src/catalog/components/notification-center/NotificationCenter.tsx) · `notification-center` | [Notifications Menu](https://21st.dev/@ahmedmayara/components/notifications-menu) (@ahmedmayara), com o balão que vira folha no celular e o arquivar ao passar o mouse do [Vercel Notification Popover](https://21st.dev/@patrick-xin/components/vercel-notification-popover) (MIT) | 670 | Todo painel tem um sino; o THOTH tinha avisos rápidos, mas não a caixa de entrada. Notificações ricas: comentário, convite com Aceitar e Recusar, arquivo |
| [Mapa de calor de atividade](../src/catalog/components/activity-heatmap/ActivityHeatmap.tsx) · `activity-heatmap` | [Activity Heatmap](https://21st.dev/@kuratlielia/components/activity-heatmap) (@kuratlielia, MIT) | 507 | Tipo de gráfico que faltava (calendário). A referência é a mais cuidadosa: onda de entrada, rótulo que desliza, grade navegável, legenda que destaca |
| [Globo interativo](../src/catalog/components/globe/Globe.tsx) · `globe` | [COBE Globe](https://21st.dev/@shuding/components/cobe-globe) (@shuding, MIT) e [Wireframe Dotted Globe](https://21st.dev/@moazamtrade/components/wireframe-dotted-globe) (3,5 mil) | 2,1 mil | Primeiro elemento 3D com dados do catálogo. Feito em canvas comum, sem WebGL nem bibliotecas |
| [Galeria em sanfona](../src/catalog/components/image-accordion/ImageAccordion.tsx) · `image-accordion` | [Expanding Cards](https://21st.dev/@vaib215/components/expanding-cards) (@vaib215); na categoria, [Interactive Image Accordion](https://21st.dev/@minhxthanh/components/interactive-image-accordion) tem 4,4 mil | 1,5 mil | Padrão de vitrine muito usado (destinos, recursos, portfólio) que o THOTH não tinha |

Os seis foram reescritos para o THOTH, sem copiar código: tokens do tema, textos em português, padrões do WAI-ARIA e nenhuma dependência nova. O que mudou em relação à referência, e por quê:

- **Comparação:** a cor do divisor vem do tema (`tone`); o divisor é um `role="slider"` (a referência usava um `<button>`, que não pode ter esse papel); o valor anunciado é o escolhido, não cada quadro da mola; clique leva o foco ao divisor sem mostrar o anel, que aparece ao usar o teclado; versão vertical.
- **Mensagem para IA:** nomes de modelos neutros (sem marcas reais); o menu de modelos virou um menu de verdade, com setas, Home, End e Esc; o ditado usa o reconhecimento de fala do navegador e, onde ele não existe, o botão de voz não aparece (a referência simulava um texto); anexos são removíveis por teclado e no toque; estado "Respondendo" com Parar.
- **Notificações:** todos os botões funcionam (na referência, marcar como lidas, Aceitar, Recusar e baixar não faziam nada); abas com setas; arquivar com Desfazer, como a tabela de dados do THOTH; usa o `Popover` e o `Tooltip` do próprio catálogo.
- **Mapa de calor:** textos e datas em português (Intl), cor do tema (`tone`), estilos por atributo num `<style>` próprio com escopo no componente, como já faz a barra de progresso.
- **Globo:** os continentes vêm de uma máscara de 1° gerada do Natural Earth (domínio público, via `world-atlas`), embutida em 3 KB; a referência baixava o mapa da internet a cada visita e usava d3. Os nomes dos locais são desenhados no canvas: assim a animação não mexe no DOM a cada quadro (o que também impedia a verificação automática de acessibilidade de terminar).
- **Sanfona:** troca entre lado a lado e empilhado pela largura do contêiner (container queries), não pela janela; cada faixa é um botão com `aria-expanded`, e as fechadas ficam `inert`.

## Segunda rodada: três animações e três componentes

Seis peças da lista de candidatas (e da conversa seguinte) entraram no catálogo. A referência técnica de novo veio do pacote público de cada demonstração (`cdn.21st.dev`): curvas, tempos, molas e medidas foram lidos do código compilado, e cada demonstração foi aberta e comparada com a versão do THOTH.

| Peça no THOTH | Tipo | Referência (21st.dev) | Favoritos | Por que entrou |
| --- | --- | --- | --- | --- |
| [Tela que se endireita ao rolar](../src/catalog/animations/interactive/ContainerScroll.tsx) · `container-scroll` | Animação · Rolagem | [Container Scroll Animation](https://21st.dev/@manuarora700/components/container-scroll-animation) (@manuarora700, da Aceternity) | 10,6 mil | 2º item mais salvo do catálogo. O THOTH tinha efeitos de rolagem, nenhum em 3D |
| [Trilha de fotos no cursor](../src/catalog/animations/interactive/ImageTrail.tsx) · `image-trail` | Animação · Ao passar o mouse | [Image Trail](https://21st.dev/@danielpetho/components/image-trail) (@danielpetho) | 1,4 mil | Efeito de cursor que faltava, comum em portfólios e vitrines |
| [Letreiro que corre por uma curva](../src/catalog/animations/interactive/PathMarquee.tsx) · `path-marquee` | Animação · Fundos e ambiente | [Marquee Along SVG Path](https://21st.dev/@danielpetho/components/marquee-along-svg-path) (@danielpetho) | 1,5 mil | O letreiro do THOTH só andava em linha reta |
| [Paleta de comandos](../src/catalog/components/command-palette/CommandPalette.tsx) · `command-palette` | Componente · Navegação | [Apple Spotlight](https://21st.dev/@samitkapoor/components/apple-spotlight) (@samitkapoor) e [Action Search Bar](https://21st.dev/@kokonutd/components/action-search-bar) (@kokonutd) | 1,3 mil | O Kit HTML tinha uma paleta; o React não |
| [Abas que se expandem](../src/catalog/components/expandable-tabs/ExpandableTabs.tsx) · `expandable-tabs` | Componente · Abas | [Expandable Tabs](https://21st.dev/@victorwelander/components/expandable-tabs) (@victorwelander) | 3,5 mil | Barra compacta de ícones que continua dizendo onde você está |
| [Seletor em roda](../src/catalog/components/wheel-picker/WheelPicker.tsx) · `wheel-picker` | Componente · Datas | [Date Wheel Picker](https://21st.dev/@osiris-balonga/components/date-wheel-picker) (@osiris-balonga) | 612 | Data e hora em rodas, como no celular; o THOTH só tinha calendário |

O que mudou em relação a cada referência, e por quê:

- **Tela que se endireita:** as mesmas curvas (20° → 0°, escala 1,05 → 1, ou 0,7 → 0,9 em espaço estreito, título subindo 100 px) e a mesma sombra de seis camadas. A moldura usa as cores do tema em vez de cinza fixo; "estreito" é medido pela largura do próprio bloco (container query), não pela janela; `scrollContainer` deixa o efeito seguir a rolagem de uma caixa; `lag` (o "Atraso" da página) faz a tela alcançar a rolagem com suavidade, como o `scrub` numérico do GSAP. A demonstração é uma página de tamanho real (notebook ou, em telas estreitas, celular) desenhada em escala, com um painel de loja feito com os tokens do tema, sem imagem.
- **Trilha de fotos:** a mesma sequência (cresce até 1,2 em 0,1 s e some em 0,5 s), giro de até 15° e uma foto a cada 100 ms. A foto nasce centrada no cursor (na referência, no canto); funciona com o dedo (a página continua rolando na vertical); com movimento reduzido, nenhuma foto aparece.
- **Letreiro em curva:** a mesma curva da demonstração e o mesmo ritmo (8 % do caminho por segundo, 0,3× com o mouse sobre um item, arrastar com sensibilidade 0,1 e deslize que perde 4 % por quadro, `z-index` que sobe ao longo do caminho, itens girando com a curva). Um único laço de quadros escreve as posições (na referência, um valor animado por item); ele para fora da tela, com a aba escondida, com o foco do teclado dentro e com Pausar da página. O `viewBox` aceita origem negativa (folga para as fotos que giram), as bordas somem com uma máscara, as cópias repetidas ficam fora dos leitores de tela e do Tab (`inert`), um arraste não abre o item que está embaixo e `delay` adia o começo.
- **Paleta de comandos:** o visual é o do Spotlight (pílula grande, bolhas que se separam do campo como gotas, com o mesmo filtro SVG, texto do campo vazio que troca com desfoque, entrada com desfoque e mola 550/50); as linhas de resultado (descrição, tipo, atalho) vêm do Action Search Bar. O comportamento é o de uma paleta de verdade, que nenhuma das duas tinha: busca que ignora acentos e procura em sinônimos, ordem por relevância, setas, Enter, Esc em etapas, Ctrl K (⌘K), grupos que filtram (no Spotlight, as bolhas eram links), diálogo modal nativo, contagem de resultados anunciada e estado vazio. O campo fica no alto da tela; na referência ele ficava no centro e subia a cada letra.
- **Abas que se expandem:** a mesma mola (sem quique, 0,6 s, depois de 0,1 s) e o mesmo desenho, agora como abas de verdade: sempre há uma escolhida, com painel ligado a ela, setas, Home e End. Na referência, um clique fora desmarcava tudo; aqui ele só recolhe o nome.
- **Seletor em roda:** as mesmas medidas (linhas de 40 px, cinco à vista, ±45° em torno de um eixo 80 px atrás, escala 0,8, opacidade de 0,3 a 1) e a mesma mola (300/30), com o impulso do arraste projetado (velocidade × 0,2). Cada roda é uma lista de opções (na referência, um `spinbutton` cujo valor era a posição na lista, não o dia ou o ano). Um clique escolhe a linha desenhada mais perto do ponteiro (a rotação afasta as vizinhas do lugar e deixava vãos sem clique); soltar a roda sem mudar de linha a recentraliza (na referência ela podia parar entre duas linhas); no trackpad, ela anda uma linha por altura de linha (na referência, uma por evento, rápido demais); nas pontas, a rolagem passa para a página. Uma faixa contínua marca a linha escolhida, uma máscara substitui os degradês da cor do fundo, os meses vêm do `Intl` em português e há `TimeWheelPicker` para hora e um campo escondido para formulários.

## Selecionadas para uma próxima rodada

Boas candidatas que ainda ficaram de fora:

| Referência | Favoritos | Ideia para o THOTH |
| --- | --- | --- |
| [Project Showcase](https://21st.dev/@jatin-yadav05/components/project-showcase) | 2,3 mil | Lista de projetos com prévia de imagem que segue o cursor; animação da categoria "Ao passar o mouse" |
| [Stripe like gradient-shader](https://21st.dev/@meerbahadin10/components/stripe-like-gradient-shader) | 272 | Primeiro fundo em WebGL do laboratório, com as cores do tema |
| [Sidebar News](https://21st.dev/@dubinc/components/sidebar-news) | 927 | Pilha de novidades no menu lateral, que se dispensa deslizando |
| [Ink Reveal](https://21st.dev/@aayush-duhan/components/ink-reveal) | 1,3 mil | "Raspadinha": revelar o conteúdo pintando com o mouse ou o dedo |

## Formatos: React, HTML puro e Markdown

Desde a camada de exportação do THOTH, toda peça sai pelo painel de código em três formatos. Para as doze peças das duas rodadas:

| Formato | Situação |
| --- | --- |
| **React/TSX** | Todas. Cada arquivo importa só `react`, `motion/react` e Hugeicons, mais os arquivos do próprio catálogo listados com a peça (a central de notificações usa `Popover.tsx`, `Tooltip.tsx`, `floating.ts` e `focus.ts`; a paleta de comandos usa `focus.ts`). As cores são tokens do THOTH e o .zip leva o `thoth-theme.css`; as fotos dos exemplos vão junto, na pasta `public/` (nas animações, isso passou a valer também para as fotos que o exemplo passa ao componente, como as da trilha e do letreiro) |
| **HTML, CSS e JS puro** | Pelo equivalente do Kit HTML, quando ele cobre o comportamento principal: a paleta de comandos aponta para a Paleta de comandos do Kit (lista com grupos e Ctrl K, sem as bolhas e sem o efeito de gota). As demais não têm equivalente no Kit, e o painel diz isso. Uma versão própria sem React seria simples para a comparação, o mapa de calor, a sanfona, o globo (canvas puro) e o letreiro em curva (`offset-path` e um laço de quadros) |
| **Markdown para IA** | Todas: **Copiar para IA** monta a especificação da definição e do código real |
| **Editor de código** | Os componentes abrem na Área de testes com um `App.tsx` de exemplo, que o `check:exports` compila em TypeScript estrito |

## Correção encontrada no caminho

O `Popover` do catálogo chamava `focus()` no painel enquanto ele ainda estava escondido (`visibility: hidden`, até ser medido), e o foco não saía do botão, embora a documentação dissesse que entrava no balão. Agora o foco espera um quadro e entra no painel. Vale para todo balão que usa o `Popover` (inclusive o de notificações).

## Como foi conferido

Em Chrome sem janela (Playwright), na prévia real de cada página, nos temas escuro e claro, no desktop e a 375 px:

- **Comparação:** passeio inicial (50 → 96 → 4 → 50 em 2,6 s), mola ao clicar, arrastar, toque, setas, Shift, Page Up/Down, Home, End, duplo clique, rótulos que somem nas pontas, vertical, movimento reduzido (sem passeio e sem mola).
- **Mensagem para IA:** abrir e fechar (Esc, clique fora), crescer até 160 px com as sombras de rolagem, menu por mouse e teclado, esforço, anexar três imagens, prévia em tamanho grande e volta, remover, Enter envia, Parar a resposta, erro de microfone negado; ditado completo com um reconhecedor de teste (texto parcial, final, barras de nível, Parar).
- **Notificações:** abrir marca como lida e atualiza as contagens, abas por teclado, Aceitar convite, arquivar e Desfazer, marcar tudo como lido, foco dentro do balão e de volta ao sino com Esc, folha no celular, estado vazio.
- **Mapa de calor:** onda de entrada, rótulo acima do dia e deslizando entre dias, setas, Home, End, Enter escolhe o dia (anel), destaque pela legenda, troca de período (número rolando e onda na direção certa), rolagem lateral no celular começando pelas semanas recentes.
- **Globo:** giro sozinho, arrastar com impulso, setas e Home, 60 quadros por segundo, nenhuma alteração no DOM por quadro, cores trocando com o tema, parado com movimento reduzido (arrastar continua).
- **Sanfona:** abrir ao passar o mouse, setas, foco, botão só na faixa aberta, empilhada no celular.
- Verificação automática de acessibilidade de cada página sem pontos a revisar, nenhum erro no console, nenhuma rolagem horizontal; `tsc --noEmit` e `vite build` sem erros; `check:pages` no build de produção: 7 páginas × 2 larguras, 0 problemas.

**Não deu para conferir sem janela:** o ditado com microfone e o serviço de fala reais (o Chrome sem janela congela os quadros ao liberar o microfone). O caminho foi testado com um reconhecedor de teste e o erro de permissão com o real.

### Segunda rodada

Em Chrome sem janela, pelo protocolo de depuração (o mesmo `scripts/lib/chrome.mjs` dos verificadores), na prévia real de cada página, no desktop e a 375 px, com a prévia escura e a clara:

- **Tela que se endireita:** a inclinação e a subida do título medidas a cada quarto da rolagem (20° → 15° → 10° → 5° → 0°; título de 0 a −100 px), janela de notebook no desktop e de celular a 375 px, nenhuma rolagem horizontal.
- **Trilha de fotos:** até cinco fotos ao mesmo tempo com o mouse andando, e nenhuma 0,9 s depois que ele para.
- **Letreiro em curva:** 8 % do caminho por segundo, desacelera sobre um item e volta ao ritmo, arrastar com deslize depois de soltar, Pausar (Espaço) para tudo, 24 itens com as 16 cópias fora dos leitores de tela e do Tab, `z-index` de 1 a 10 ao longo da curva.
- **Paleta de comandos:** abrir pelo botão, por Enter e por Ctrl K (sem abrir também a busca do THOTH), nome do grupo no campo ao passar o mouse na bolha, buscas "rel", "configuracoes" (sem acento) e "dark" (sinônimo), setas dando a volta, Enter executa e devolve o foco ao botão, Esc limpa e depois fecha, filtro por bolha com etiqueta removível e Backspace, estado vazio, clique fora, contagem anunciada, movimento reduzido sem desfoque nem deslocamento, bolhas sob o campo no celular.
- **Abas que se expandem:** clique, setas dando a volta, Home, End, só a aba escolhida no Tab, painel ligado à aba, clique fora recolhe o nome sem trocar a aba nem fechar o painel.
- **Seletor em roda:** setas, Page Down, End, troca de mês ajustando o dia (31 de maio → 30 de junho), um clique da roda do mouse anda um ano e 80 px de trackpad andam dois, arrastar 120 px devagar anda três linhas, um peteleco segue o impulso, clique na linha de cima.
- Verificação automática de acessibilidade das três páginas de componente sem pontos a revisar, nenhum erro no console, `tsc --noEmit` sem erros. No build de produção: `check:pages` em todas as páginas de componentes e de animações (150 páginas × 2 larguras, 0 problemas) e `check:seo` (269 páginas do sitemap, nenhum erro). `check:exports` nas seis peças: as três animações e os três componentes passam em projetos React limpos (TypeScript estrito, build e Chrome a 375 px), e a paleta também na versão HTML do Kit.

