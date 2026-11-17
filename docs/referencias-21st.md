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

## Selecionadas para uma próxima rodada

Boas candidatas que ficaram fora desta rodada para manter a qualidade das seis:

| Referência | Favoritos | Ideia para o THOTH |
| --- | --- | --- |
| [Expandable Tabs](https://21st.dev/@victorwelander/components/expandable-tabs) | 3,5 mil | Barra de ícones em que só a aba ativa mostra o nome. Perto de Abas e Grupo de botões, por isso esperou |
| [Project Showcase](https://21st.dev/@jatin-yadav05/components/project-showcase) | 2,3 mil | Lista de projetos com prévia de imagem que segue o cursor; animação da categoria "Ao passar o mouse" |
| [Date Wheel Picker](https://21st.dev/@osiris-balonga/components/date-wheel-picker) | 612 | Seletor em roda, como no iPhone, para data e hora no celular |
| [Stripe like gradient-shader](https://21st.dev/@meerbahadin10/components/stripe-like-gradient-shader) | 272 | Primeiro fundo em WebGL do laboratório, com as cores do tema |
| [Sidebar News](https://21st.dev/@dubinc/components/sidebar-news) | 927 | Pilha de novidades no menu lateral, que se dispensa deslizando |
| [Marquee Along SVG Path](https://21st.dev/@danielpetho/components/marquee-along-svg-path) | 1,5 mil | Letreiro que corre por um caminho curvo |
| [Ink Reveal](https://21st.dev/@aayush-duhan/components/ink-reveal) | 1,3 mil | "Raspadinha": revelar o conteúdo pintando com o mouse ou o dedo |

## Formatos: React, HTML puro e Markdown

| Formato | Situação |
| --- | --- |
| **React/TSX** | Os seis componentes. Cada arquivo importa só `react`, `motion/react` e Hugeicons; a central de notificações também usa `Popover.tsx`, `Tooltip.tsx`, `floating.ts` e `focus.ts` do catálogo, listados nos arquivos dela. As cores são tokens do THOTH (`bg-surface`, `text-fg`…): em outro projeto, troque pelas suas ou defina as variáveis `--color-*`. O mapa de calor usa essas variáveis no próprio CSS; o globo as lê em tempo de execução e cai em cores neutras quando não existem |
| **Markdown para IA** | Já funciona: **Copiar para IA** monta o texto a partir da definição e do código real de cada componente |
| **Editor de código** | Os seis abrem em **Abrir no editor de código** com um `App.tsx` de exemplo (React via esm.sh, precisa de internet) |
| **HTML, CSS e JS puro** | **Não foi feito.** O Kit HTML é importado da biblioteca Orthos UI por `kit:import` e não tem lugar para peças escritas à mão; criar isso agora seria uma estrutura paralela |

**Proposta para o HTML puro:** se o Kit HTML passar a aceitar peças próprias do THOTH, o caminho é uma pasta `src/catalog/kit-local/<id>/` com `index.html`, `style.css` e `script.js`, lida pelo mesmo `loadKitDetail` e mostrada pelo mesmo `KitFrame` (o `<iframe srcdoc>` isolado). Dos seis, os bons candidatos para uma versão sem React são a comparação (é um `clip-path` e uma mola em ~120 linhas), o mapa de calor (grade estática com CSS) e a sanfona (CSS quase todo). O globo também funciona, porque já é canvas puro.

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
