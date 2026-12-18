# Changelog

Formato: o que mudou, por categoria. Histórico anterior a 25/11/2026 está no `git log`.

## 2026-12-17

### Corrigido
- **Painel de Ajustes dos componentes:**
  - **Clique fora:** fecha ao clicar fora dele, menos na prévia, para continuar testando a peça com o painel aberto.
  - **Foco:** fechar no X ou com Esc devolve o foco ao botão "Ajustes", em vez de jogá-lo para o começo da página.
  - **Celular:** o painel pode ficar mais alto que a prévia e mostra mais controles, e o X tem área de toque de 44 px.
- **Controles de escolha (Ajustes, Área de testes, Animações, Estúdio):**
  - **Estilo, Tamanho e afins:** os botões lado a lado eram anunciados como abas ("aba 1 de 4"), mas não abrem painel nenhum. Agora são um grupo de opções (`SegmentedControl`).
  - **Cores:**
    - viraram um grupo de opções de verdade: uma parada de Tab, e as setas escolhem;
    - a cor escolhida ganhou um anel nítido, separado do anel amarelo do foco, que antes se confundia com uma segunda escolha;
    - no toque, cada bolinha tem 44 px.
- **"Voltar ao padrão" (Ajustes dos componentes e das animações):** o botão some quando não há mais nada alterado, e o foco do teclado caía no começo da página. Agora fica no próprio painel.
- **Painel de Ajustes das animações:** mostra quantos ajustes foram mudados ("2 alterados"), como o dos componentes.
- **Painel da Área de testes:**
  - **Faixa vazia:** sumiu a faixa vazia de 48 px embaixo das abas quando nada foi alterado. Ela só aparece com "Voltar ao padrão", e o espaço que sobrava à direita (do X do painel flutuante, que aqui não existe) saiu.
  - **Abas ligadas ao conteúdo:** "Ajustes", "Elemento" e "Código gerado" agora apontam para o conteúdo que abrem, como o leitor de tela espera de abas.
  - **Foco visível:** "Abrir a página do componente" e "Mudar a posição do código" passaram a mostrar o anel de foco no teclado.
- **Estúdio de shaders, abas "Formato do código" (React, CSS, Tailwind, SVG) e "Ponto de partida" (Degradês, Malhas, Shaders, Código):**
  - **Uma parada de Tab:** cada aba era uma parada separada; agora o grupo todo é uma só, e as setas, Home e End trocam de aba (pulando os formatos indisponíveis).
  - **Ligadas ao conteúdo:** as abas apontam para o conteúdo que mostram (o código e as opções de partida).
  - **Aviso fora das abas:** o aviso "Shaders saem só como componente React" saiu de dentro da lista de abas.
  - **Tamanho do código:** o código continua do mesmo tamanho, terminando junto com a coluna.
- **Editor de código (Área de testes):**
  - **Abas de arquivo:** o leitor de tela agora sabe qual arquivo está aberto; o foco no teclado mostra o anel em vez de só sublinhar; a área de toque ocupa a altura toda da barra.
  - **Remover arquivo no celular:** o X ficava invisível em telas de toque (só aparecia ao passar o mouse); agora aparece sempre, com área de toque maior.
  - **Console e Dependências:** as abas apontam para o conteúdo que mostram, e a lista de dependências deixou de ser anunciada como mensagens do console.
- **Bancada:**
  - **Renomear uma camada:** depois de Enter ou Esc, o foco volta ao nome da peça (antes se perdia no começo da página).
  - **Mudar a ordem:** reordenar pelas setas na lista de Camadas anuncia a nova posição ("camada 2 de 3, contando de cima"), e os botões de ordem do painel Propriedades anunciam o que fizeram.
- **Referências das peças:** conferidos os 158 links de referência dos componentes (114) e das animações (72); os modelos de tela não têm referência.
  - **Quebrados:** seis páginas do MDN em português que deixaram de existir viraram as páginas atuais em inglês (`perspective`, `clip-path`, `background-position`, `aspect-ratio`, `prefers-reduced-motion` e fontes variáveis). A página Infinite Scroll, que saiu do React Bits, aponta para a cópia arquivada no Web Archive.
  - **Redirecionados:** 19 links que só funcionavam por redirecionamento (MDN, Carbon, Ark UI) agora usam o endereço final.
  - **Referência errada:** o Botão de segurar apontava para a página inicial do React Bits; agora aponta para o critério de cancelamento do ponteiro da WCAG 2.2, que é o que ele cumpre (soltar antes do fim cancela).
  - **Melhor referência para três componentes** (conferido no código de cada um dos 114):
    - **Balão:** citava a API Popover, que o componente não usa; agora cita o papel `dialog` (diálogo não modal), que é o que ele implementa.
    - **Reprodutor de etapas:** citava o tutorial de formulários em várias etapas; agora cita o critério 2.2.2 da WCAG (pausar, parar, esconder), que o botão Pausar atende.
    - **Puxar para atualizar:** citava o critério de gestos com vários dedos ou trajetos (2.5.1); agora cita o de arrastar (2.5.7), que o botão Atualizar atende.

## 2026-12-13

### Adicionado
- **Versão em HTML puro de 7 animações que só tinham React:** Texto ASCII, Texto de partículas, Cubo 3D, Carrossel em anel, Esfera de etiquetas, Galeria em cúpula e Grade de cubos (`src/catalog/animations/vanilla/`). São portes à mão, em HTML, CSS e JavaScript sem biblioteca, com os ajustes da página como opções no topo do `.js` e o mesmo teclado, textos e leitura por leitor de tela da versão React. Com movimento reduzido, nada se move sozinho. No Cubo e no Carrossel, a curva da página é lida pelo próprio navegador (`vanilla/tween.ts`); a velocidade do arraste entra no ponto onde ele para, mas não empurra a mola como no React.
- **Mascote 3D continua só em React, com o motivo na definição:** é um personagem com dezenas de camadas em CSS 3D e uma pose calculada a cada quadro (olhar, órbita, cristais, cochilo). Uma versão à mão seria outra peça (decisão 0027, a exceção).

## 2026-12-12

### Corrigido
- **Indicador de carregamento, estilo Barras, com movimento reduzido:** as barras paravam em alturas diferentes e pareciam um gráfico. Agora param na mesma altura, cada uma mais clara que a anterior.
- **Busca (Ctrl+K):** as sugestões de quando nada é encontrado tinham maiúsculas misturadas ("tabelas, botão, Tooltip"); agora estão todas em minúsculas.
- **Inspirações:** conferida a posição ao voltar, depois da correção de 11/12 nos cartões das galerias. Ela volta exata ao fechar uma referência e ao voltar de outra página, no celular e no computador.

### Ferramentas
- **`check:exports`:** o cache de pacotes dos projetos de teste fica na pasta temporária, que o sistema pode limpar. Com arquivos faltando (o Vite sem `dist/client`), toda validação quebrava; agora ele confere os arquivos-chave e reinstala do zero.
- **`check:pages`:** apontada para o servidor de desenvolvimento sem `--only`, a varredura completa esgotava a memória dele no meio do caminho. Agora para logo, com um aviso para rodar no build de produção (`--force` insiste).

## 2026-12-11

### Corrigido
- **Posição da tela ao voltar para uma galeria:** ao sair de uma peça e voltar para Componentes, Animações, Modelos de tela, Orthos UI ou Inspirações, a rolagem voltava ao mesmo número, mas os cartões chegavam deslocados (de 20 a 200 px no computador e até 780 px no celular). Os cartões fora da tela pulam o desenho (`content-visibility`) e, numa página recém-montada, ocupavam uma altura estimada de 340 px em vez da real. Agora a página desenha todos os cartões uma vez no tamanho real e só então liga essa economia (`data-cards-settled`, posto pelo roteador depois de cada navegação), que passa a lembrar a altura certa de cada cartão. A posição volta exata nas quatro galerias medidas, no celular e no computador, e a troca de tema continua pagando só pelos cartões visíveis.
- **Indicador de carregamento maior:** os tamanhos passaram de 16, 24 e 36 px para 24, 40 e 56 px (pequeno, médio e grande), e o cartão da galeria volta a usar o médio. Vale também para os usos dentro do THOTH: o "digitando…" dos modelos de tela e o carregamento de página e do editor.
- **Referência das skills desatualizada:** `doc-drift.md` dizia que `layoutCategories` não era usado por nenhum código, mas ele ordena a galeria de modelos de tela (`src/catalog/layouts-catalog.ts`). A linha saiu.

