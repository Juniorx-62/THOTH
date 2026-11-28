# Origem das peças inspiradas em outras bibliotecas

Algumas peças do catálogo partiram de padrões vistos em bibliotecas públicas. Este documento registra **de onde veio a ideia e sob quais condições**. Ele existe por atribuição e licença, não como guia de uso dessas bibliotecas.

## Regra aplicada

- **Nenhum código de terceiros foi copiado ou portado.** Cada peça foi escrita do zero para o THOTH, com os tokens do tema, textos em português, padrões do WAI-ARIA e sem dependência nova. Nomes e ids são do THOTH.
- **React Bits** (`DavidHDev/react-bits`) usa **MIT + Commons Clause**: o código pode ser usado dentro de um aplicativo ou site, mas não redistribuído como componente, sozinho, num pacote ou como versão portada. Como o THOTH publica código para copiar e exportar, nenhum código do React Bits foi lido, copiado ou portado: cada efeito foi recriado a partir do comportamento visível na demonstração pública e da descrição das opções.
- **21st.dev:** o código dos componentes só aparece com login, então não foi usado. A referência técnica veio do pacote público da própria demonstração (curvas, tempos, molas e medidas), e cada peça foi reescrita. Autores e licenças, quando informados pela página, estão na tabela.
- Se o autor de uma referência pedir a retirada ou a atribuição de outra forma, a peça deve ser ajustada ou removida (ver `docs/recovery/` para remoção sem perda).

## Peças inspiradas no 21st.dev

