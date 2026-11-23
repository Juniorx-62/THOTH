# Referências do React Bits (novembro de 2026)

Registro do uso do [React Bits](https://reactbits.dev) gratuito (de David Haz) como fonte de inspiração para o THOTH.

## Licença e como o trabalho foi feito

O repositório `DavidHDev/react-bits` usa **MIT + Commons Clause**: o código pode ser usado dentro de um aplicativo ou site, mas não pode ser redistribuído como componente, sozinho, num pacote ou como versão portada. O THOTH publica código para copiar e exportar, então **nenhum código do React Bits foi lido, copiado ou portado**. Cada efeito foi recriado do zero a partir do comportamento visível na demonstração pública e da descrição das opções, com os tokens, os textos em português e as regras de acessibilidade do THOTH. Nomes e ids são do THOTH.

## Peças que entraram

| Peça no THOTH | Inspiração (React Bits) | Técnica |
| --- | --- | --- |
| Texto em círculo · `circular-text` | [Circular Text](https://reactbits.dev/text-animations/circular-text) | Motion + laço de quadros; acelera, desacelera ou para com o mouse; gira com a mão |
| Texto com falha · `glitch-text` | [Glitch Text](https://reactbits.dev/text-animations/glitch-text) | CSS puro (sai também em HTML); cópias com `aria-hidden` |
| Texto com degradê em movimento · `gradient-text` | [Gradient Text](https://reactbits.dev/text-animations/gradient-text) | CSS puro com as cores do tema (`background-clip: text`) |
| Letras desenhadas a traço · `stroke-text` | [Stroke Text](https://reactbits.dev/text-animations/stroke-text) | CSS puro sobre SVG (`stroke-dashoffset`, depois o preenchimento) |
| Foco que percorre as palavras · `focus-words` | [True Focus](https://reactbits.dev/text-animations/true-focus) | Motion: desfoque por palavra e moldura de cantos com mola; modo manual segue o mouse |
| Painel de letras que viram · `split-flap` | [Split Flap Text](https://reactbits.dev/text-animations/split-flap-text) | React + CSS 3D; frase final anunciada numa região `aria-live` |
| Texto com profundidade · `depth-text` | [Depth Text](https://reactbits.dev/text-animations/depth-text) | Motion: camadas em `translateZ` e inclinação com mola na direção do mouse |
| Texto com eco · `echo-text` | [Echo Text](https://reactbits.dev/text-animations/echo-text) | Laço de quadros: cópias que seguem a palavra com atraso, oito sem o mouse |
| Texto que se desdobra · `fold-text` | [Fold Text](https://reactbits.dev/text-animations/fold-text) | Motion: cada letra gira a partir da base, em cascata |
| Texto trêmulo · `fuzzy-text` | [Fuzzy Text](https://reactbits.dev/text-animations/fuzzy-text) | Canvas 2D: faixas de 1 px deslocadas ao acaso, mais fortes com o mouse |
| Letras em roleta · `letter-shuffle` | [Shuffle](https://reactbits.dev/text-animations/shuffle) | Motion: um rolo por letra, em cascata; repete com o mouse |
| Texto de partículas · `particle-text` | [Particle Text](https://reactbits.dev/text-animations/particle-text) | Canvas 2D: pontos amostrados do texto com mola, afastados pelo mouse, espalhados no clique |
| Texto que corre por uma curva · `curved-text` | [Curved Loop](https://reactbits.dev/text-animations/curved-loop) e [Text Loop](https://reactbits.dev/text-animations/text-loop) | SVG `textPath` com `startOffset` num laço de quadros; desacelera com o mouse |
| Corrente de letras · `text-trail` | [Text Cursor](https://reactbits.dev/text-animations/text-cursor) | Laço de quadros (corrente) e Web Animations (carimbo) |
| Faixas que aceleram com a rolagem · `velocity-marquee` | [Scroll Velocity](https://reactbits.dev/text-animations/scroll-velocity) | Motion (`useScroll`, `useVelocity`, `useAnimationFrame`) |
| Título com foto nas letras · `photo-heading` | [Masked Heading](https://reactbits.dev/text-animations/masked-heading) | Motion + `background-clip: text` com foto de `public/fotos` |
| Texto em ASCII · `ascii-text` | [ASCII Text](https://reactbits.dev/text-animations/ascii-text) | Canvas 2D (a referência usa three.js): amostragem por célula, onda e embaralhar sob o mouse |
| Letras que viram contorno · `outline-letters` | [Tech Text](https://reactbits.dev/text-animations/tech-text) | Dois SVG sobrepostos e uma máscara radial que segue o mouse |
| Texto que entorta sob o cursor · `warp-text` | [Warp Text](https://reactbits.dev/text-animations/warp-text) | WebGL puro (shader próprio de lente e ondulação), com texto comum de reserva |
| Palavras que caem · `falling-words` | [Falling Text](https://reactbits.dev/text-animations/falling-text) | Física simples feita à mão (gravidade, quique, empilhamento), sem matter-js |

## Peças do THOTH ampliadas

| Peça | Inspiração | O que entrou (o padrão mantém o comportamento anterior) |
| --- | --- | --- |
| Brilho no texto · `text-shimmer` | [Shiny Text](https://reactbits.dev/text-animations/shiny-text) | inclinação e sentido do brilho |
| Texto revelado pela rolagem · `scroll-text-reveal` | [Scroll Reveal](https://reactbits.dev/text-animations/scroll-reveal) | desfoque antes de acender |
| Contagem crescente · `number-counter` | [Count Up](https://reactbits.dev/text-animations/count-up) | valor inicial (contagem regressiva), texto antes e depois do número |
| Texto embaralhado · `text-scramble` | [Decrypted Text](https://reactbits.dev/text-animations/decrypted-text) | revelar a partir do início, do fim, do centro ou fora de ordem |
| Máquina de escrever · `typewriter` | [Text Type](https://reactbits.dev/text-animations/text-type) | outras frases, digitadas, mantidas e apagadas em sequência |
| Palavras que giram em 3D · `flip-words` | [Rotating Text](https://reactbits.dev/text-animations/rotating-text) | trocas por deslizar e por desfoque, além de girar |
| Palavras que surgem · `word-reveal` | [Split Text](https://reactbits.dev/text-animations/split-text) e [Blur Text](https://reactbits.dev/text-animations/blur-text) | dividir por letras, além de palavras |
| Letras que reagem ao cursor · `reactive-letters` | [Text Pressure](https://reactbits.dev/text-animations/text-pressure), [Variable Proximity](https://reactbits.dev/text-animations/variable-proximity) e [Scrambled Text](https://reactbits.dev/text-animations/scrambled-text) | efeito ampliar (lente), além de subir |

Ficaram sem peça própria: Scroll Float (coberto pelo texto revelado pela rolagem). Peças do React Bits que dependem de 3D pesado ou física e não têm alternativa sem dependência nova não entraram.

## Categoria Animações

| Peça no THOTH | Inspiração (React Bits) | Técnica |
| --- | --- | --- |
| Reflexo ao passar o mouse · `glare-hover` | [Glare Hover](https://reactbits.dev/animations/glare-hover) | CSS puro, também no foco do teclado |
| Granulado de filme · `film-grain` | [Noise](https://reactbits.dev/animations/noise) | Canvas 2D pequeno repetido com `mix-blend-mode` |
| Borda elétrica · `electric-border` | [Electric Border](https://reactbits.dev/animations/electric-border) | Filtro SVG de turbulência só no contorno |
| Transição em pixels · `pixel-transition` | [Pixel Transition](https://reactbits.dev/animations/pixel-transition) | Motion: grade em ordem espalhada; é um botão com `aria-pressed` |
| Cursor de bolhas · `blob-cursor` | [Blob Cursor](https://reactbits.dev/animations/blob-cursor) | Filtro SVG de gosma e laço de quadros |
| Cubos que seguem o cursor · `cube-grid` | [Cubes](https://reactbits.dev/animations/cubes) | CSS 3D, ângulo por proximidade do mouse |
| Mira que segue o cursor · `crosshair` | [Crosshair](https://reactbits.dev/animations/crosshair) | Linhas movidas por `transform`, com coordenadas |
| Fotos em órbita · `orbit-images` | [Orbit Images](https://reactbits.dev/animations/orbit-images) | Laço de quadros numa elipse, profundidade por escala e camada |
| Rastro de pixels · `pixel-trail` | [Pixel Trail](https://reactbits.dev/animations/pixel-trail) | Canvas 2D numa grade; só redesenha enquanto há pixels apagando |
| Fitas que seguem o cursor · `ribbons` | [Ribbons](https://reactbits.dev/animations/ribbons) | Canvas 2D (a referência usa ogl): correntes de pontos com as cores de gráfico do tema |
| Bolhas que se fundem · `meta-balls` | [Meta Balls](https://reactbits.dev/animations/meta-balls) | Canvas 2D: campo de metaballs num canvas pequeno, ampliado |
| Enxame que segue o cursor · `swarm-cursor` | [Swarm Cursor](https://reactbits.dev/animations/swarm-cursor) | Canvas 2D: partículas com atração, oscilação e atrito |
| Cursor fantasma · `ghost-cursor` | [Ghost Cursor](https://reactbits.dev/animations/ghost-cursor) | Canvas 2D: pontos desfocados que somem aos poucos |
| Adesivo que descola · `sticker-peel` | [Sticker Peel](https://reactbits.dev/animations/sticker-peel) | Motion: `clip-path` e uma dobra com mola |
| Borda estrelada · `star-border` | [Star Border](https://reactbits.dev/animations/star-border) | CSS puro: dois gradientes radiais correm pelas bordas |
| Linhas magnéticas · `magnet-lines` | [Magnet Lines](https://reactbits.dev/animations/magnet-lines) | Grade de traços girados na direção do mouse |
| Cursor-alvo · `target-cursor` | [Target Cursor](https://reactbits.dev/animations/target-cursor) | Quatro cantos que se encaixam no botão sob o mouse |
| Antigravidade · `antigravity` | [Antigravity](https://reactbits.dev/animations/antigravity) | Canvas 2D: partículas que formam um anel em volta do mouse |
| Carrossel de logos · `logo-loop` | [Logo Loop](https://reactbits.dev/animations/logo-loop) | Web Animations API, duas cópias deslocadas pela metade |

## Categoria Fundos e ambiente (WebGL e Canvas 2D)

Todos recriados do zero, sem three.js nem ogl ([decisão 0011](DECISIONS/0011-3d-e-fisica-sem-dependencias.md)). Os de shader são arquivos autônomos: canvas, shader de fragmento em tela cheia e laço de quadros. Os de brilho usam um palco escuro nos dois temas.

| Peça no THOTH | Inspiração (React Bits) |
| --- | --- |
| Plasma · `plasma` | Plasma |
| Seda · `silk` | Silk |
| Ondas de linhas · `waves` | Waves |
| Véu escuro · `dark-veil` | Dark Veil |
| Raios de luz · `light-rays` | Light Rays |
| Cromo líquido · `liquid-chrome` | Liquid Chrome |
| Explosão prismática · `prismatic-burst` | Prismatic Burst |
| Galáxia · `galaxy` | Galaxy |
| Relâmpago · `lightning` | Lightning |
| Grade com varredura · `grid-scan` | Grid Scan |
| Meio-tom pontilhado · `dither` | Dither |
| Neve de pixels · `pixel-snow` | Pixel Snow |
| Orbe · `orb` | Orb |
| Fios luminosos · `threads` | Threads |
| Hipervelocidade · `hyperspeed` | Hyperspeed |
| Persianas de degradê · `gradient-blinds` | Gradient Blinds |
| Fluxo de laser · `laser-flow` | Laser Flow |
| Prisma · `prism` | Prism |
| Terminal com falhas · `faulty-terminal` | Faulty Terminal |
| Aurora boreal · `aurora-shader` | Aurora |
| Constelação de partículas · `particles` | Particles (Canvas 2D) |
| Esferas de vidro · `ballpit` | Ballpit (Canvas 2D, física própria de círculos) |
| Grade que se deforma · `grid-distortion` | Grid Distortion |
| Forma desfocada · `shape-blur` | Shape Blur |
| Parede em movimento · `grid-motion` | Grid Motion (DOM, na categoria Ao passar o mouse) |

## Peças de interface (em Animações)

| Peça no THOTH | Inspiração (React Bits) |
| --- | --- |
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
| Ícones de vidro · `glass-icons` | Glass Icons |
| Controle elástico · `elastic-slider` | Elastic Slider |
| Menu em camadas · `staggered-menu` | Staggered Menu |
| Menu de bolhas · `bubble-menu` | Bubble Menu |
| Barra que vira cartões · `card-nav` | Card Nav |
| Lista que não acaba · `infinite-scroll` | Infinite Scroll |
| Cartão que se desfaz · `decay-card` | Decay Card (filtro de deslocamento em SVG) |
| Lente de vidro líquido · `fluid-glass` | Fluid Glass (CSS e SVG; a refração só aparece em navegadores Chromium) |
| Globo de fotos · `dome-gallery` | Dome Gallery (CSS 3D, sem three.js) |
| Fluido que segue o cursor · `splash-cursor` | Splash Cursor (fluido de verdade numa grade 64 × 64 na CPU: velocidade, pressão e tinta) |
| Cartazes voando · `flying-posters` | Flying Posters (CSS 3D) |

## Já cobertos por peças que existiam

Click Spark (`click-spark`), Magnet (`magnetic-button`), Image Trail (`image-trail`), Gradual Blur (`progressive-blur`), Dock (`dock-magnify`), Dot Grid (`dot-grid`), Carousel (`carousel`), Stepper (`stepper`), Counter (`number-counter`), Spotlight Card (`spotlight`), Animated Content e Fade Content (`fade-up`, `scroll-reveal`), Aurora em CSS (`aurora`).

## Auditoria de 22/11/2026: o que foi consolidado, trocado e refeito

Depois de testar a interface, 20 peças saíram do catálogo por repetirem outra ou por serem fracas:

| Saiu | Por quê |
| --- | --- |
| Iridescência, Curvas de cor, Tinta metálica, Éter líquido, Tinta em redemoinho | Campos de ruído coloridos que se pareciam com Plasma, Seda e Cromo líquido |
| Feixes de luz, Pilar de luz | Repetiam Raios de luz, Fluxo de laser e Relâmpago |
| Linhas flutuantes, Grade de ondas, Explosões de pixels | Repetiam Ondas de linhas, Fios luminosos, Grade que se deforma e Neve de pixels |
| Quadrados à deriva, Letras com falha | Repetiam Pontos em grade (Dot Grid), Grade retrô e Terminal com falhas |
| Cartão inclinado, Cartão de perfil, Cartas que quicam, Cartões que se revezam, Pilha de arrastar | Repetiam Inclinação 3D, Cartão holográfico, Leque de cartões e Pilha de cartões |
| Navegação em pílulas, Menu esférico, Galeria em arco | Repetiam Navegação gosmenta, Globo de fotos e Carrossel em anel |

Entraram no lugar, com mecânicas que o laboratório ainda não tinha: **Lente de revelação** (máscara que segue o mouse entre duas fotos), **Interruptor com mola** (achatar e lançar) e **Ilha dinâmica** (pílula que muda de forma).

Regras que passaram a valer para as peças novas:

- Fundos aparecem atrás de um mini destaque (título e botão) e ocupam o card inteiro, em vez de um retângulo solto.
- Só `transform`, `opacity` e `clip-path` são animados. Saíram `width`, `height`, `left` e `backdrop-filter` de efeitos em movimento (Navegação gosmenta, Barra que vira cartões, Controle elástico, Mira, Adesivo, Grade que ganha cor e Superfície de vidro).
- Toda animação contínua para fora da tela (`IntersectionObserver`) e, quando não há mouse, o laço de quadros descansa.
- Nada de `useState` em movimento do mouse: a posição vai direto para o DOM, por `ref` ou variável CSS.
- Fotos de `public/fotos` e a logo oficial do THOTH no lugar de quadrados e iniciais.

## Apresentação premium (23/11/2026)

Depois de ver os cards na vitrine, três problemas foram corrigidos:

- **O mouse não acompanhava o cursor nos cards.** A prévia do card é reduzida com `transform: scale`, então `getBoundingClientRect()` volta pixels reduzidos e 17 peças liam o ponteiro em pixels do tamanho cheio. Elas agora dividem pela escala (`rect.width / offsetWidth`), como o Dot Grid e o Click Spark já faziam. Teste: a lente fica sob o cursor com a prévia a 0,61.
- **Peças com cara de componente barato.** Cada efeito agora aparece dentro do componente que o usaria (`definitions/scenes.tsx`): fundos e cursores num destaque de landing escuro, com a logo do THOTH, título, botões e retratos; cursores sobre uma foto real; menus, interruptores e cartões sobre uma foto escurecida. A Lente de revelação, o reflexo de produto e a transição em pixels viraram cartões completos (legendas, preço, botão).
- **Fotos genéricas.** 18 fotos novas em `public/fotos/premium/` (paisagens, produtos e retratos), com créditos em `public/fotos/CREDITOS.md`. A exportação de animações em CSS passou a levar as fotos usadas no estilo.

## Cenários por peça e botão "Só o efeito" (23/11/2026)

Depois de testar a vitrine, o fundo de foto igual atrás de cada peça foi retirado. No lugar:

- **Cada efeito de passar o mouse ou de clique tem o seu cenário**, uma página que faz sentido para ele (`definitions/pages.tsx`): site de fotógrafo para o menu em camadas, página de produto para a mira, tela de configurações para o interruptor, gerenciador de arquivos para a pasta, tampa de notebook para o adesivo, celular para a ilha dinâmica, player de música para o controle elástico, entre outros. Cada página é desenhada em 640 × 400 e escalada para o palco, então fica igual no cartão e na página da peça.
- **Botão "Cenário / Só o efeito"** na barra da prévia (só nas peças que têm cenário). "Só o efeito" mostra a peça sozinha no fundo da cor do tema, para validar o efeito sem nada em volta. A escolha fica salva (`previewScene` nas configurações) e vale para todas as peças.
- **As peças ficaram mais completas por dentro**: a pasta tem folhas com texto e assinatura, o adesivo tem borda branca e a dobra exata do canto, os menus têm números, ícones e fotos, o Magic Bento tem gráfico, estoque e equipe de verdade, a lista infinita tem fotos e ações, a pilha na rolagem tem foto em cada cartão.
- **Palavras que caem** agora podem ser arrastadas e jogadas de um lado para o outro (guardam a velocidade da mão, giram e batem nas paredes). **Cubos** seguem o mouse mesmo com ele fora da grade. **Painel de letras** mostra a hora de Brasília ao vivo, com segundos, em placas de duas metades que viram. **Foco que percorre as palavras** segue o mouse. **Piscina de bolas** virou **Esferas de vidro**. **Lente de revelação** mostra a mesma paisagem ao entardecer e à noite (`premium/lago-alpino-noite`, feita a partir da foto original).
- **Texto centralizado** nas animações de texto e **sem seleção de texto** dentro das demonstrações (arrastar o mouse não marca mais as palavras).
- **Os Ajustes** começam na altura da caixa da prévia, e não da barra de ferramentas.
- **Modelos de tela (as 31 seções de site)** aparecem direto na página, sem a janela de 1280 × 720 com rolagem própria (`inline` na definição, `LayoutOnPage`): uma rolagem só, e os tamanhos tablet e celular são larguras reais. As abas de variação rolam de lado quando não cabem. A faixa de cookies fica no pé da loja de exemplo e o aviso "Escolhas salvas" some sozinho depois de 5 s, deixando só o botão de preferências. A linha central da linha do tempo volta ao rolar para cima. A foto da mochila foi trocada por uma que mostra a peça inteira (verde, de Haupes).
- **Tela de erro** (`route-states.tsx`): título e explicação claros, três ações (tentar de novo, recarregar, voltar ao Início) e detalhes técnicos recolhíveis, com o endereço, a mensagem, o início da pilha e um botão para copiar.
- Conferência: `node scripts/check-sizes.mjs` mede o conteúdo no palco (pequeno demais, cortado, fora do centro), `node scripts/check-images.mjs layouts` mede o corte e a ampliação das fotos nos modelos de tela e `node scripts/check-layouts.mjs` abre as seções de site em 375, 768 e 1280 px (console, rolagem lateral, abas cortadas, rolagem interna).

## O que falta

Nada, além do que ficou fora de escopo por decisão ([0011](DECISIONS/0011-3d-e-fisica-sem-dependencias.md)): Model Viewer e Lanyard em 3D, que dependem de three.js, rapier e de um modelo GLB.