## 2026-12-10

### Corrigido
- **Letreiro em curva vazio no celular:** no celular, a página da animação abre em "Só o efeito", e esse modo tirava da demo as propriedades que montam a cena. No Letreiro, elas são a própria demo (a curva e as fotos), e a prévia ficava vazia. "Só o efeito" agora só vale para as animações que têm cena; as outras mostram a demo inteira em qualquer tela.
- **Indicador de carregamento, Anel de progresso e Controle de volume:** a prévia volta a mostrar só o componente, sem os cenários montados em volta (o cartão "Carregando seus pedidos", o álbum de fotos e o player de podcast), que deixavam a peça pequena dentro de outra coisa. As imagens de compartilhamento das três foram refeitas.
- **Indicador de carregamento:** no cartão da galeria aparece no tamanho grande (no padrão, 24 px, era um ponto perdido no meio do cartão); a página da peça continua no tamanho escolhido. Nova opção "Mostrar o texto" (`showLabel`), que escreve o texto ao lado do desenho; o leitor de tela lê esse texto. A animação também para com movimento reduzido no código copiado (`motion-reduce:animate-none`), e não só dentro do THOTH.
- **Controle de volume:** a parte preenchida da barra termina no centro da bolinha (antes passava ou faltava alguns pixels perto das pontas). "Ativar o som" com a barra arrastada até 0 volta ao último volume ouvido, em vez de continuar mudo. A bolinha cresce um pouco sob o mouse (sem animação com movimento reduzido).

### Removido
- **`docs/proposals/`:** capturas de tela, cópias "antes" e o patch de propostas antigas (41 imagens) saíram do repositório; ficam no histórico do Git. Propostas e antes/depois vão para um artefato, e o `.gitignore` agora recusa imagens em `docs/`.
- **Foto sem uso:** `public/fotos/premium/relogio-pulso.webp` (nenhuma peça a usava) e a linha dela em `public/fotos/CREDITOS.md`.

## 2026-12-09

### Corrigido
- **Barra de rolagem piscando nas peças do Orthos UI:** a demo roda num iframe que cresce até a altura dela. Enquanto ele ainda crescia (no carregamento, ou ao abrir algo), a página dentro dele mostrava a própria barra de rolagem por um instante, e a peça se mexia para o lado (visto no Player de vídeo). O iframe não rola mais por dentro, na página da peça e nos cartões; a rolagem fica só na página do THOTH. Abrir em nova aba continua rolando normalmente.
- **Cor selecionada no cartão da página inicial:** o anel de seleção era desenhado para dentro da bolinha (sobrava a classe `ring-inset` do estado normal), com a folga na cor da página. Agora o anel fica num círculo em volta da bolinha, com folga transparente igual dos dois lados, nos temas claro e escuro.
- **Prévias borradas em Ideias para…:** o cartão mostrava um recorte de 520 px da imagem de compartilhamento (JPEG de 1200 × 630), esticado quase ao dobro e com a borda da moldura da arte dentro do cartão. O `npm run og:pieces` agora grava, para as peças citadas em Ideias, a foto da prévia sozinha, sem moldura (`public/og/<tipo>/<id>-palco.webp`, a miniatura da peça, fotografada em densidade 3x), listada em `src/features/ideas/stages.json`. A foto é tirada sem a borda e os cantos arredondados do cartão da galeria (os arcos dos cantos pareciam uma borda quebrada), e as animações citadas também passam a ser fotografadas em 3x, para ficar nítidas até no celular. O cartão mostra essa foto em 16:10, preenchendo tudo; `--palcos` refaz só essas fotos.
- **Lente de revelação:** o anel da lente podia sair do círculo escuro e ficar menor que ele, quando o tamanho mudava com a lente ainda em movimento (o laço de quadros seguia com o raio antigo). O anel agora é desenhado com o mesmo raio e centro do círculo, a cada quadro, nas versões React e HTML. O tamanho padrão da lente caiu de 90 para 65 px de raio, porque ocupava quase metade da foto.
- **Aviso de movimento reduzido nas animações interativas:** a Lupa e outras animações que respondem ao mouse ou ao clique mostravam "esta demonstração não começa sozinha", mas elas nunca começam sozinhas, e o botão Movimento reduzido não mudava nada nelas. O aviso e o botão agora só aparecem nas animações que tocam sozinhas, com o texto mais claro.
- **Prévia das animações ainda encolhendo no celular ao voltar de uma peça:** enquanto a demo montava, o cartão mostrava uma foto dela tirada no cartão do computador. No cartão mais largo do celular a foto ficava esticada, maior que a demo, e a troca parecia encolher (visível com o processador lento de um celular). O cartão da galeria não mostra mais essa foto: o fundo pontilhado fica vazio por esse instante e a demo aparece já no tamanho final.
- **Prévia "encolhendo" ao sair de uma peça:** a troca de página usava um fade cruzado do navegador (view transition), em que a página da peça e a galeria apareciam juntas por um instante, uma sumindo por cima da outra. A prévia grande da peça se desfazia sobre a prévia pequena do cartão e parecia encolher. Sem o fade cruzado, a página nova entra sozinha, com a entrada suave que já tinha.
- **Prévia das animações encolhendo no celular ao voltar para a galeria:** o cartão mostrava primeiro a foto da prévia, tirada com 192 px de altura, num cartão de 160 px no celular; a foto era cortada e ampliada e, quando a prévia ao vivo entrava, ela "diminuía". O cartão tem 192 px em todas as larguras, e a foto e a prévia ficam do mesmo tamanho.
- **Confete maior no cartão da galeria:** a demo guarda 224 px para o voo do confete, e o botão saía pela metade do tamanho. Agora o cartão enquadra o botão, no tamanho real (opção `cardFit` das animações, só na galeria).
- **Texto animado por palavra (Orthos UI) centralizado no cartão:** o texto escondido para leitores de tela entrava na conta da área fotografada e puxava a miniatura para a direita. O mesmo acontecia com a Troca de palavras. O script das miniaturas passou a ignorar texto invisível, e as miniaturas do Orthos UI foram geradas de novo (as duas ficaram centradas e maiores).
- **Prévias que mudavam de tamanho ao carregar ou ao voltar para a galeria:** o service worker entregava primeiro a cópia guardada de cada imagem e só buscava a nova em segundo plano. Uma miniatura refeita aparecia velha na visita seguinte (Etapas cortado no celular), e a prévia ao vivo, já no tamanho novo, entrava por cima dela. Agora miniaturas, fotos e imagens de compartilhamento vêm da rede primeiro (a cópia guardada fica para quando não há conexão), e as cópias antigas são apagadas.
- **Miniaturas do Orthos UI em telas pequenas:** o Painel lateral saía miúdo (uma faixa estreita numa página larga); o Carrossel e a Imagem em pontos perdiam a parte de baixo. As três foram fotografadas de novo numa página sob medida.
- **Página rolando atrás das janelas:** com uma janela modal aberta (o código expandido, a Janela, a Gaveta modal, a Paleta de comandos), a roda do mouse que chegava ao fim do conteúdo rolava a página de trás. Agora a página fica parada enquanto houver uma janela modal aberta, sem mudar de largura, e volta ao normal quando ela fecha ou some.

### Tela cheia que acompanha o tamanho da tela
- **Telas de aplicativo:** em telas grandes, os modelos alargam (até cerca de 1600 px) e o conteúdo vai até o fim da tela. O Painel e o Relatório de análise têm gráficos que crescem com a altura disponível. A Ficha de cliente mostra a atividade recente ao lado do negócio. O Perfil ganha uma coluna Sobre (habilidades e projetos). As Configurações ganham um resumo da conta. As tabelas, o quadro de tarefas e as permissões esticam até embaixo, e o Histórico de pedidos mostra dois pedidos lado a lado.
- **Formulários curtos** (checkout, formulário em etapas, cancelar assinatura, primeiros passos, agendamento): ficam no centro da tela, também na vertical, e um pouco mais largos em telas grandes.
- **Seções** (heróis, rodapés, logos e as demais): em tela cheia, a seção fica no meio do espaço livre, em vez de presa no topo.

