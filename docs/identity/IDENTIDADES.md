# Identidade do THOTH

> A régua graduada sob os títulos, citada nas seções abaixo, foi **retirada do site** em 25/11 (não agradou). As marcas de corte ficam.

**Identidade em vigor: O · Limão e lavanda** ([ADR 0017](../DECISIONS/0017-identidade-o-limao-e-lavanda.md), escolhida pelo usuário em 25/11, depois de ter escolhido a L). É a única do site: não há seletor de paleta.

As identidades exploradas antes (A a L, as 10 direções do briefing e as propostas iniciais) ficam abaixo e no UI Lab (`docs/identity/ui-lab/`) só como registro. As seções seguintes descrevem o que foi testado, não o que está no ar.

# Identidades visuais em teste (THOTH)

Fonte: apresentação "Direção Visual — Laboratórios Front-end" (nov/2026). Três direções independentes, aplicadas à **mesma interface** com os componentes reais. O app usa a paleta multicolor da ADR 0013 (a base da A); B e C continuam como alternativas testáveis.

## Como ver
- Página **Ferramentas, Identidades** (`/identidades`): três quadros lado a lado, com tema claro/escuro por quadro, foco por Tab e botão "Aplicar no app".
- App inteiro: abra qualquer página com `?identidade=a`, `b`, `c` (ou `atual` para voltar). Fica salvo no navegador (`thoth.identity`).
- Contraste AA das 6 combinações: `npm run check:identities` (também roda no `npm run verify`).
- Código: `src/styles/identities.css` (cor, raio, voz dos títulos). Sem `data-identity`, nada muda.

## As três direções
| | A · Editorial | B · Clara | C · Técnica |
|---|---|---|---|
| Base | Grafite `#141416`, marfim `#F1ECE0` | Areia `#EEE8DA`, carvão `#1C1D19` | Preto azulado `#070B12`, branco `#F4F7FB` |
| Ação | Violeta `#8E7CF8` / `#5B43D6` | Verde ácido `#C5F135` (texto `#3D6500`) | Ciano `#22D3EE` / `#0E7490` |
| Seleção e localização (2º matiz) | Ouro `#E3B25C` / `#8A5F0F` | Verde-azulado `#2DD4BF` / `#0D6F68` | Âmbar `#FFB547` / `#A15C00` |
| Apoio para dados | Sálvia, rosa | Âmbar, framboesa | Violeta, verde |
| Forma | Cantos 2–8 px, serifa nos títulos | Cantos 6–24 px, generosos | Cantos 2–8 px, bordas nítidas |
| Personalidade | Sofisticação silenciosa | Leveza e energia pontual | Precisão de ferramenta |
| Indicada para | Documentação, leitura | Descoberta, exploração | Produtividade, uso intenso |

## Leitura crítica (não vinculante)
- **Contraste:** as seis combinações passam AA para texto, botão, foco e borda de campo (3:1).
- **A:** a serifa é o diferencial; depende de fonte do sistema (Iowan/Palatino/Georgia), então varia por sistema.
- **B:** a mais distinta, mas o verde ácido como fundo de botão só funciona com texto escuro; como texto sobre areia exige o verde-escuro. Exige disciplina para o destaque não vazar.
- **C:** a mais próxima de ferramentas de desenvolvedor; também a mais comum no mercado.
- **Não validado:** uso real por pessoas, celular, e as demais telas do THOTH nas três identidades. As telas só foram vistas em `/identidades`, `/components` (escuro).

## Fora do escopo desta etapa
GLYPHOS e Orthos UI **não foram alterados**, por instrução do usuário. As camadas que testei neles foram desfeitas e os repositórios estão limpos.

## Novas variações (D, E, F) e efeitos
- **D · Ouro moderno:** tinta quente, ouro na ação, violeta de apoio. **E · Aurora:** tinta violeta com brilho de aurora e menta de apoio. **F · Neutro suave:** pedra quente, violeta contido e ouro queimado. Use `?identidade=d|e|f`.
- **Texturas** (`src/styles/effects.css`): brilho de cor no topo, grade que some para baixo e grão fino, ajustados por identidade (B tem papel, C tem grade técnica, E tem aurora forte).
- **Movimento de texto:** título entra palavra por palavra, brilho na última palavra, termo que alterna e brilho que segue o cursor. Referências de princípio: Linear (brilho sutil e grade), Vercel (grade técnica), Stripe (brilho que atravessa), Raycast (foco no cursor). Só `transform` e `opacity` animam; com movimento reduzido tudo fica visível e parado.

## G · Escriba (padrão atual) e remoção das texturas
Ver [ADR 0014](../DECISIONS/0014-identidade-escriba.md). As texturas de fundo (grão, brilho e pontos) da versão anterior foram removidas; a estrutura (régua, marcas de corte, título serifado) tomou o lugar.

## H a L: paletas de referência (vivas, em trios)
Baseadas em seis paletas enviadas pelo usuário (25/11/2026): lima + verde-floresta + menta (H), violeta + amarelo (I), ciano + rosa (J), magenta + preto (K), laranja-vermelho + preto (L). Cada uma tem tema claro e escuro, raios próprios e título pesado (peso 700, espaçamento -0,03 em).
- **Ajuste de contraste:** lima, amarelo e rosa vivo não passam como *texto* sobre fundo claro; viram preenchimento de botão com texto escuro, e o texto de destaque usa a versão escura da mesma cor (por exemplo verde `#1a5c16` no lugar da lima, mostarda `#7a6200` no lugar do amarelo).
- Veja em `?identidade=h|i|j|k|l` ou na página Identidades. Contraste AA nas 24 combinações (`npm run check:identities`).
- A G · Escriba continua como padrão até o usuário escolher.

## Como ajustar a identidade do site (dentro do site)
**Configurações → Identidade visual** (`/settings`):
- **Escolha:** 13 identidades (Escriba é o padrão, "Violeta e ouro" é o visual anterior, mais A a L). A troca é imediata e vale para todas as telas.
- **Ajustes finos por cima da identidade:** arredondamento dos cantos (0 a 24 px), voz dos títulos (da identidade, serifados ou sem serifa) e cor de ação dos botões principais.
- **Contraste:** o texto do botão é escolhido sozinho (preto ou branco) e a razão aparece na tela; o texto de destaque (links, seleção) é clareado ou escurecido até 4,5:1 sobre o fundo do tema ativo, inclusive ao trocar entre claro e escuro.
- **Persistência:** `localStorage` (`thoth.identity` e `thoth.tweaks`), aplicado antes da primeira pintura. Sem armazenamento, vale só na visita.
- Código: `src/features/identity/` (`identity.ts`, `IdentityPanel.tsx`) e as camadas em `src/styles/identities.css`.
