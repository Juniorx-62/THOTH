# Melhorias 06: navegação entre peças e validação completa

Registro da sexta rodada: um percurso completo pelo THOTH como uma pessoa usaria (desktop 1440 × 900 e 1366 × 768, celular 390 × 844 com toque), seguido de varreduras automáticas no build de produção.

## Percurso feito

Início → Explorar componentes → filtrar por categoria e buscar → abrir um componente → variações e estados → Área de testes (propriedades e Inspecionar) → voltar e avançar no navegador → Animações (lista, detalhe, reproduzir, pausar, reiniciar, movimento reduzido) → Modelos de tela (lista, detalhe, tablet, celular, tema claro) → Kit HTML → Guias → busca global (Ctrl K) com palavras em português, em inglês e sem acento → atalhos de teclado → tema claro e escuro → menu recolhido → Editor de código, Sistema de design, Inspirações, Favoritos e Configurações.

## Problemas encontrados e corrigidos

| # | Onde | Problema | Correção |
|---|---|---|---|
| 1 | Componentes (lista) | As 28 categorias ficam numa coluna fixa de 1008 px, mais alta que a tela. Rolando a página, as 5 últimas (Esqueletos, Estados vazios, Gráficos, Exibição de dados, Estrutura) ficavam fora de alcance; num notebook de 768 px, ainda mais | A coluna tem a altura da tela e rola por dentro. A categoria escolhida sempre aparece, inclusive ao abrir um link direto (no celular, a fileira de categorias rola até ela) |
| 2 | Animações (lista) | Com 12 categorias numa fileira só, 4 delas, inclusive **3D e profundidade**, ficavam escondidas numa rolagem lateral, mesmo numa tela de 1440 px | No computador as categorias quebram em duas linhas e aparecem todas. No celular continua a fileira com rolagem |
| 3 | Componentes e Animações | A visão "Todos" seguia a ordem em que as peças foram adicionadas: categorias apareciam espalhadas (Botões no começo e de novo no meio) e o **Próximo** pulava de categoria em categoria | O catálogo segue a ordem das categorias. A grade "Todos", o Próximo/Anterior e a lista da Área de testes mostram a mesma sequência |
| 4 | Animações (detalhe) | Sem nenhum caminho para a próxima animação: era preciso voltar para a lista | Anterior/Próximo e a lista das outras animações da categoria (ex.: "Mais em Entrada") |
| 5 | Modelos de tela (detalhe) | Página sem saída: nenhum link além da prévia | Anterior/Próximo e **Peças da biblioteca usadas nesta tela**, lidas do próprio código-fonte da tela (não ficam desatualizadas) |
| 6 | Guias | Página sem saída: o guia fala de Alerta, Aviso rápido e Diálogo, mas não levava a nenhum deles | "Ver o componente …" em cada nível do guia de mensagens, **Componentes usados neste guia** e Anterior/Próximo entre guias |
| 7 | Troca de item (Próximo, busca, Área de testes) | A prévia nova era desenhada uma vez com as propriedades do componente anterior antes de se corrigir; na animação, o estado (parâmetros, reprodução) vinha da anterior | O componente recomeça das propriedades padrão já no primeiro desenho; cada animação abre do zero |
| 8 | Atalhos de teclado | Um atalho de uma tecla numa página (ex.: F) e uma sequência global (G e depois F) podiam disputar a mesma tecla: cada parte guardava sozinha a tecla anterior, e quem respondia dependia da ordem em que as partes da página carregaram. Nos testes a sequência ganhou, mas sem garantia, e isso impedia usar K (que também fecha "G K") | As sequências são conhecidas por todas as partes da página: a tecla que completa "G + tecla" nunca dispara o atalho de uma tecla |
| 9 | Abas usadas como filtro | Cada aba apontava (`aria-controls`) para um painel que não existe na página | Só a aba selecionada aponta para o painel, e só quando ele existe |
| 10 | Área de testes e Editor de código | Sem título H1: leitores de tela não sabiam em que página estavam | H1 só para leitores de tela, sem mudar o visual |
| 11 | Troca de página pelo teclado | Ao ativar Próximo (ou um cartão, ou J/K), a página nova abria no topo, mas o foco ficava no link lá embaixo, que agora apontava para outro item; o Tab seguinte saía da página e o leitor de tela não percebia a troca | Ao trocar de página a partir de um link do conteúdo, o foco vai para o conteúdo novo (o próximo Tab cai no primeiro link da página). Foco no menu, na busca ou num controle da página (o seletor da Área de testes) continua onde está, e filtros não mexem no foco |
| 12 | Kit HTML (lista, favoritos, início) | As miniaturas são fotografadas em 16:9, mas o quadro do cartão tinha altura fixa: com o menu aberto em 1440 px (3 colunas, cartões de 283 px), o corte cobria 17% da largura e botões das pontas apareciam pela metade | O quadro segue a proporção 16:9 da miniatura; nada é cortado em nenhuma largura |