### Correções em peças
- **Gráfico de rosca:** com o mouse na borda de uma fatia, o destaque alternava sem parar entre duas fatias. A área que recebe o mouse agora fica parada enquanto a fatia destacada se desloca.
- **Bordas:** o Sumário tinha o canto de cima quebrado pelo cabeçalho fixo. Na Área de rolagem, a lista aparecia por fora dos cantos arredondados. Na Navegação em cartões (Aurora), a barra fechada perdia a borda de baixo.
- **Barra de salvar:** sai a rolagem interna; o formulário aparece inteiro.
- **Movimento reduzido nas animações:** ligar a simulação podia congelar a peça num quadro invisível (Ampliar ficava vazia). Agora ela volta ao repouso, visível.
- **Pasta:** o clique abre e fecha mesmo com o mouse em cima, e a pasta não passa mais das bordas do cartão.
- **Mosaico:** ao passar o mouse, só a foto amplia dentro da moldura, e continua nítida.
- **Holofote:** a luz começa a acender os cartões a até 64 px de distância da grade.
- **Interruptor com mola:** tamanho de interface (28 × 48 px); na cena, o item principal não é mais um cartão dentro da lista.
- **Indicador de carregamento:** a prévia mostra o indicador num cartão de carregamento, em vez de um ponto solto.
- **Cartões do Orthos UI que se mexem:** a versão ao vivo era montada numa página menor que a da miniatura e saía deslocada; em Etapas, o primeiro passo ficava cortado. Agora usa o mesmo tamanho de página da miniatura, nas 16 peças que precisam de página maior.
- **Reproduzir com movimento reduzido:** o primeiro clique deixava a peça invisível parada pelo tempo da animação e depois a fazia surgir de uma vez. Agora começa uma rodada nova, com o movimento inteiro.
- **Peças pequenas nas prévias:** o Avatar aparece numa linha de perfil, o Anel de progresso num cartão de envio de fotos, o Controle de volume num player e o Cartão flutuante numa nota de revisão. Texto com eco e Texto em profundidade usam palavras maiores (até 72 px).

### Melhorado
- **HTML estático indentado:** a marcação capturada da versão React vinha numa linha só e com `[&amp;&gt;*]` nos atributos. Agora vem indentada (só onde o espaço não aparece na tela) e com `[&>*]`. As 68 exportações estáticas foram validadas de novo.
- **Rodapé do bloco de código numa linha:** o caminho só aparece quando diz mais que o menu de arquivos e encolhe antes de quebrar a linha; o aviso de código estático saiu de cima do código (está no selo e em "Detalhes"); "precisa de N pacotes" só aparece em blocos largos.
- **Imagens de compartilhamento:** o texto e a prévia saíram das bordas. O WhatsApp mostra a imagem recortada dos lados e cortava a primeira letra da marca e do nome da peça ("lobo" em vez de "Globo"). As 370 imagens das peças e a imagem geral do site foram geradas de novo, com endereço novo (`?v=2026-12-09`) para os apps não reaproveitarem a cópia antiga.
- **Código estático (versão HTML de uma peça React):** o aviso "Só estrutura e visual" ocupa uma linha, e o texto completo fica em "Detalhes"; o menu de arquivos mostra o nome do arquivo em vez de repetir "HTML / HTML"; "sem instalar nada" virou "nenhum pacote para instalar".
- **Bloco de código das peças:** mais limpo e com mais espaço para o código. A versão (React, HTML ou Prompt para IA) e o arquivo viraram dois menus numa barra só, lidos como um endereço ("React / Como usar"). Os três avisos de portabilidade viraram um rodapé de uma linha: o selo de validação, quantos pacotes a peça precisa e "Ver instalação", que abre o comando para copiar e as dependências. "Copiar tudo" fica na barra, o .zip no rodapé, e um botão novo abre o código numa janela larga.
- **Filtros das galerias:** voltam ao formato de abas e botão "Filtros" em todas as larguras. A coluna lateral saiu, e a grade de peças usa a largura inteira. As abas trocam a escolha principal (biblioteca, categoria) e o botão abre todos os filtros.
- **Progresso da rolagem:** virou um leitor de artigo, com título, tempo de leitura, porcentagem, minutos restantes e texto de verdade. A versão HTML acompanha.

## 2026-12-08
### Peças centradas, galerias mais limpas e código HTML organizado
- **Peças no centro da prévia:** Campo de telefone e Barra de filtros apareciam encostados à esquerda. A posição "topo" da prévia passou a centralizar na horizontal, e as duas peças usam a posição padrão (centro). A regra entrou nas skills de criação e de auditoria: toda peça que não ocupa a largura toda fica no centro da prévia.
- **Galerias:** sai o parágrafo que aparecia abaixo dos filtros escolhidos (a descrição da biblioteca e da categoria), nas três galerias.
- **Código HTML:** o bloco de variáveis no topo do CSS vinha fora de ordem. Agora segue a ordem da marca, com um título por grupo (fundos e superfícies, bordas, texto, cores da marca, estados, foco do teclado, sombras, cantos, tipografia, movimento).

### Marca descrita como ela é hoje
- O Sistema de design apresentava o conjunto THOTH como "Carbon, Papyrus, Egyptian Blue e Ochre", nomes da primeira identidade. Agora diz carvão, papel, limão e lavanda.
- Nos tokens, o Principal era descrito como "Azul egípcio" (é limão) e a segunda cor dos gráficos como "ocre" (é lavanda). As descrições foram corrigidas, e `tokens.json` foi regenerado.
- Os guias da marca (`brand/guidelines`) foram atualizados para a identidade O: paleta, tabela de tokens com os valores reais, contraste, símbolo (crescente e losango), versões do logo e regras de uso.

### Texto da galeria de Componentes
- O topo da galeria ainda dizia "Filtre pela tecnologia"; o filtro agora se chama Biblioteca. O texto passou a explicar as duas bibliotecas: THOTH (React e HTML) e Orthos UI (HTML puro).
- Revisão responsiva no site publicado: 34 páginas principais em 375, 768, 1024 e 1440 px e as 369 peças em 375 px, sem rolagem lateral nem erro no console.

### Holofote como foi proposto e tela cheia no celular
- **Holofote:** uma luz só segue o mouse sobre a grade inteira, e cada cartão mostra a parte dela que o alcança: com o mouse entre os cartões, os quatro brilham, o mais perto mais forte, e as bordas pegam a luz primeiro. A luz acompanha o mouse com suavização quadro a quadro (antes saltava) e aparece e some com transição; com movimento reduzido, vai direto e aparece na hora. Mesmo comportamento na versão em HTML, CSS e JavaScript puro. Antes, só o cartão sob o mouse acendia.
- **Tela cheia no celular:** quando a tela é só um pouco mais larga que o aparelho escolhido (um celular de 412 px mostrando o de 375 px), o modelo ocupa a largura toda, sem as margens finas com borda; vale para os modelos de tela e para as seções. A Estrutura de aplicativo tinha 640 px de altura fixa e parava no meio da tela; agora vai até o fim. A Página de produto rolava 8 px para o lado no celular (brilho atrás da foto); não rola mais.
- Conferido nos 58 modelos em tela cheia em 412 × 915 e nos que falharam de novo, isolados.

### Novidades fácil de percorrer
- **Todos os dias com prévia:** os dias antigos deixam as duas colunas de texto e mostram cartões com a prévia de cada peça (`PiecePreview`), como a chegada mais recente, que ganha o selo "Mais recente".
- **Cabeçalho do dia:** data, dia da semana e a contagem por tipo ficam numa linha que acompanha a rolagem sob a barra do app; sai a coluna fixa à esquerda, que deixava espaço vazio à direita.
- **Menos repetição:** com um tipo filtrado, o rótulo do tipo some dos cartões. A descrição mostra só a primeira frase, sem cortes em "…".
- **Lotes grandes:** seis cartões e um botão "Mostrar mais N peças"; ao abrir, o foco vai para o primeiro cartão novo.

