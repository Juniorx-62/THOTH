# Melhorias 04: tela inicial, Kit HTML, português e novas peças

Registro da quarta rodada de melhorias.

## O que mudou para quem usa

| Área | Antes | Agora |
|---|---|---|
| **Tela inicial** | Painel de números e atividade | Explica o que é o THOTH e como funciona ("Encontre, Teste, Copie", com quadros que funcionam). Tem uma vitrine ao vivo com peças da biblioteca, o seu espaço (vistos por último, favoritos, sugestões) e dicas |
| **Idioma** | Interface em inglês | Tudo em português do Brasil, em linguagem simples ([TEXTOS.md](TEXTOS.md)). Os componentes mostram o nome em português e o nome no código |
| **Blocos de código** | Linhas longas rolavam para o lado | Quebram a linha mantendo o recuo, inclusive no Editor de código. O botão de quebra continua lá, para quem preferir rolar |
| **Animações** | Tocavam só ao passar o mouse | Tocam sozinhas quando aparecem na tela e repetem com o mouse em cima. Demos de mouse, clique e rolagem funcionam direto no cartão. Itens animados do Kit HTML também tocam ao vivo na lista |
| **Kit HTML** (novo) | Não existia | Os 81 componentes e 4 telas do Orthos UI, idênticos ao original. Cada um tem demonstração isolada, miniatura real (claro e escuro), código pronto (HTML, página completa, CSS e JS só do componente, arquivo único), opções, guia de uso e acessibilidade, além de abrir no Editor de código |
| **Componentes** | 48 | 73: campo com máscara (CPF, CNPJ, CEP, telefone, cartão, placa), avaliação, grupo de caixas, campo com complementos, grupo de botões, botão com mais ações, texto editável, seletor de cor, campo de hora, menu lateral, menu de navegação, índice da página, painéis redimensionáveis, área de rolagem, árvore de itens, lista de dados, barra de ações em lote, gráfico de rosca, gráfico de radar, progresso circular, bloco de código, teclas de atalho, moldura de dispositivo, quadro Kanban e carrossel |
| **Animações** | 37 | 51: luz na borda, partículas, feixe animado, dock com ampliação, troca de tema circular, confete, faísca, pilha de cartões, botão com estados, segurar para confirmar, desfoque progressivo, texto revelado pela rolagem, marca-texto e número deslizante |
| **Modelos de tela** | 15 | 25: apresentação, grade bento, depoimentos, calendário, quadro de tarefas, caixa de entrada, página de produto, histórico de pedidos, cancelar assinatura e agendamento |
| **Guias** | 2 | 3: novo "Como levar uma peça para o seu projeto", passo a passo para HTML e React |

## Recursos de laboratório (vindos da pesquisa)

A pesquisa olhou shadcn/ui, coss ui, Base UI, Ark UI, Mantine, HeroUI, Radix Themes, Magic UI, Aceternity, React Bits, Animate UI, Storybook, Ladle, Histoire, StackBlitz, Tailwind Plus, Mobbin e Page Flows. Entraram:

- **Verificação de acessibilidade** embaixo de cada prévia: confere nomes de botões, rótulos de campos, `alt`, foco escondido, `tabindex` positivo e ids repetidos, e mostra o elemento com problema.
- **Contornos** na barra da prévia: desenha o contorno de cada elemento, para conferir espaçamentos.
- **Link com a configuração** na Área de testes: as propriedades mudadas vão para o endereço, que reabre exatamente o mesmo estado.
- **Copiar para IA**: descrição, modo de usar e código num Markdown pronto para colar num assistente de IA (componentes e Kit HTML).
- **Página de início que é a própria demonstração**, com verbos em vez de passos abstratos e números reais da biblioteca.

## Defeitos corrigidos no caminho

- A escala dos gráficos de barra e de linha pulava para o próximo 1-2-5 e deixava metade da área vazia (246 → 500). Agora usa passos que mantêm os quartos redondos (246 → 320).
- A busca global (Ctrl K) não mostrava os itens do Kit HTML.
- Animações em CSS geravam um aviso a cada troca de reprodução (atalho `animation` misturado com `animationPlayState`).
- O script de tema era renderizado também no navegador e gerava aviso do React; agora roda só no servidor (`ScriptOnce`).
- Os modelos de tela abriam no celular na largura de computador, reduzidos a ponto de ficar ilegíveis; agora abrem na largura do aparelho.
- Na página da Tabela de dados do kit, chaves repetidas na lista de opções.
- O Menu de navegação de exemplo usava o mesmo nome da navegação principal do THOTH.

## Desempenho

O texto do código-fonte de componentes e telas (o que aparece nas abas de código) passou a carregar só quando a página abre, fora do pacote principal. Mesmo com 25 componentes e 10 telas a mais, o pacote principal caiu de 1,84 MB para 1,42 MB (422 KB comprimido). O detalhe de cada item do Kit HTML também é carregado sob demanda.

## Validação

- `bun run typecheck` e `bun run build` sem erros.
- Varredura de todas as páginas no build de produção (`bun run check:pages`), no desktop (1366 px) e no celular (375 px, toque): erros de console, falhas de carregamento e conteúdo vazando da tela.
- Verificação automática de acessibilidade nas 73 páginas de componentes, sem pontos a revisar.
- Cada componente, animação e tela nova foi testado com teclado, mouse e toque, nos temas claro e escuro.
