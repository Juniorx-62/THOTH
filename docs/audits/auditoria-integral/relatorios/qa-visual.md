# QA visual e de responsividade

## O que foi feito
- `scripts/qa-visual.mjs`: varredura de todas as rotas e detalhes (375/768/1280 px, dois temas, `--reduced`) com capturas e alertas. `scripts/qa-interacao.mjs`: toque e teclado reais em Raspadinha, Segurar, Lista com excesso e Pilha de novidades. Documentados em `docs/TESTING.md`.
- Correções: alvos de toque em telas de toque (`pointer-coarse:`) no cabeçalho, barra lateral, barra da prévia, ícones do painel de código, chips de variações, botão Segurar (40→44 px) e "+N" da Lista com excesso (área clicável 46x50). `/code`: contorno de foco no título e horário do histórico com contraste (1,84:1 no claro).

## Evidências
- Interação: 28 de 28 (toque e teclado, com e sem movimento reduzido). Antes: 10 de 28 falhavam; parte era erro do teste (Enter, pausas entre toques), parte eram os alvos de toque.
- `tsc`, 67 testes, `check-catalog`, `vite build`, `check-pages` (5 rotas de peças + `/code`) e `check-exports` (hold-button, overflow-list): sem erro.
- Varredura "antes", 375 px escuro, 373 de 544 verificações (o processo morreu antes do relatório): nenhum estouro horizontal, nenhuma prévia vazia no escuro; quase toda página com `alvo-toque`. Depois (amostra de 96): `alvo-toque` caiu de forma parcial (cabeçalho e barra lateral saíram da lista), restam botões de 32 px (Copiar para IA, Favoritar) e o link "Início" do breadcrumb (14 px, área clicável ~30 px).
- Contagens por página antes/depois **não são comparáveis em geral**: as amostras diferiram e as heurísticas de botão-quebra e sobreposição foram corrigidas no meio (falsos positivos: abas rolantes cortadas, ícone+texto).

## Limitações — leia
- **Todas as varreduras "claro" feitas antes da correção rodaram no tema escuro** (o tema vem do IndexedDB, não do localStorage). Só a varredura `claro` (76 verificações, amostra) usa o tema claro de verdade; não há "antes" no claro.
- Não olhei capturas de todas as páginas: só `/components/button` (1280), `/components` (768), `/kit` e `/design-system` ao vivo. Não testei o aparelho real.
- A prévia vazia de `/components` no claro em 375 px apareceu uma vez e não reproduziu (era escuro de fato; pode ter sido montagem lenta sob carga). A ferramenta agora confere de novo após 1,5 s.
- Alvo de toque 44 px: ainda restam muitos controles de 28–32 px (botões `Button` md, links dos pacotes, abas). Sem mudar o `Button` do catálogo (exportado), ficou assim; cumpre 24 px do WCAG 2.2 AA, não 44.
- Alerta `/kit` 1280: botão "Copiar instalação" sobreposto a "Favoritos", não confirmado visualmente.

## Defeitos em áreas de outras sessões (para elas)
- `/sites`: prévias vazias (0% de pixels) em "Neon Bank", "Pão francês" (1280); contraste abaixo de 4,5:1 em cais-viagens (4,0:1, 42 textos), loja-virtual, curso-online (branco sobre laranja 2,86:1), ong-causa ("Maré Viva" 1,06:1 e "Doar" 2,82:1), agencia-portfolio, restaurante; chips de filtro (Todos, Viagens, Comércio) sem foco visível.
- `/studio`: chips Aurora, Pôr do sol, Papel sem foco visível; abas fundo.css/index.html quebram em duas linhas em 375 px.
- `/layouts` (768): uma prévia com 20% de pixels em uma cor só (card 7), a confirmar.
- Todos os modelos em `/layouts` e `/kit/result`: o alerta "não encontrada" era falso positivo (corrigido na ferramenta).