### Peças ao vivo não acendem mais junto com o cartão da galeria
- **Causa:** os cartões das galerias (componentes, Orthos UI, animações, modelos de tela) e os da página inicial tinham a classe `group` sem nome. O `group-hover:` do Tailwind responde a qualquer `group` acima do elemento, então, com o mouse em qualquer ponto do cartão, as peças acendiam inteiras: os quatro brilhos do Holofote de uma vez, e também Bento mágico, Carrossel, Quadro Kanban, Equipe, Galeria de fotos e Cartões de perfil.
- **Correção:** os cartões agora usam um grupo com nome (`group/card`), que o `group-hover:` das peças ignora; o Holofote também usa o seu próprio (`group/spotlight`). Conferido nas 12 peças do catálogo que usam `group-*`: com o mouse sobre o texto do cartão, a prévia não muda (antes, 7 mudavam), e o Holofote acende só o cartão sob o mouse.
- **Para não voltar:** `src/features/library/preview-hosts.test.ts` falha se um cartão ou palco de prévia voltar a usar `group` sem nome.

### Código do estúdio de shaders termina na borda
- Em telas largas, o código ficava cortado no meio de uma linha pela coluna fixa, sem a borda de baixo. Agora ele encolhe até a altura que sobra (mínimo de 12rem) e rola por dentro.

### Troca de biblioteca sem erro e prévias sem cache antigo
- **Componentes:** clicar em THOTH ou Orthos UI com a galeria aberta derrubava a página ("Algo deu errado"): a lista ainda filtrava com as categorias da biblioteca anterior. Corrigido.
- **Prévias:** as URLs das imagens de compartilhamento levam `?v=` (`src/features/seo/og-version.ts`), para o navegador não continuar mostrando as prévias antigas, com o brilho azul.
- **Página inicial:** sai a linha "Primeira vez? / Precisa de referência?" abaixo do botão.

### Filtros das galerias mais claros e tela cheia completa
- **Filtros:** "Versão em HTML" saiu das galerias de componentes, animações e modelos de tela (toda peça já sai em React e em HTML). Nos componentes, "Tecnologia" virou **Biblioteca** (THOTH · Orthos UI) e "Grupo" virou **Categoria**, como nas outras galerias. A contagem da biblioteca não mostra mais 0 quando há uma categoria da outra escolhida. Nas animações, "Tecnologia" virou **Feita com** e "Gesto" virou **Interação** ("Automática" agora é "Toca sozinha"). Links antigos continuam abrindo.
- **Tela cheia:** Chamados, Entrada, Páginas de erro e Documentação tinham altura fixa e paravam no meio da janela; agora vão até o fim. Os 27 modelos com moldura foram conferidos em 1920, 1366 e 1024 px.
- **Menu Visão no celular:** não passa mais da borda da tela; as dicas de cada simulação ficaram curtas.

### Novidades, Ideias para… e prévias das peças redesenhadas
- **Novidades:** linha do tempo por mês e por dia, com a data numa coluna que acompanha a rolagem; a chegada mais recente aparece com a prévia de cada peça e as anteriores, uma linha por peça (em duas colunas nas telas largas; lotes grandes abrem com "Ver todas"). Filtro por tipo com contagem (`/novidades?tipo=component`, também sem JavaScript), total do catálogo e data da última chegada no topo, e índice de meses ao lado em telas largas.
- **Ideias para…:** o índice mostra, em cada tópico, um mosaico com três peças que o resolvem. Na página do tópico, "Como escolher" deixa a caixa amarelada e vira uma regra por linha, marcada por um traço fino; os cartões perdem a moldura e o fundo, a prévia recorta só a peça (sem repetir o nome do cartão) e "Evite" fica separado e mais discreto.
- **Prévias das peças (`npm run og:pieces`):** o brilho azul no canto superior direito era `rgb(91 127 245)`, o azul egípcio da primeira identidade, copiado de `og-image.mjs` e nunca migrado por não vir dos tokens. O template novo tem duas colunas fixas (texto e palco da prévia em carvão com grade de pontos), o tipo da peça em limão e o losango lavanda do logo; nada de azul nem degradê. As 369 imagens e a imagem geral do site (`og-image.mjs`) foram regeneradas. `PiecePreview` recorta o palco em 4:3 nas Ideias e nas Novidades.

### Calendário do mês ocupa a tela inteira
- **Semanas esticam:** a partir de 672 px de largura, a grade do mês divide entre as semanas a altura que sobra, então em tela cheia vai até o fim da janela (antes parava na metade). No celular as linhas mantêm a altura mínima. HTML estático recapturado.

### Bordas dos modelos de tela e convites da página inicial
- **Moldura dos modelos de tela:** a borda era desenhada por dentro da tela e o fundo da própria tela a cobria; sobravam só cantos escuros e laterais soltas. Agora a borda fica numa camada acima, com os cantos cortados junto, na página da tela, nas seções e nas miniaturas da galeria.
- **Página inicial:** os dois convites ("Primeira vez?" e "Ideias para…") viraram uma linha discreta, em cinza, sem negrito nem setas; o destaque fica com o botão principal.

### O ponteiro e o efeito no mesmo lugar
- **Raspadinha:** o traço não acompanhava o mouse em telas com escala acima de 100% (a escala da tela entrava duas vezes; em 125%, o traço caía 25% mais longe). Agora desenha em pixels da tela, convertidos para o canvas em cada eixo. A versão em HTML já estava certa.
- **Mesmo cuidado em outras peças:** Assinatura (React e HTML), Bola arrastável (React e HTML), QR Code (disco do efeito), Gráfico de radar (eixo sob o ponteiro), Holofote e Ondulação (React e HTML) passam a dividir a posição pela escala do contêiner, para não errar o ponteiro quando aparecem reduzidas.

### Quatro correções pequenas das auditorias
- **Comparar:** `/compare?ids=a&ids=b` (parâmetro repetido) era ignorado sem aviso; agora vale como `ids=a,b` (`searchIds` em `compare-ids.ts`, com teste).
- **Menu suspenso:** o "Como usar" com escolha única declara `order` e `setOrder` com `useState`.
- **HTML estático dos modelos de tela:** a página ocupa a janela inteira; no Calendário do mês, o fundo e a barra lateral paravam na altura da captura.
- **Imagens em órbita:** a foto da Eduarda tinha o texto alternativo "Juliana".

