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
| Texto que segue o cursor · `text-trail` | [Text Cursor](https://reactbits.dev/text-animations/text-cursor) | Laço de quadros (corrente) e Web Animations (carimbo) |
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