## Navegação nova entre peças

- **Anterior / Próximo** no fim de toda página de item (componentes, Kit HTML, animações, modelos de tela e guias), na mesma ordem da lista. Quando o vizinho é de outra categoria, o cartão avisa (ex.: "Anterior · Botões").
- **Posição**: "3 de 12 em Campos", "8 de 25 modelos de tela", "Guia 2 de 3".
- **Teclas J e K** levam ao próximo e ao anterior de qualquer ponto da página (listadas no `?`). No celular as dicas de teclado não aparecem.
- **Mais em …** (ex.: "Mais em Campos"): as outras peças da mesma categoria (ou grupo do Kit HTML), com "Ver a categoria".
- **Peças usadas**: dos modelos de tela e dos guias para os componentes.

## Verificado sem problemas

- Voltar e avançar no navegador restauram filtros, busca e posição da rolagem.
- Busca global: encontra por nome em português e inglês, sem acento ("calendario") e mostra os itens vistos por último.
- Movimento reduzido: as demonstrações não começam sozinhas e o detalhe explica como reproduzir.
- Tema claro e escuro, menu recolhido (atalho `[`) e troca de tema (atalho `t`).
- Celular: sem conteúdo vazando da tela; botões de navegação com área de toque ampla.

## Validação

Feita no **build de produção** (o servidor de desenvolvimento carrega centenas de módulos soltos por página e o Chrome sem janela esgota recursos numa varredura longa).

| Verificação | Resultado |
|---|---|
| `tsc --noEmit` | Sem erros |
| `vite build` | Sem erros |
| `check:pages` (261 páginas no desktop, 1366 px, e no celular, 375 px com toque) | 522 verificações, **0 com problema** (erros de console, falhas de carregamento, conteúdo vazando da tela) |
| Varredura de interações: 73 componentes | As **334 variações e estados** clicados, nos temas escuro e claro da prévia; o relatório de acessibilidade de cada um sem pontos a revisar |
| Varredura de interações: 63 animações | As 25 de linha do tempo reproduzidas, pausadas, reiniciadas e com repetição alternada; todas trocadas para o tema claro |
| Varredura de interações: 25 modelos de tela | Tablet, celular, tema claro e escuro; peças usadas listadas em 24 (a moldura de aplicativo não usa peças da biblioteca) |
| Varredura de interações: Kit HTML e Área de testes | 85 itens com Reiniciar e tema claro; 73 páginas da Área de testes com Inspecionar ligado e desligado |
| Auditoria de acessibilidade (264 páginas) | 0 controles sem nome, 0 imagens sem `alt`, 0 ids repetidos, 0 links internos quebrados |

O único erro de console das varreduras é esperado: a variação "Link quebrado" do Avatar pede de propósito uma imagem que não existe, para mostrar a troca pelas iniciais.

### Observações que ficaram como estão

- **Dois H1 nos modelos de tela**: o da página e o da própria tela na prévia. O H1 faz parte do modelo (é o título da tela que a pessoa copia), por isso não foi tirado.
- **Títulos que pulam de H1 para H3** nas grades de Componentes, Animações e Favoritos (os cartões usam H3) e em prévias que têm um H3 próprio (Cartão, Cartão de indicador…). Os mesmos cartões aparecem sob um H2 na página inicial, então a correção é um nível de título configurável por lugar; fica para a revisão de títulos.
- **`aria-labelledby`/`aria-controls` apontando para elementos ausentes** em diálogos fechados e em listas e painéis recolhidos: o elemento só existe quando está aberto, e um diálogo fechado não entra na árvore de acessibilidade. Mesmo padrão das bibliotecas de referência (Radix, por exemplo).