## 2026-12-07
### Paletas alternáveis revisadas (ADR 0028)
- **Marcas da prévia (modelos de tela):** Café e Viagens ajustados (o texto do botão do Café claro estava em 4,34:1; Viagens trocou o ciano e o fundo azul-gelo por verde-mar suave sobre areia). Esporte perdeu o verde elétrico e ficou com grafite e um só acento laranja-sinal. Novas: Ateliê, Bem-estar e Produto digital. Todas definem texto, destaque e foco próprios e passam em AA nos dois temas, incluindo a borda de campo (antes abaixo de 3:1 nas três).
- **Seletor de tema:** saem Oceano e Floresta; entram Grafite, Sálvia e Névoa; Areia fica com o texto discreto em AA (era 3,28:1). Os esquemas moram em `theme-picker/schemes.ts`.
- **Seletor de cor:** saem Ciano, Verde, Laranja, Vermelho e Roxo; entram Índigo, Ardósia, Sálvia, Ocre e Terracota.
- **Estúdio de shaders:** o degradê padrão vira índigo e argila (era azul, roxo e rosa); saem Neon e Prisma, entram Duna e Opala; Floresta e Plasma com cores menos saturadas. As novas passam em AA com o texto que o Estúdio escolhe.
- **Testes:** `segment-themes.test.ts`, `schemes.test.ts` e um caso novo em `studio/model.test.ts` conferem o contraste.
### HTML estático nas telas e nos componentes de apresentação (decisão 0027, etapas 6 e 7)
- **Toda tela tem HTML:** os 53 modelos de tela sem equivalente no Orthos UI ganharam HTML estático (estrutura e visual no estado inicial, sem JavaScript, com a lista do que fica por conta de quem usa). Telas de seções trazem todas as variações, uma depois da outra.
- **Componentes:** `static-policy.ts` libera o estático só para os de apresentação (15, como moldura de aparelho, gráficos, balões e bloco de código); os 46 em que o comportamento é a peça entram na fila de HTML nativo, com o motivo dito na exportação.
- **Menos peso no repositório:** o CSS comum a todas as peças fica uma vez só em `static/_base.css` e logos repetidos viram `<symbol>`; a exportação continua entregando um CSS completo.
### React e HTML em toda peça (decisão 0027, etapas 1 a 4)
- **Relação dita com honestidade:** cada formato diz se é nativo, gerado, invólucro, equivalente ou estático, com selo e aviso no painel de código e o campo `relation` no `report.json` (o `export:coverage` separa HTML completo de estático).
- **Movimento reduzido conferido:** o `check-exports` abre cada animação exportada com `prefers-reduced-motion: reduce` e reprova se algo ainda se move 500 ms depois. Achou e corrigiu a Lupa (magnifier-lens), cuja lente crescia ao abrir a página.
- **HTML gerado:** Aparecer subindo, Ampliar, Entrar deslizando, Elevação e Pressionar ganharam HTML com CSS gerado dos mesmos valores da versão em React (`spec-html.ts`); a mola vira uma curva `linear()` calculada pelo Motion na exportação.
- **Portes à mão:** Lista em cascata, Botão magnético e Progresso da rolagem ganharam versão em HTML, CSS e JavaScript puro (`src/catalog/animations/vanilla/`), com os ajustes da página no objeto `options` do .js. Animações com HTML: 14 → 22.
- **Portes em lote (etapa 5, lote 1):** mais 25 animações em HTML, CSS e JavaScript puro: Desaparecer, Recolher e remover, Deslizar para dispensar, Selo que pula, Marca desenhada, Troca de ícone, Curtida, Ondulação, Contador, Revelar ao rolar, Máquina de escrever, Palavras reveladas, Texto circular, Texto em eco, Palavras que caem, Foco nas palavras, Texto dobrado, Letras embaralhadas, Letras contornadas, Faixa pela velocidade, Cartão que vira, Palavras que trocam, Holofote, Texto embaralhado e Inclinação 3D. Escritas por dois subagentes em paralelo e conferidas pelo `check-exports` (as 25 aprovadas, inclusive movimento reduzido). Animações com HTML: 22 → 47.
### Ideias para… (falta de referência)
- **Nova seção /ideias:** para quem precisa mudar uma tela ou um componente sem referência. Dez tópicos (tabela ou lista, formulário longo, vazio/carregando/erro, configurações, detalhe de item, escolher entre opções, avisar, ação destrutiva, painel e navegação), cada um com a pergunta, o critério de escolha, de 5 a 8 peças do catálogo com "use quando" e "evite quando", o que toda versão precisa ter e os erros comuns. Proposta de um subagente a partir do catálogo e de referências públicas; os ids são conferidos por teste (`src/catalog/ideas.test.ts`).
- **Atalhos:** no menu (Referência, `g e`), no topo da página inicial ("Sem ideia de como mudar uma tela?") e no fim das páginas de componente, animação e modelo de tela citados ("Outros jeitos de resolver").

### Novidades e acessibilidade na prévia
- **/novidades:** as peças na ordem em que chegaram, agrupadas por dia, com feed RSS (`/novidades.xml`, 60 mais recentes), no menu em Referência (atalho `g n`) e no sitemap.
- **Visão e foco na prévia:** o botão "Visão" da prévia dos componentes simula protanopia, deuteranopia, tritanopia, ausência de cores e visão borrada, e numera a ordem do Tab sobre a prévia.

### Markdown para IA
- **Cada peça em Markdown:** o endereço da página terminado em `.md` (`/components/button.md`, `/kit/dialog.md`, `/animations/fade-up.md`, `/layouts/auth-screens.md`) entrega a especificação completa, com o código; o menu "…" das peças ganhou "Abrir como Markdown".
- **Registry do shadcn:** `/r/<id>.json` descreve cada componente React no formato do CLI do shadcn (`npx shadcn@latest add <site>/r/button.json` copia os arquivos para `components/thoth/` e instala os pacotes); `/r/registry.json` lista todos. O menu "…" dos componentes ganhou "Copiar comando do shadcn".
- **`/llms-full.txt`:** o resumo de todas as 366 peças num arquivo só, citado no `/llms.txt`.

### Experiência de uso (laudo de 06/12, noite)
- **Mesma barra de ações em toda peça** (componente React, Orthos UI, animação e modelo de tela): "Pegar o código", "Copiar para IA", "Testar", favoritar e "…", com os mesmos nomes e na mesma ordem (`PieceActions`). As animações ganharam "Pegar o código" e "Copiar para IA" à vista; "Testar" leva à Área de testes (componentes), ao editor (Orthos UI, antes "Editar no editor"), ao painel Ajustes (animações) e à tela cheia (modelos de tela). Orthos UI e modelos de tela ganharam "Reportar problema" no "…".
- **Prompt para IA curto por padrão:** "Copiar para IA" copia um resumo (objetivo, estrutura, comportamento, propriedades, dependências e a lista de arquivos, sem código) que diz o tamanho do completo. O de "Telas de entrada" caiu de 122 mil para 4 mil caracteres. O completo, com o código, fica no "…" e na aba "Prompt para IA", que mostra os dois com o tamanho.
- **Um passo a passo só no componente:** "Passo a passo" passou a seguir a exportação: instalar (com os pacotes que o exemplo da prévia usa, como `@hugeicons/react` quando há ícone), importar o tema, copiar mantendo as pastas e importar pelos mesmos caminhos de "Como usar" (`./components/button/Button`, não mais `./Button`). "Usar em outro projeto" aponta para ele em vez de repetir uma segunda lista.
- **Selos explicados:** abaixo de "Portátil com dependências" e da validação, uma frase diz o que cada selo quer dizer ("Validação desatualizada": o código mudou depois do último teste). Em Configurações, "Mostrar as explicações para quem está começando" recolhe essas frases e o link de primeira vez.
- **Inspecionar na Área de testes (telas estreitas):** o painel "Elemento" começa recolhido e só abre quando se escolhe um elemento, para não cobrir a prévia; Esc solta a seleção e, de novo, fecha o inspetor, em qualquer lugar da página.
- **Arquivos do código no celular:** num painel estreito, as abas de arquivo viram uma lista ("1/4 · Como usar"), que mostra quantos arquivos há; antes, só o primeiro aparecia. Atalho **C** copia os arquivos do painel de código (na lista de atalhos e na dica do botão).
- **Console limpo ao navegar rápido:** clicar em várias páginas seguidas não acumula mais "Uncaught (in promise) AbortError: Transition was skipped". A transição pulada é esperada; o roteador deixava a promessa `ready` sem tratamento (`src/lib/view-transitions.ts`), e a troca de tema também.
- **Comparar em dados:** abaixo das prévias, a tabela "Lado a lado, em dados" põe as peças em colunas: categoria, nome no código, propriedades, variações, estados, arquivos, pacotes além do React, equivalente em HTML puro (Orthos UI), regras de teclado e leitores de tela e o resultado da validação fora do THOTH. No celular, a tabela rola dentro da própria caixa.
- **"Comece aqui" na página inicial:** abaixo dos botões do topo, "Primeira vez? Comece aqui" leva ao caminho de primeira vez do guia "Como levar uma peça para o seu projeto" (do zero, com uma IA ou num projeto que já existe).

