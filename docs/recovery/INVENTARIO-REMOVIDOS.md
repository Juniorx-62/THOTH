# Inventário de peças removidas do catálogo

Fonte: `git log --all --diff-filter=D -- src/catalog` em 25/11/2026 (167 commits, 4 ramos, reflog e stashes locais vazios). Cada arquivo foi extraído de `archive/recuperados/` e **nada foi inventado**: só entra aqui o que o Git comprova.

Situação do Git: o `main` tem 5 commits com exclusões em `src/catalog`; os ramos remotos `recuperado/stash-catalogo-23-11` e `recuperado/telas-replicas` guardam trabalho que **não está no main** (ver "Ramos" no fim).

## Removidos e recuperados (64 arquivos)

| Commit | Data | O que saiu | Qtd | Motivo (da mensagem do commit) | Situação | Decisão preliminar |
|---|---|---|---|---|---|---|
| `c284b01` | 22/11 | 20 peças de `animations/interactive`: Iridescence, ColorBends, MetallicPaint, LiquidEther, Beams, LightPillar, FloatingLines, RippleGrid, SwirlPaint, PixelBlast, Squares, LetterGlitch, TiltedCard, ProfileCard, BounceCards, CardSwap, SwipeStack, PillNav, InfiniteMenu, CircularGallery | 20 | "repetiam outras" (consolidação) | Substituído (a peça equivalente fica no catálogo; não conferido um a um) | E: referência histórica, até conferir cada equivalência |
| `f01ea1c` | 24/11 | 7 fundos: Silk, Dither, PixelSnow, Orb, ShapeBlur, GridDistortion, FlickeringGrid | 7 | "8 saem" dos fundos (seda, meio-tom, neve de pixels, orbe, forma desfocada, grade que se deforma, grade retrô, cintilante) | Substituído por famílias de fundo; a 8ª peça ("grade retrô") não tem arquivo próprio recuperado | E |
| `28821a0` | 24/11 | `definitions/backdrop-picker.tsx` | 1 | Substituído pelas famílias de efeitos | Substituído | F |
| `5fec432` | 25/11 | 16 sites autorais (Alicerce, Basis, Cais, CasaAurora, CasaPao, ConfSul, Fluxo, Lume, MareViva, Margem, Nimbo, Pipe, Pulso, Trilha, Vila, Volta) | 16 | Trocados por 12 réplicas de templates reais | Substituído | E: avaliar direitos autorais das réplicas |
| `43a6847` | 15/11 | `catalog/sources/*` (capabilities, index, projects, screens, types) | 5 | Reorganização | Não conferido | E |
| `99649b0` | 26/11 | A view **Modelos de site** inteira: 12 sites autorais (Assinatura, Brisa, Funil, Mosaico, Plano, Planta, Pluma, Prancha, Prensa, Rolo, Sorriso, Zenite) e o código de apoio (`kit.tsx`, `index.ts`, `sites.ts`). Também saíram a rota `/sites`, o prompt de site e o botão "Aplicar no site" do Estúdio | 15 | Decisão do projeto: duplicava os Modelos de tela (que já trazem as seções de site) e o resultado não agradou depois de várias revisões | Descontinuado | E: referência histórica |

## Ainda não verificado

- Se cada uma das 20 peças de `c284b01` realmente tem equivalente funcional no catálogo atual (a mensagem diz que sim; confirmar abrindo as prévias).
- A 8ª peça de fundo de `f01ea1c`, e eventuais peças removidas fora de `src/catalog` (rotas, features, estilos, `public/`).
- Peças **renomeadas** (o filtro `D` não as pega) e mudanças de estilo que tiraram efeitos de uma peça sem apagá-la.
- Qualidade individual (acessibilidade, celular, desempenho) de qualquer peça: **nenhuma foi avaliada ainda**; por isso nenhuma está marcada como testada ou validada.

## Ramos (trabalho fora do main)

| Ramo | À frente do main | Conteúdo |
|---|---|---|
| `origin/recuperado/stash-catalogo-23-11` | 4 commits (stash de 23/11) | 350 arquivos em `src` diferem do main; é um retrato antigo, não confundir com "perdido" |
| `origin/recuperado/telas-replicas` | 1 commit (25/11) | painel de visão geral de Modelos de tela e campo de referências |
| `origin/claude/reactbits-componentes-5b790d` | 0 | já contido no main; diferença de 250 arquivos é o main ter avançado |

Próximo passo: abrir `recuperado/telas-replicas` e decidir se o commit `9029075` entra no main.

## Atualização (25/11, noite): os 8 fundos de `f01ea1c` foram **restaurados** (ADR 0018)
Silk, Dither, Pixel Snow, Orb, Shape Blur, Grid Distortion, Retro Grid e Flickering Grid voltaram ao catálogo (família de fundos e cartões próprios). As 154 animações individuais também voltaram a aparecer: as famílias deixaram de escondê-las. As cópias em `archive/recuperados/f01ea1c-*` ficam como registro.
