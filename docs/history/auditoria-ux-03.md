# Auditoria de UX 03 — navegação, toque e controles de fechar

Percurso completo do site em desktop (1280–1440), tablet (768) e celular (375, com toque emulado), mais uma varredura automática de alvos de toque, nomes acessíveis e overflow em todas as rotas.

## Corrigido

| # | Onde | Problema | Correção |
|---|---|---|---|
| 1 | Sidebar (desktop) | O texto de status do armazenamento não encolhia; um rótulo mais longo (por exemplo, com o navegador traduzindo a página) empurrava os botões de tema e de recolher para fora da sidebar. Mesmo em inglês o botão encostava na borda. | O rótulo trunca com reticências (texto completo no `title`) e os botões não encolhem. Ficam a 13 px da borda em qualquer idioma. |
| 2 | Menu no celular | O painel abria sem botão de fechar visível; só fechava tocando fora ou com Esc. | Botão × ao lado do logo; o foco volta ao botão do menu. |
| 3 | Menu no celular | O botão que abre o menu não informava o estado. | `aria-expanded`. |
| 4 | Dialog e Drawer com `hideHeader` (busca e menu) | O botão de fechar ficava dentro de um cabeçalho `sr-only`: o Tab parava num botão invisível. | Com `hideHeader`, o botão invisível sai; cada tela desenha o seu, visível. |
| 5 | Busca (⌘K) | O fechamento aparecia como "Esc", que não existe em telas de toque; o rodapé mostrava atalhos de teclado (↑ ↓ ↵); o placeholder era cortado no celular. | "Esc" virou um botão de verdade, que mostra × em ponteiros de toque; o rodapé de atalhos some no toque; placeholder "Search everything…". |
| 6 | Cabeçalho no celular | Alvos de toque pequenos: logo 20×20, ícone de início 14×14, links do caminho com 20 px de altura. | Logo com 32×32; links do caminho com área de toque ampliada (cerca de 30 px) sem mudar o visual. |
| 7 | Toque em geral | Dicas de teclado onde não há teclado: "Ctrl K" na busca da sidebar e o botão de atalhos de teclado. | Ocultos em `pointer: coarse`; continuam iguais no desktop. |
| 8 | Dashboard no celular | Os cinco cartões de números ocupavam uma tela inteira, com o quinto sozinho na última linha. | Cartões mais compactos abaixo de 640 px e "Favorites" ocupando a linha inteira; o conteúdo começa na primeira tela. |

## Verificado sem problemas

- Nenhum overflow horizontal em 375, 768 e 1024 px nas rotas principais.
- Nenhum controle sem nome acessível.
- Desktop inalterado: "Esc" e as dicas de teclado continuam na busca, e o botão de atalhos continua no cabeçalho.

## Ajustes finos (segunda passada)

| # | Onde | Problema | Correção |
|---|---|---|---|
| 9 | Detalhe de componentes largos (Data Table, Bar Chart, Line Chart, Banner Queue) | A prévia dividia a largura com o código, e o Data Table caía no modo de cartões mesmo em telas largas. | Componentes com `layout: 'fill'` empilham prévia, variantes e código, com a prévia ocupando a largura toda. |
| 10 | Playground no celular | O seletor de componente ocupava a linha inteira e empurrava favorito e documentação para uma faixa quase vazia. | O seletor encolhe e os ícones ficam na mesma linha. |
| 11 | Menu no celular | Abria com 320 px porque a largura padrão do Drawer vencia a classe do menu. | A largura do menu tem prioridade: 288 px (ou 86% da tela). |