## 2026-12-06
### Experiência de uso (laudo de 06/12)
- **Primeira vez:** a seção "Usar em outro projeto" de toda peça leva ao guia "Como levar uma peça para o seu projeto", que ganhou a opção "Ainda não tenho projeto, ou monto com uma IA" (o .zip como projeto pronto, o prompt para v0, Lovable, Cursor e afins, e o Arquivo único do Orthos UI).
- **Bancada:** seletor pelo teclado (setas e Enter) com a mesma busca do app, confirmação de "Limpar" de 8 s, aviso "Peça adicionada: X." e estado vazio que ensina a adicionar.
- **Textos:** "variantes" virou "variações" na página inicial, no guia de textos e em Comparar.
### Busca mais tolerante
- A busca ignora palavras vazias e adjetivos de gosto ("de", "um", "quero", "bonito", "moderno") e aceita peças que casam com pelo menos metade das palavras, com nota proporcional: "botão bonito", "botao azul" e "card de preço" não voltam mais vazias. Sinônimos novos (formulário, cadastro, card, preço, tela, sidebar, dashboard); "login" não acha mais as animações de entrada e "senha" não acha "desenhado".
### Imagem de compartilhamento por peça
- Cada componente, item do Orthos UI, animação e modelo de tela tem a própria imagem de compartilhamento (1200 × 630), com a prévia, o nome em português e em inglês, o tipo e o endereço. Links colados no WhatsApp, LinkedIn, Slack ou X mostram a peça em vez da imagem geral do site. Gerada por `npm run og:pieces`; peça sem imagem continua com a do site.
- **Peso:** a página inicial não baixa mais o catálogo de modelos de tela; o modelo da vitrine carrega quando o cartão se aproxima da tela.

## 2026-12-03
### Auditoria completa antes do deploy
- **Erros:** `/animations/path-marquee` não quebra mais sem os parâmetros do palco (curva padrão). Sem rede, uma página nunca aberta leva ao início em vez de causar erro de hidratação.
- **SEO:** os 7 avisos do `check:seo` resolvidos (título dos Componentes, dados estruturados no Sistema de design e no Estúdio, `h1` do editor no servidor, um só título principal nas prévias de tela; o código copiado continua com `h1`).
- **Contraste:** selo de aviso, árvore de arquivos, lista animada e botão de excluir da barra de ações.

## 2026-12-01
### Plano de ajustes (revisão aprofundada)
- **Levar o código:** botão principal "Pegar o código" na página do componente, "Copiar arquivos" acima do código e o botão do `usage` agora diz que copia só o exemplo.
- **Busca:** sinônimos ("popup", "navbar", "botão"...) e aproximação por letras salteadas mais restrita, com testes (`src/lib/search.test.ts`).
- **Modelos de tela:** busca e filtro por categoria, como nas outras galerias. Botão "Voltar ao topo" nas galerias longas.
- **Celular:** a lista "Usar em outro projeto" não faz mais a página rolar para o lado; ajustes em banner-queue, stat-card, step-player, device-frame, slider (alvo de toque), gráfico de barras (valores acima da meta) e Início (quadro do Kit sem rolagem ao carregar).
- **Miniaturas:** Kit regenerado (cortes e data fixa), `split-flap` e `stroke-text` com quadro de repouso visível.
- **Peso:** 5 fotos grandes recomprimidas (~1,1 MB a menos); a rota do Kit importa `neighbours` de um módulo leve.
- **Reportar problema** em componentes e animações abre uma issue pré-preenchida no repositório (`VITE_REPO_URL` troca o destino).
### Decisões do plano (D1 a D6)
- **D1, licença:** `LICENSE` (MIT) na raiz, `license` no `package.json` e seção "Licença" do README. Cobre o código; fotos, vídeos e ícones seguem as licenças dos Créditos.
- **D3 e D4, uma biblioteca só e o nome Orthos UI** (ADR 0025): `/components` mostra React e HTML puro juntos, com filtro de **Tecnologia**. "Kit HTML" virou **Orthos UI** em toda a interface e na documentação. `/kit` redireciona para `/components?tech=html`; as páginas `/kit/<id>` continuam. O atalho `g k` saiu.
- **D5, inspirações:** novo filtro **Origem** em Inspirações separa a "Seleção do THOTH" (as 159 de exemplo) das "Minhas".
- **D2 e D6:** mantidos como estavam: "Pegar o código" é a ação principal e não há coleta de dados, só o link "Reportar problema".
### Segunda rodada do plano (celular, peso e confiança)
- **Peso:** as páginas de componente, animação e Orthos UI deixaram de baixar o resto do catálogo (`components-catalog`, `animations-catalog`, `layouts-catalog`; a exportação carrega cada tipo sob demanda). Medido no build, sem compressão: `/components/button` 4,4 para 3,0 MB, `/animations/fade-up` 4,9 para 3,5 MB, `/kit/dialog` 4,4 para 3,0 MB.
- **Suporte offline** (ADR 0026): `public/sw.js` guarda as páginas e os arquivos já abertos; o app instalado abre sem internet nas páginas visitadas.
- **Animações no celular:** a página abre só o efeito (sem a cena de computador reduzida); o botão Cenário/Só o efeito volta à cena.
- **Orthos UI, tela de entrada:** os campos e o "Esqueci a senha" não passam mais da moldura no celular (correção reaplicada por `import-orthos.mjs`).
- **Texto cortado:** título da tarefa, nó de ação e avisos do menu lateral quebram em até 2 linhas; as demais reticências ganharam `title`. Alvos de toque maiores em Fila de notícias e na tira de abas; `Folder` sem fonte de 8 px.
- **Componentes:** ordenar por "Mais recentes" ou nome, selo "novo" nas 8 últimas peças. **Modelos de tela:** botão "Tela cheia". **Página de produto:** barra de compra fixa no celular, "Não sabe o seu tamanho?" (altura e peso), brilho com a cor escolhida e troca de foto com transição.
- **Início:** o cartão da Ana Souza (primeira peça da tela inicial) ganhou o **Cursor Glow**: brilho sob o mouse e anel de luz na borda, também na vizinhança (até 140 px ao redor). Desligado com movimento reduzido e em telas de toque.
- **Proposta da tela inicial** (A a E; as capturas e cópias da proposta saíram do repositório em 11/12 e ficam só no histórico do Git): histórico no topo para quem já usa, atalhos por categoria no lugar dos números, painel como sexta peça, cor e cantos no cartão da Ana e mascote inteiro. Só vale se for aprovada.
- **Mais melhorias:** foto do produto amplia com clique (o mouse ou o dedo escolhe a parte em foco); ao adicionar, a miniatura voa até a sacola e o ícone dá um salto (sem movimento reduzido); o botão "Movimento reduzido" na prévia da animação mostra como ela fica para quem pede menos movimento; o controle segmentado esmaece a borda por onde rola, com a mesma regra das abas (`_shared/scroll-fade.ts`).
- Novo `scripts/scan-mobile.mjs` (varredura do celular, em `docs/DEVELOPMENT.md`).
### Ajustes de organização e acabamento (revisão do uso)
- **Cabeçalho das peças mais limpo:** à vista só "Pegar o código", "Testar", favoritar e um menu "Mais ações" (copiar prompt, adicionar à bancada, comparar, reportar problema), em componentes e animações (`PieceMenu`).
- **Filtros de Componentes:** a Tecnologia vem primeiro; Categoria (React) ou Grupo (Orthos UI) só aparecem depois de escolher a tecnologia, e os links antigos (`?category=`, `?group=`) já abrem na tecnologia certa.
- **Sem tooltip gigante:** os cartões das galerias não mostram mais o nome e a descrição inteira num balão ao passar o mouse.
- **"Voltar ao padrão"** só aparece quando algo foi alterado, ao lado do título (propriedades e ajustes de animação).
- **Estúdio de shaders:** ações em ícones (desfazer, refazer, pontos da malha com olho riscado, nova guia, tela cheia), "Sortear paleta", exportar e importar num menu, e "Ponto de partida" por grupos (abas) em vez de 23 botões juntos.
- **Editor de código:** o olho passou a ser um botão à parte (riscado = editor escondido), fora do seletor de disposição; o título do projeto não corta mais o texto.
- **Cartão do Orthos UI na tela inicial:** passou a mostrar o carrossel 3D de fotos (`ring3d`), que enche e centraliza o quadro (o calendário saía pequeno e deslocado). Os quadros de Orthos UI e Animações são mais altos (quadrados a partir de `lg`), para ocupar o espaço que sobrava no cartão e mostrar o mascote maior.
- **Cartões de "Biblioteca e ferramentas":** o cartão inteiro leva à lista geral (Componentes, Orthos UI em HTML, Animações, Modelos de tela) e o link do canto inferior direito leva à peça da prévia (Botão, carrossel 3D, mascote, painel de visão geral); a prévia do Orthos UI agora roda ao vivo. O número de Componentes no menu passou a somar React e Orthos UI (197), como na lista.
- **Tela inicial:** ordem Peças funcionando, Biblioteca e ferramentas e Continue de onde parou; atalhos só de componentes e HTML puro; no celular só as quatro primeiras peças.
- **Centralização:** Fila de avisos, Seletor de data, Campo de etiquetas, Grupo de caixas, Central de notificações e Abas expansíveis ficam centralizados; miniaturas do Orthos UI (calendário etc.) regeneradas com a página mais alta; avatar "BL" da Barra de chamada com cor visível.
- Novo `scripts/scan-center.mjs` (mede o descentramento das prévias).