| Peça no THOTH | Inspiração |
| --- | --- |
| Comparação antes e depois · `compare-slider` | [Compare Reveal](https://21st.dev/@rmahammad/components/compare-reveal) (@rmahammad, MIT); a categoria é liderada por [Image Comparison Slider](https://21st.dev/@minhxthanh/components/image-comparison-slider) (1,6 mil) |
| Campo de mensagem para IA · `prompt-input` | [Ai chat input](https://21st.dev/@jahed/components/ai-chat-input) (@jahed) |
| Central de notificações · `notification-center` | [Notifications Menu](https://21st.dev/@ahmedmayara/components/notifications-menu) (@ahmedmayara), com o balão que vira folha no celular e o arquivar ao passar o mouse do [Vercel Notification Popover](https://21st.dev/@patrick-xin/components/vercel-notification-popover) (MIT) |
| Mapa de calor de atividade · `activity-heatmap` | [Activity Heatmap](https://21st.dev/@kuratlielia/components/activity-heatmap) (@kuratlielia, MIT) |
| Globo interativo · `globe` | [COBE Globe](https://21st.dev/@shuding/components/cobe-globe) (@shuding, MIT) e [Wireframe Dotted Globe](https://21st.dev/@moazamtrade/components/wireframe-dotted-globe) (3,5 mil) |
| Galeria em sanfona · `image-accordion` | [Expanding Cards](https://21st.dev/@vaib215/components/expanding-cards) (@vaib215); na categoria, [Interactive Image Accordion](https://21st.dev/@minhxthanh/components/interactive-image-accordion) tem 4,4 mil |
| Tela que se endireita ao rolar · `container-scroll` | [Container Scroll Animation](https://21st.dev/@manuarora700/components/container-scroll-animation) (@manuarora700, da Aceternity) |
| Trilha de fotos no cursor · `image-trail` (removida em 27/11/2026) | [Image Trail](https://21st.dev/@danielpetho/components/image-trail) (@danielpetho) |
| Letreiro que corre por uma curva · `path-marquee` | [Marquee Along SVG Path](https://21st.dev/@danielpetho/components/marquee-along-svg-path) (@danielpetho) |
| Paleta de comandos · `command-palette` | [Apple Spotlight](https://21st.dev/@samitkapoor/components/apple-spotlight) (@samitkapoor) e [Action Search Bar](https://21st.dev/@kokonutd/components/action-search-bar) (@kokonutd) |
| Abas que se expandem · `expandable-tabs` | [Expandable Tabs](https://21st.dev/@victorwelander/components/expandable-tabs) (@victorwelander) |
| Seletor em roda · `wheel-picker` | [Date Wheel Picker](https://21st.dev/@osiris-balonga/components/date-wheel-picker) (@osiris-balonga) |

## Peças inspiradas no React Bits

| Peça no THOTH | Inspiração |
| --- | --- |
| Texto em círculo · `circular-text` | [Circular Text](https://reactbits.dev/text-animations/circular-text) |
| Texto com falha · `glitch-text` | [Glitch Text](https://reactbits.dev/text-animations/glitch-text) |
| Texto com degradê em movimento · `gradient-text` | [Gradient Text](https://reactbits.dev/text-animations/gradient-text) |
| Letras desenhadas a traço · `stroke-text` | [Stroke Text](https://reactbits.dev/text-animations/stroke-text) |
| Foco que percorre as palavras · `focus-words` | [True Focus](https://reactbits.dev/text-animations/true-focus) |
| Painel de letras que viram · `split-flap` | [Split Flap Text](https://reactbits.dev/text-animations/split-flap-text) |
| Texto com profundidade · `depth-text` | [Depth Text](https://reactbits.dev/text-animations/depth-text) |
| Texto com eco · `echo-text` | [Echo Text](https://reactbits.dev/text-animations/echo-text) |
| Texto que se desdobra · `fold-text` | [Fold Text](https://reactbits.dev/text-animations/fold-text) |
| Texto trêmulo · `fuzzy-text` | [Fuzzy Text](https://reactbits.dev/text-animations/fuzzy-text) |
| Letras em roleta · `letter-shuffle` | [Shuffle](https://reactbits.dev/text-animations/shuffle) |
| Texto de partículas · `particle-text` | [Particle Text](https://reactbits.dev/text-animations/particle-text) |
| Texto que corre por uma curva · `curved-text` | [Curved Loop](https://reactbits.dev/text-animations/curved-loop) e [Text Loop](https://reactbits.dev/text-animations/text-loop) |
| Corrente de letras · `text-trail` | [Text Cursor](https://reactbits.dev/text-animations/text-cursor) |
| Faixas que aceleram com a rolagem · `velocity-marquee` | [Scroll Velocity](https://reactbits.dev/text-animations/scroll-velocity) |
| Título com foto nas letras · `photo-heading` (removida em 27/11/2026) | [Masked Heading](https://reactbits.dev/text-animations/masked-heading) |
| Texto em ASCII · `ascii-text` | [ASCII Text](https://reactbits.dev/text-animations/ascii-text) |
| Letras que viram contorno · `outline-letters` | [Tech Text](https://reactbits.dev/text-animations/tech-text) |
| Texto que entorta sob o cursor · `warp-text` | [Warp Text](https://reactbits.dev/text-animations/warp-text) |
| Palavras que caem · `falling-words` | [Falling Text](https://reactbits.dev/text-animations/falling-text) |
| Brilho no texto · `text-shimmer` | [Shiny Text](https://reactbits.dev/text-animations/shiny-text) |
| Texto revelado pela rolagem · `scroll-text-reveal` | [Scroll Reveal](https://reactbits.dev/text-animations/scroll-reveal) |
| Contagem crescente · `number-counter` | [Count Up](https://reactbits.dev/text-animations/count-up) |
| Texto embaralhado · `text-scramble` | [Decrypted Text](https://reactbits.dev/text-animations/decrypted-text) |
| Máquina de escrever · `typewriter` | [Text Type](https://reactbits.dev/text-animations/text-type) |
| Palavras que giram em 3D · `flip-words` | [Rotating Text](https://reactbits.dev/text-animations/rotating-text) |
| Palavras que surgem · `word-reveal` | [Split Text](https://reactbits.dev/text-animations/split-text) e [Blur Text](https://reactbits.dev/text-animations/blur-text) |
| Letras que reagem ao cursor · `reactive-letters` | [Text Pressure](https://reactbits.dev/text-animations/text-pressure), [Variable Proximity](https://reactbits.dev/text-animations/variable-proximity) e [Scrambled Text](https://reactbits.dev/text-animations/scrambled-text) |
| Reflexo ao passar o mouse · `glare-hover` | [Glare Hover](https://reactbits.dev/animations/glare-hover) |
| Granulado de filme · `film-grain` (removida em 27/11/2026) | [Noise](https://reactbits.dev/animations/noise) |
| Borda elétrica · `electric-border` (removida em 27/11/2026) | [Electric Border](https://reactbits.dev/animations/electric-border) |
| Transição em pixels · `pixel-transition` | [Pixel Transition](https://reactbits.dev/animations/pixel-transition) |
| Cursor de bolhas · `blob-cursor` (removida em 27/11/2026) | [Blob Cursor](https://reactbits.dev/animations/blob-cursor) |
| Cubos que seguem o cursor · `cube-grid` | [Cubes](https://reactbits.dev/animations/cubes) |
| Mira que segue o cursor · `crosshair` (removida em 27/11/2026) | [Crosshair](https://reactbits.dev/animations/crosshair) |
| Fotos em órbita · `orbit-images` | [Orbit Images](https://reactbits.dev/animations/orbit-images) |
| Rastro de pixels · `pixel-trail` (removida em 27/11/2026) | [Pixel Trail](https://reactbits.dev/animations/pixel-trail) |
| Fitas que seguem o cursor · `ribbons` (removida em 27/11/2026) | [Ribbons](https://reactbits.dev/animations/ribbons) |
| Bolhas que se fundem · `meta-balls` (removida em 27/11/2026) | [Meta Balls](https://reactbits.dev/animations/meta-balls) |
| Enxame que segue o cursor · `swarm-cursor` (removida em 27/11/2026) | [Swarm Cursor](https://reactbits.dev/animations/swarm-cursor) |
| Cursor fantasma · `ghost-cursor` (removida em 27/11/2026) | [Ghost Cursor](https://reactbits.dev/animations/ghost-cursor) |
| Adesivo que descola · `sticker-peel` (removida em 27/11/2026) | [Sticker Peel](https://reactbits.dev/animations/sticker-peel) |
| Borda estrelada · `star-border` | [Star Border](https://reactbits.dev/animations/star-border) |
| Linhas magnéticas · `magnet-lines` (removida em 27/11/2026) | [Magnet Lines](https://reactbits.dev/animations/magnet-lines) |
| Cursor-alvo · `target-cursor` | [Target Cursor](https://reactbits.dev/animations/target-cursor) |
| Antigravidade · `antigravity` (removida em 27/11/2026) | [Antigravity](https://reactbits.dev/animations/antigravity) |
| Carrossel de logos · `logo-loop` | [Logo Loop](https://reactbits.dev/animations/logo-loop) |
| Plasma · `plasma` (removida em 27/11/2026) | Plasma |
| Seda · `silk` (removida em 27/11/2026) | Silk |
| Ondas de linhas · `waves` (removida em 27/11/2026) | Waves |
| Véu escuro · `dark-veil` (removida em 27/11/2026) | Dark Veil |
| Raios de luz · `light-rays` (removida em 27/11/2026) | Light Rays |
| Cromo líquido · `liquid-chrome` (removida em 27/11/2026) | Liquid Chrome |
| Explosão prismática · `prismatic-burst` (removida em 27/11/2026) | Prismatic Burst |
| Galáxia · `galaxy` (removida em 27/11/2026) | Galaxy |
| Relâmpago · `lightning` (removida em 27/11/2026) | Lightning |
| Grade com varredura · `grid-scan` (removida em 27/11/2026) | Grid Scan |
| Meio-tom pontilhado · `dither` (removida em 27/11/2026) | Dither |
| Neve de pixels · `pixel-snow` (removida em 27/11/2026) | Pixel Snow |
| Orbe · `orb` (removida em 27/11/2026) | Orb |
| Fios luminosos · `threads` (removida em 27/11/2026) | Threads |
| Hipervelocidade · `hyperspeed` (removida em 27/11/2026) | Hyperspeed |
| Persianas de degradê · `gradient-blinds` (removida em 27/11/2026) | Gradient Blinds |
| Fluxo de laser · `laser-flow` (removida em 27/11/2026) | Laser Flow |
| Prisma · `prism` (removida em 27/11/2026) | Prism |
| Terminal com falhas · `faulty-terminal` (removida em 27/11/2026) | Faulty Terminal |
| Aurora boreal · `aurora-shader` (removida em 27/11/2026) | Aurora |
| Constelação de partículas · `particles` (removida em 27/11/2026) | Particles (Canvas 2D) |
| Esferas de vidro · `ballpit` (removida em 27/11/2026) | Ballpit (Canvas 2D, física própria de círculos) |
| Grade que se deforma · `grid-distortion` (removida em 27/11/2026) | Grid Distortion |
| Forma desfocada · `shape-blur` (removida em 27/11/2026) | Shape Blur |
| Parede em movimento · `grid-motion` (removida em 27/11/2026) | Grid Motion (DOM, na categoria Ao passar o mouse) |
| Grade que ganha cor · `chroma-grid` | Chroma Grid |
| Blocos com brilho na borda · `magic-bento` | Magic Bento |
| Navegação gosmenta · `gooey-nav` | Gooey Nav |
| Menu que escorre · `flowing-menu` | Flowing Menu |
| Pasta que abre · `folder` | Folder |
| Superfície de vidro · `glass-surface` | Glass Surface (sem refração real: blur, brilho e borda) |
| Cartão de pixels · `pixel-card` | Pixel Card |
| Lista animada · `animated-list` | Animated List |
| Mosaico em colunas · `masonry` | Masonry |
| Pilha na rolagem · `scroll-stack` | Scroll Stack |
| Ícones de vidro · `glass-icons` (removida em 27/11/2026) | Glass Icons |
| Controle elástico · `elastic-slider` | Elastic Slider |
| Menu em camadas · `staggered-menu` | Staggered Menu |
| Menu de bolhas · `bubble-menu` (removida em 27/11/2026) | Bubble Menu |
| Barra que vira cartões · `card-nav` | Card Nav |
| Lista que não acaba · `infinite-scroll` | Infinite Scroll |
| Cartão que se desfaz · `decay-card` (removida em 27/11/2026) | Decay Card (filtro de deslocamento em SVG) |
| Lente de vidro líquido · `fluid-glass` (removida em 27/11/2026) | Fluid Glass (CSS e SVG; a refração só aparece em navegadores Chromium) |
| Globo de fotos · `dome-gallery` | Dome Gallery (CSS 3D, sem three.js) |
| Fluido que segue o cursor · `splash-cursor` (removida em 27/11/2026) | Splash Cursor (fluido de verdade numa grade 64 × 64 na CPU: velocidade, pressão e tinta) |
| Cartazes voando · `flying-posters` | Flying Posters (CSS 3D) |


## Peças de origem própria

Estas peças partiram de interfaces próprias, já existentes, e foram reescritas para o THOTH em 28/11/2026: com os tokens e a identidade do THOTH (limão e lavanda, o símbolo do crescente com o losango), textos de exemplo novos e sem dependência nova.

| Peça no THOTH | Observação |
|---|---|
| Balão de conversa · `chat-bubble` | Mensagens agrupadas, hora que abre ao tocar, reações e ações |
| Botão para ir ao fim, na Área de rolagem · `scroll-area` | Opção nova da peça existente |
| Troca automática, na Fila de avisos · `banner-queue` | Opção nova da peça existente, pelo tempo de leitura |
| Seletor de tema · `theme-picker` | Miniaturas de painel pintadas com cada tema |
| Recorte de foto · `photo-cropper` | Moldura redonda ou quadrada, zoom no ponteiro, pinça e giro |
| Código QR · `qr-code` | Codificador próprio, sem biblioteca; as matrizes foram conferidas contra o pacote público `qrcode-generator` |
| Símbolo desenhado · `symbol-draw` | O símbolo do THOTH que se desenha e se enche |
| Sonar · `sonar` | Ondas contínuas para "esperando outro sistema" |
| Espera longa · `long-wait` | Navegador desenhado com luzes que correm até ele |
| Mascote 3D · `thoth-mascot` | Refeito em CSS 3D, sem WebGL, com o símbolo do THOTH como personagem |
