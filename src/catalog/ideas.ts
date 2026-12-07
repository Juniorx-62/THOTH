/**
 * "Ideias para…": for a kind of screen or component someone has to change without a reference, the
 * catalogue pieces that solve it in different ways and the criterion to pick one. Only ids that exist in
 * the catalogue (ideas.test.ts checks them against catalog-index.json and the Orthos UI items).
 *
 * Writing rules (docs/TEXTOS.md): Portuguese for non-specialists, no em dash, one sentence per criterion.
 */

export type IdeaKind = 'component' | 'kit' | 'animation' | 'layout'

export interface IdeaVariation {
  kind: IdeaKind
  id: string
  /** When this one is the right choice. */
  when: string
  /** When it is not (optional). */
  avoid?: string
}

export interface IdeaTopic {
  id: string
  /** "uma tabela ou lista de registros": completes "Ideias para…". */
  title: string
  /** The question the person arrives with. */
  question: string
  /** The rule that decides between the variations, in one or two sentences. */
  criterion: string
  variations: IdeaVariation[]
  /** States every version of this screen or component must handle. */
  mustHave: string[]
  /** Frequent mistakes. */
  mistakes: string[]
}

export const ideaTopics: IdeaTopic[] = [
  {
    id: 'tabela-ou-lista',
    title: 'uma tabela ou lista de registros',
    question: 'Preciso mostrar muitos itens do mesmo tipo. Tabela, lista ou quadro?',
    criterion: 'Comparar atributos pede tabela; ler cada item inteiro pede lista com detalhe; acompanhar etapas pede quadro.',
    variations: [
      { kind: 'component', id: 'data-table', when: 'Muitas linhas com as mesmas colunas, que a pessoa ordena e compara.', avoid: 'Itens com textos longos, que ninguém compara coluna a coluna.' },
      { kind: 'layout', id: 'admin-table', when: 'Filtrar por situação é o trabalho principal: indicadores no topo que filtram e filtros com contagem.' },
      { kind: 'layout', id: 'user-management', when: 'Ações em lote sobre várias linhas (convidar, desativar, mudar função).' },
      { kind: 'layout', id: 'master-detail', when: 'Cada item é lido inteiro, como mensagens ou chamados: lista à esquerda, detalhe ao lado.' },
      { kind: 'component', id: 'kanban', when: 'O que importa é em que etapa o item está, e mudar de etapa é arrastar.', avoid: 'Mais de 6 ou 7 etapas, ou quando os atributos importam mais que a etapa.' },
      { kind: 'component', id: 'action-bar', when: 'Barra que aparece ao selecionar linhas, com as ações que valem para todas.' },
    ],
    mustHave: ['Lista vazia (primeiro uso) e busca sem resultado, com mensagens diferentes', 'Carregando com esqueleto no formato das linhas', 'Erro ao carregar com Tentar de novo', 'Paginação ou carregar mais quando a lista cresce'],
    mistakes: ['Colunas demais no celular: escolha 2 ou 3 e leve o resto para o detalhe', 'Ação destrutiva sem desfazer', 'Situação só pela cor, sem texto'],
  },
  {
    id: 'formulario-longo',
    title: 'um formulário longo',
    question: 'O formulário tem muitos campos. Divido em etapas ou deixo numa página?',
    criterion: 'Perguntas que dependem umas das outras, ou que cansam juntas, vão em etapas; dados que a pessoa edita aos poucos e revisita ficam numa página por seções.',
    variations: [
      { kind: 'layout', id: 'multi-step-form', when: 'Cadastro ou pedido em que cada etapa depende da anterior; mostra onde a pessoa está e quanto falta.' },
      { kind: 'layout', id: 'settings', when: 'Página única por seções, editada aos poucos, com barra de salvar que aparece quando algo muda.' },
      { kind: 'layout', id: 'checkout', when: 'Formulário curto e decisivo, com o resumo do pedido sempre à vista.' },
      { kind: 'layout', id: 'booking', when: 'Escolhas em sequência (data, horário, dados) com o resumo acompanhando.' },
      { kind: 'component', id: 'stepper', when: 'O indicador de etapas sozinho, para montar o seu fluxo.' },
      { kind: 'component', id: 'save-bar', when: 'Avisar que há alterações não salvas e oferecer Salvar e Descartar.' },
    ],
    mustHave: ['Erro por campo, ao sair do campo ou ao enviar, ligado ao campo', 'Botão de enviar ocupado enquanto envia', 'Não perder o que foi digitado ao voltar uma etapa', 'Resumo antes de concluir quando a ação é importante'],
    mistakes: ['Rótulo dentro do campo que some ao digitar (placeholder no lugar de rótulo)', 'Validar enquanto a pessoa ainda digita', 'Etapas que só servem para parecer curto'],
  },
  {
    id: 'vazio-carregando-erro',
    title: 'estados de vazio, carregando e erro',
    question: 'O que mostro enquanto carrega, quando não tem nada ou quando dá errado?',
    criterion: 'A duração da espera decide o carregando; o alcance do problema (um campo, uma área ou a página) decide o erro.',
    variations: [
      { kind: 'component', id: 'empty-state', when: 'Lista vazia: no primeiro uso, ensina a começar; em busca sem resultado, ajuda a afrouxar o filtro.' },
      { kind: 'component', id: 'skeleton', when: 'O formato da tela é conhecido: o esqueleto evita que tudo pule quando os dados chegam.' },
      { kind: 'component', id: 'spinner', when: 'Espera curta e sem formato, dentro de um botão ou de uma área pequena.', avoid: 'Esperas longas: sem andamento, parece travado.' },
      { kind: 'component', id: 'progress', when: 'O andamento é mensurável (envio de arquivo, importação).' },
      { kind: 'animation', id: 'long-wait', when: 'Espera de mais de 10 segundos: diz o que está acontecendo e o que fazer enquanto isso.' },
      { kind: 'component', id: 'alert', when: 'Erro dentro de uma área, que continua visível até ser resolvido.' },
      { kind: 'component', id: 'toast', when: 'Resultado de uma ação (salvo, falhou), que some sozinho.' },
      { kind: 'layout', id: 'not-found-pages', when: 'A página inteira não existe ou falhou: diz o que houve e dá um caminho de volta.' },
    ],
    mustHave: ['Vazio de primeiro uso diferente de vazio por filtro', 'Esqueleto no formato real do conteúdo', 'Mensagem de erro que diz o que aconteceu e o que fazer', 'Tentar de novo sem recarregar a página'],
    mistakes: ['Spinner na tela inteira para carregar uma parte', 'Mensagem genérica ("Algo deu errado")', 'Vazio sem nenhuma ação'],
  },
  {
    id: 'configuracoes',
    title: 'uma tela de configurações',
    question: 'Como organizo as preferências e as opções da conta?',
    criterion: 'Efeito imediato usa interruptor e salva sozinho; grupos de campos que se salvam juntos usam barra de salvar; o que é destrutivo fica isolado no fim.',
    variations: [
      { kind: 'layout', id: 'settings', when: 'Seções com navegação lateral e barra de salvar.' },
      { kind: 'component', id: 'switch', when: 'Liga e desliga com efeito na hora, sem botão Salvar.', avoid: 'Quando a mudança só vale depois de salvar.' },
      { kind: 'component', id: 'theme-picker', when: 'Aparência, escolhida olhando a prévia de cada opção.' },
      { kind: 'layout', id: 'permissions-matrix', when: 'Regras por função ou por pessoa, numa grade.' },
      { kind: 'component', id: 'tabs', when: 'Até cerca de 5 seções; acima disso, menu lateral.' },
      { kind: 'layout', id: 'cancel-subscription', when: 'Cancelar o plano em etapas, com o que se perde e uma alternativa.' },
      { kind: 'component', id: 'hold-button', when: 'Ação destrutiva frequente: segurar para confirmar, sem janela.' },
    ],
    mustHave: ['Mostrar o que foi salvo (e o que falhou)', 'Avisar ao sair com alterações não salvas', 'Zona de perigo separada, com confirmação'],
    mistakes: ['Misturar interruptores de efeito imediato com campos que precisam de Salvar', 'Opções sem explicação do efeito', 'Excluir a conta com um clique'],
  },
  {
    id: 'detalhe-de-item',
    title: 'mostrar o detalhe de um item',
    question: 'Ao clicar num item da lista, abro uma janela, um painel ou uma página?',
    criterion: 'Quanto mais a pessoa precisa manter a lista à vista, mais leve o detalhe (painel ou prévia); quanto mais conteúdo, mais ele merece página própria.',
    variations: [
      { kind: 'component', id: 'drawer', when: 'Espiar sem sair da lista, passando de um item ao próximo.' },
      { kind: 'component', id: 'dialog', when: 'Edição curta e focada, que pede uma decisão.', avoid: 'Conteúdo longo ou que a pessoa quer comparar com a lista.' },
      { kind: 'layout', id: 'master-detail', when: 'Percorrer muitos itens em sequência, como numa caixa de entrada.' },
      { kind: 'layout', id: 'profile', when: 'Página própria com abas, quando o item tem muito conteúdo.' },
      { kind: 'component', id: 'hover-card', when: 'Prévia rápida ao passar o mouse (nome, cargo, situação).' },
      { kind: 'animation', id: 'shared-element', when: 'A transição do cartão para a página, para a pessoa não se perder.' },
    ],
    mustHave: ['Fechar com Esc e devolver o foco ao item de origem', 'Endereço próprio quando o detalhe é página (dá para compartilhar)', 'Carregando e erro dentro do detalhe'],
    mistakes: ['Janela sobre janela', 'Painel que cobre a lista no celular sem botão de voltar'],
  },
  {
    id: 'escolher-opcoes',
    title: 'escolher entre opções',
    question: 'Botões, lista suspensa, caixas de seleção ou busca?',
    criterion: 'O número de opções, se é uma ou várias e se o efeito é na hora ou ao enviar decidem o controle.',
    variations: [
      { kind: 'component', id: 'segmented-control', when: 'De 2 a 5 opções, uma só, com efeito na hora (trocar a visualização).' },
      { kind: 'component', id: 'radio-group', when: 'Poucas opções que precisam de explicação, como planos.' },
      { kind: 'component', id: 'select', when: 'De 5 a 15 opções conhecidas, uma só.' },
      { kind: 'component', id: 'combobox', when: 'Lista longa ou que a pessoa prefere digitar para achar.' },
      { kind: 'component', id: 'checkbox-group', when: 'Várias escolhas ao mesmo tempo, poucas opções.' },
      { kind: 'component', id: 'tag-input', when: 'Várias escolhas numa lista longa ou aberta (etiquetas, pessoas).' },
      { kind: 'component', id: 'switch', when: 'Uma opção só, ligada ou desligada.' },
    ],
    mustHave: ['Rótulo e legenda do grupo', 'Valor padrão quando há um razoável', 'Navegação pelo teclado (setas nos grupos, digitar nas listas)'],
    mistakes: ['Lista suspensa com 3 opções (esconde o que caberia à vista)', 'Caixa de seleção para escolha única'],
  },
  {
    id: 'avisar',
    title: 'avisar a pessoa',
    question: 'Aviso, alerta, notificação ou janela?',
    criterion: 'Alcance (uma ação, uma área ou a conta toda), urgência e se a pessoa precisa agir decidem o formato.',
    variations: [
      { kind: 'component', id: 'toast', when: 'Resultado de uma ação, que some sozinho; pode trazer Desfazer.' },
      { kind: 'component', id: 'alert', when: 'Algo sobre esta área que continua valendo até mudar.' },
      { kind: 'component', id: 'banner-queue', when: 'Problema da conta inteira (pagamento, manutenção), no topo da página.' },
      { kind: 'component', id: 'notification-center', when: 'Histórico do que aconteceu enquanto a pessoa não estava olhando.' },
      { kind: 'component', id: 'dialog', when: 'Bloqueia porque exige uma decisão agora.', avoid: 'Avisos que não pedem decisão.' },
      { kind: 'component', id: 'status-badge', when: 'Situação permanente de um item (ativo, atrasado, pago).' },
      { kind: 'component', id: 'tooltip', when: 'Explicar um controle ao passar o mouse ou focar.' },
    ],
    mustHave: ['Leitores de tela ouvem o aviso (região viva)', 'Tempo suficiente para ler, ou não sumir sozinho quando tem ação', 'Texto que diz o que fazer'],
    mistakes: ['Toast para erro que precisa de correção', 'Vários avisos empilhados ao mesmo tempo'],
  },
  {
    id: 'acao-destrutiva',
    title: 'confirmar uma ação destrutiva',
    question: 'Como evito que alguém apague algo sem querer?',
    criterion: 'Desfazer depois vence confirmar antes sempre que a ação pode ser revertida; confirmação forte só para o irreversível.',
    variations: [
      { kind: 'component', id: 'toast', when: 'Ação reversível e frequente: apaga na hora e oferece Desfazer por alguns segundos.' },
      { kind: 'component', id: 'confirm', when: 'Irreversível e rara: diz o impacto e, nos casos graves, pede para digitar o nome.' },
      { kind: 'component', id: 'hold-button', when: 'Irreversível e frequente, sem abrir janela: segurar para confirmar.' },
      { kind: 'component', id: 'slide-confirm', when: 'No celular e em pagamentos: deslizar evita o toque acidental.' },
      { kind: 'layout', id: 'cancel-subscription', when: 'Cancelamento em etapas, mostrando o que se perde.' },
    ],
    mustHave: ['O botão diz a ação ("Excluir projeto"), não "OK"', 'O foco começa em Cancelar nas confirmações graves', 'Teclado e leitor de tela conseguem concluir'],
    mistakes: ['Confirmar tudo (a pessoa aprende a clicar sem ler)', 'Botão vermelho para ações comuns'],
  },
  {
    id: 'painel',
    title: 'um painel (dashboard)',
    question: 'Que números e gráficos ponho no painel?',
    criterion: 'A pergunta que o número responde define o gráfico; no topo, no máximo cerca de 4 indicadores.',
    variations: [
      { kind: 'layout', id: 'dashboard-overview', when: 'Tela inicial do dia a dia: indicadores, tendência e o que precisa de atenção.' },
      { kind: 'layout', id: 'analytics-report', when: 'Análise de um período, com troca de intervalo e comparação.' },
      { kind: 'component', id: 'stat-card', when: 'Um número com a variação em relação ao período anterior.' },
      { kind: 'component', id: 'line-chart', when: 'Tendência ao longo do tempo.' },
      { kind: 'component', id: 'bar-chart', when: 'Comparar categorias ou um valor contra a meta.' },
      { kind: 'component', id: 'donut-chart', when: 'Partes de um todo, até cerca de 5.', avoid: 'Muitas fatias ou valores parecidos.' },
      { kind: 'component', id: 'activity-heatmap', when: 'Frequência ao longo de dias e semanas.' },
    ],
    mustHave: ['Período visível e trocável', 'Estado sem dados e carregando por bloco', 'Valores legíveis sem depender só da cor'],
    mistakes: ['Gráfico de pizza com 10 fatias', 'Indicadores sem comparação (o número sozinho não diz se é bom)'],
  },
  {
    id: 'navegacao',
    title: 'a navegação de um aplicativo',
    question: 'Menu lateral, abas, menu do topo ou paleta de comandos?',
    criterion: 'Profundidade da hierarquia, frequência de uso e largura da tela decidem a navegação.',
    variations: [
      { kind: 'layout', id: 'app-shell', when: 'Aplicativo de uso diário com muitas áreas: menu lateral fixo.' },
      { kind: 'component', id: 'sidebar', when: 'O menu lateral sozinho, recolhível.' },
      { kind: 'component', id: 'navigation-menu', when: 'Site de apresentação, com menus que abrem no topo.' },
      { kind: 'component', id: 'tabs', when: 'Subáreas da mesma página.' },
      { kind: 'component', id: 'breadcrumbs-pagination', when: 'Hierarquia profunda: mostra onde a pessoa está.' },
      { kind: 'component', id: 'command-palette', when: 'Usuários frequentes e muitas ações: buscar e executar pelo teclado.' },
      { kind: 'layout', id: 'helpdesk-inbox', when: 'Três painéis: pastas, lista e conteúdo.' },
    ],
    mustHave: ['Item atual marcado (aria-current)', 'Versão de celular (gaveta ou barra inferior)', 'Pular para o conteúdo'],
    mistakes: ['Menu lateral e abas repetindo os mesmos destinos', 'Ícones sem rótulo'],
  },
]

export const getIdeaTopic = (id: string) => ideaTopics.find((t) => t.id === id)