### Terceira rodada do plano (o que faltava)
- **Catálogo por peça:** a página de um componente ou de uma animação baixa só o módulo dela (`lazy-pieces.ts`, com o mapa `piece-map.json` gerado por `npm run catalog:index` e conferido pelo `check:catalog`); vizinhos e irmãos vêm do índice leve. Medido no build, sem compressão: `/animations/fade-up` 3,5 para 2,8 MB, `/layouts/auth-split` 4,5 para 2,8 MB.
- **Estados dos dados (M14):** Gráfico de barras, de linha, de rosca e de radar ganharam `status` (`ready`, `loading`, `empty`, `error`) e `onRetry`, com um aviso do mesmo tamanho do gráfico (`_shared/data-state.tsx`) e o controle "Estado dos dados" nas páginas.
- **Marca na prévia dos modelos de tela (M20 e M8):** seletor com as marcas do Sistema de design e três segmentos de exemplo (Café, Viagens, Esporte), que trocam cor, cantos e fonte da tela.
- **Loja ligada (M19):** a sacola da página de produto aparece no pagamento, e o pedido pago vai para o topo do histórico de pedidos (`_shop-flow.ts`, só na memória da página).
- **Comparar (M10):** `/compare` põe até três componentes lado a lado, com o botão Comparar na página de cada um.
- **Bancada como projeto (M11):** "Baixar projeto" na Bancada gera um projeto React só, com o código e o exemplo de cada peça (validado com `tsc` e `vite build`).
- **Fotos de pessoas (M7):** Juliana e Gabriela deixaram de repetir o rosto da Ana nas demonstrações.
- **Miniaturas:** `animation-thumbs.mjs` e `kit-thumbs.mjs` ajustados; `check:exports` voltou a rodar neste ambiente.

## 2026-11-28
### Ferramentas
- **Área de testes** e **Editor de código** viraram uma tela só, com duas abas: **Propriedades** e **Editor de código** (ADR 0021). O menu tem uma entrada só (`g p`); o atalho `g e` saiu.
  - A aba Editor de código abre com o componente e as propriedades escolhidas em Propriedades. Se o editor já tinha aquele componente com as mesmas propriedades, reabre o projeto com as edições.
  - Trocar um projeto mudado à mão e não salvo mostra o aviso "O projeto anterior foi trocado", com **Voltar a ele**.
  - A aba Propriedades, vinda do editor, volta ao componente e às propriedades de onde o projeto saiu.
  - Os links antigos (`/playground/<id>` e `/code?...`) continuam valendo.

### Novas peças (com a identidade do THOTH)
- **Balão de conversa** (`chat-bubble`): mensagens agrupadas, hora que abre ao tocar, reações e ações.
- **Seletor de tema** (`theme-picker`): miniaturas de painel pintadas com cada tema.
- **Recorte de foto** (`photo-cropper`): moldura redonda ou quadrada, arrastar, zoom no ponteiro, pinça, giro e prévia em três tamanhos.
- **Código QR** (`qr-code`): codificador próprio (sem biblioteca, conferido contra o `qrcode-generator`), pontos com cantos arredondados, o símbolo do THOTH no meio, luz que segue o mouse e o estado vencido.
- **Mascote 3D** (`thoth-mascot`): o símbolo do THOTH como personagem em CSS 3D: segue o ponteiro, pula no clique e cochila.
- **Símbolo desenhado** (`symbol-draw`), **Sonar** (`sonar`) e **Espera longa** (`long-wait`), na categoria Carregamento.
- **Fila de avisos** ganhou a troca automática pelo tempo de leitura, e a **Área de rolagem** ganhou o botão para ir ao fim. Origem de cada peça em `docs/ORIGEM-DAS-PECAS.md`.
### Nomes
- Todas as 233 peças têm um nome curto em português e o termo usual em inglês (`term`), lado a lado no cartão e na página. As buscas acham pelos dois (ADR 0022).
### Animações
- **Acabaram as famílias** (ADR 0023). Os cartões "Família · N efeitos", o mosaico e a página com seletor de efeito saíram: as 9 famílias (passar o mouse, clique, menus, texto, 3D, rolagem, entrada e saída, carregamento e bordas) deixam de existir, e cada efeito é uma peça própria. O total passou de 121 para **112** animações.
  - Os links antigos (`/animations/hover-effects` e os outros oito) abrem a lista da categoria, em vez de "não encontrada".
  - O código foi arquivado em `archive/recuperados/remocao-2026-11-28/` e registrado no inventário.
### Organização
- **Categorias reorganizadas e ordem explícita** (ADR 0024). Componentes passam de 28 para 21 categorias (as de uma peça só foram juntadas; nova "Conversa e mensagens"), animações de 11 para 12 (nova "Menus e navegação", "Entrada e saída" juntas e "Texto" dividido em "entrada e troca" e "estilos e efeitos") e modelos de tela de 20 para 12.
  - Cada categoria tem a lista `order` em `src/catalog/categories.ts`: "Todos", a navegação anterior/próxima, a Área de testes e o índice leve seguem a ordem das categorias e, dentro delas, essa lista.
  - Um `?category=` de categoria que sumiu abre "Todos". O `check:catalog` confere as listas e avisa de categoria com uma peça só.
### Experiência
- A barra das rolagens internas não aparece mais; só a da página fica.
- Página do componente: cabeçalho mais curto, "Testar" como ação principal, o nome no código num selo, as regras de teclado recolhidas e o passo a passo sem repetir a tabela e as regras.
- Área de testes: introdução de uma linha e o painel com "Ajustes" e "Código gerado", para não confundir com a aba Editor de código.
- Controle com muitas opções vira lista (o "Tamanho" do Botão cortava no celular). No celular, a prévia esconde a largura da tela e os contornos, e a trilha mostra o nível de cima.
- Página inicial, Componentes, Animações e outras páginas com menos texto; a busca vazia sugere três buscas para clicar.

## 2026-11-27
### Ferramentas
- **Bancada** virou uma tela de trabalho no estilo do Figma. Ela traz:
  - canvas infinito com grade de pontos;
  - vista que se move com Espaço, botão do meio, ferramenta Mão ou um dedo;
  - zoom no ponteiro com Ctrl + roda, pinça e atalhos (Shift+1 ajusta tudo);
  - barra de ferramentas flutuante, painel de camadas (renomear, travar, esconder, reordenar) e painel de propriedades (X, Y, largura, altura, alinhar, ordem, duplicar, excluir);
  - seleção por clique, Shift e retângulo, alças que redimensionam as peças e guias de alinhamento;
  - gavetas no celular.

  As peças antigas continuam abrindo. Ainda não há desfazer (Ctrl+Z).
- **Editor de código**: divisórias arrastáveis (mouse, toque e teclado; duplo clique volta ao padrão) e quatro disposições (editor à esquerda, à direita, empilhado, prévia em foco). O console e as dependências podem ficar embaixo, ao lado ou escondidos, e cada painel pode ser maximizado. A disposição fica guardada no navegador.
- **Estúdio de shaders**: a prévia não cobre mais as abas de exportação nem o código ao rolar. Em telas largas, a coluna da direita fica presa e o código rola por dentro; abaixo de 1024 px, tudo corre numa coluna. Os deslizantes da posição das cores usam o estilo da marca, como os de "Movimento e textura".
### Organização do site
- Removida a view **Central de Prompts** (`/prompts`, `g m`) e a loja de versões salvas dela. As cópias de segurança antigas continuam abrindo: a parte dos prompts é ignorada.
- Animações: saíram 46 efeitos e 2 famílias, **Fundos animados** e **Efeitos de cursor** (ADR 0020). O total foi de 165 para 117. O código foi arquivado em `archive/recuperados/remocao-2026-11-27/`, e a lista está em `docs/recovery/INVENTARIO-REMOVIDOS.md`.
- Galeria de animações: o cartão de cada família mostra um mosaico com quatro dos seus efeitos e o selo "Família · N efeitos", em vez de repetir ao vivo o primeiro efeito, que já tem cartão próprio.

## 2026-11-26
### Novas funcionalidades
- Bancada (`/bench`, `g b`): mesa de peças vivas com arrastar, setas, travar, zoom, busca para adicionar, persistência e backup; botão "Adicionar à bancada" em cada componente.
- Painel "Ajustes" ao vivo sobre a prévia de cada componente.
- Central de documentação (`/docs`, `g o`): os documentos de `docs/` com busca sem acento, filtro por grupo e leitor.
- Central de Prompts (`/prompts`, `g m`): 6 modelos com variáveis, prévia, copiar e versões salvas (todos "cadastrado").
- "Passo a passo" gerado para cada componente; selo "Testada" nos componentes que passam no inspetor de contratos e no QA no navegador.
- 17 componentes novos: Deslizar para confirmar, Reações com emoji, Medidor de uso, Barra de tempo, Campo com rótulo flutuante, Passo a passo com reprodução, Campo de assinatura, Moldura de proporção, Lista de tarefas, Mensagem de voz, Puxar para atualizar, Barra de chamada, Botão de gerar, Fundo em malha de gradiente, Superfície suave (e as duas primeiras do dia).
- Mais 7 componentes: Controle de volume, Bola arrastável, Troca de origem e destino, Conta dobrável, Nó de ação, Pilha de tarefas, Botão de criar com ações. Total: 108, todos "testados" pelo critério automático (não é "validado" por pessoa).
- Modelo de tela "Página de documentação".
- Galeria de animações: filtro por gesto. Recuperados: filtro por status.
- Movimento suave no site: transição entre páginas, entrada de página, contadores, flutuação e elevação (respeitam "reduzir movimento").
### Alterações visuais
- Logo atualizada nos componentes: as cópias da marca antiga (disco lunar + estilete) em modelos de tela, cenas e cartões de exemplo das animações passaram para a marca atual (crescente + losango, `brand/geometry.ts`), com o losango na cor de destaque. O indicador da marca (animação `stylus-loader`, exemplo HTML e estilo `stylus` do Spinner) agora pulsa o losango dentro do crescente, só com `transform` e `opacity`. Os ids e o valor `stylus` foram mantidos para não quebrar links nem o contrato do componente; o nome exibido passou a "Marca".
### Organização do site
- Removidas as views **Documentação** (`/docs`) e **Recuperados** (`/recovery`), com o guia "Memória do laboratório" e os scripts `docs:index` e `recovery:index`: serviam só a quem mantém o projeto, que já tem o repositório. A documentação continua em `docs/`. O arquivo `archive/` e a guarda `check:removals` continuam.
- Removida a view **Modelos de site** (rota `/sites`, 12 sites autorais, prompt de site e o botão "Aplicar no site" do Estúdio): duplicava os Modelos de tela, que já trazem as seções de site. O código foi arquivado em `archive/recuperados/99649b0-2026-11-26/` e consta em `docs/recovery/INVENTARIO-REMOVIDOS.md`.
- Menu em quatro grupos por intenção (Geral, Biblioteca, Ferramentas, Referência), com a página inicial lendo a mesma lista; trilhas e rótulos de página alinhados (ADR 0019). Bancada, Central de Prompts, Documentação e Recuperados mudaram de grupo; os atalhos continuam os mesmos.
### Imagens
- Os 26 retratos dos avatares foram trocados por um conjunto de estilo uniforme (mesmos nomes de arquivo, mesmo gênero por nome, diversidade mantida). Cada cor de camiseta passou a ter uma foto de modelo vestindo (cinza e verde são novas; a cor areia foi substituída por uma de corpo inteiro); a foto `verde-tecido`, quase vazia, saiu. Todas de Unsplash, com autor e página em `public/fotos/CREDITOS.md`.
### Acessibilidade e responsivo
- Validado em 28 rotas e 8 larguras (320 a 2560 px): nenhuma rolagem lateral, nenhum elemento fora da tela, nenhum erro de console, título sempre visível. Corrigidos os alvos de toque abaixo de 24 px: ícone "Início" e links da trilha de navegação, interruptor (área de toque invisível maior que o desenho), rótulos do grupo de opções, controles deslizantes dos parâmetros e dois links soltos (inicial e Kit HTML).
- Recuperados: arquivos de apoio (index, types, capabilities…) aparecem com a pasta ("sources/index") em vez de só o nome.
- Bancada: o estado vazio oferece "Começar com três peças de exemplo".
- `check:pages` não marca mais como erro a página que demonstra o modelo de 404.
### Correções
- `data-table` e `action-bar` renderizam sem o provedor de avisos do app; `pull-to-refresh` deixa a roda do mouse passar para a página.
- Página inicial: o bloco Componentes não estoura mais a largura no celular (o número passou de 99).
### Infraestrutura
- Teste de consistência do menu (`src/components/app/navigation.test.ts`): menu, trilha e rótulo de página precisam concordar (ADR 0019).
- `npm run docs:index` (índice da documentação, conferido no `verify`); `scripts/qa-shards.mjs` (QA em fatias); `scripts/evaluate-pieces.mjs`.

## 2026-11-25
### Alterações visuais
- Identidade visual **O · Limão e lavanda** (ADR 0017): limão `#FFF21A` na ação, lavanda na seleção e no losango, carvão e osso, títulos Geist 800, cantos de 6 a 24 px; aviso em âmbar e erro em vermelho-rosado. É a única do site (sem seletor de identidades).
- Novo símbolo "Lua e amostra" (crescente + losango); logos, ícones, favicon e imagem de compartilhamento regenerados (`npm run brand`, `npm run icons`, `npm run og`). Contraste AA conferido por `check:contrast`.
- Sem texturas de fundo e sem a régua graduada sob os títulos.
- Página inicial e Sistema de design redesenhados.
### Novas funcionalidades
- Recuperados (`/recovery`): lista das 49 peças arquivadas em `archive/`, com motivo, decisão e comando para recuperar. Atualizada por `npm run recovery:index`.
- Guias: "Como avaliar uma peça", "Animações: CSS, WAAPI ou Motion" e "Memória do laboratório".
### Correções
- Galeria de Animações: de 11 para **165** cartões. Os 154 efeitos individuais voltaram a ser peças próprias e as 11 famílias ficam como cartões extras (ADR 0018). Restaurados os 8 fundos removidos em 24/11 (Silk, Dither, Pixel Snow, Orb, Shape Blur, Grid Distortion, Retro Grid, Flickering Grid), com miniaturas.
- Camada: `isReferenceLogo` movido para `src/data/logo-guard.ts` (`data/` não pode importar `features/`); `features/inspiration/logo.ts` reexporta.
### Infraestrutura
- Nova pasta `archive/` (fora do build) com as peças removidas, recuperadas do Git.
- `scripts/check-removals.mjs` (passo "Exclusões" do `verify`): arquivo de `src/catalog` que sumir sem cópia em `archive/recuperados` reprova. Snapshot em `docs/recovery/catalogo-snapshot.txt` (`--write` o atualiza).
- `scripts/check-photos.mjs` (passo "Fotos" do `verify`): WebP válido, tamanho documentado, crédito em `CREDITOS.md`, uso em `src/` e caminhos citados existentes (inclui as fotos do Kit HTML).
