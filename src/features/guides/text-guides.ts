/** Conteúdo dos guias em texto: seções com parágrafos e listas. Só descreve o que o THOTH realmente tem. */
export interface GuideSection {
  title: string
  paragraphs?: string[]
  items?: string[]
  /** Linha de comando ou trecho de código curto. */
  code?: string
}

export const textGuides: Record<string, GuideSection[]> = {
  'avaliar-uma-peca': [
    {
      title: 'Antes de copiar: sete perguntas',
      items: [
        'Resolve um problema seu de verdade, ou só é bonita? Peça bonita sem função vira peso no projeto.',
        'Já existe outra peça do catálogo que faz o mesmo? Prefira a mais simples.',
        'Funciona com o teclado (Tab, Enter, Esc, setas) e mostra o foco? Leia as notas de acessibilidade da página da peça.',
        'Funciona no celular? Troque a largura da prévia e procure rolagem lateral e alvos de toque pequenos.',
        'Respeita movimento reduzido? Ative "reduzir movimento" no sistema e veja se a animação para ou fica mais calma.',
        'Quantas dependências traz? Cada uma é manutenção sua depois. Veja a aba de código e o que ela importa.',
        'Combina com a sua identidade? Troque os tokens de cor e fonte e confira o contraste.',
      ],
    },
    {
      title: 'O que significam os status',
      paragraphs: ['Um recurso só sobe de nível com evidência de execução. Sem evidência, ele fica no nível anterior.'],
      items: [
        'Cadastrado: existe no catálogo e passa nas conferências automáticas (tipos, camadas, catálogo, exportação). Ninguém olhou o comportamento.',
        'Testado: foi executado no navegador, o comportamento esperado foi observado, os estados relevantes foram vistos, a responsividade foi analisada e os erros conhecidos foram anotados.',
        'Validado: além de testado, atende aos critérios de qualidade do projeto (contraste AA, teclado, movimento reduzido, celular, desempenho e exportação fora do THOTH).',
        'Substituído ou descontinuado: saiu do catálogo e está em Ferramentas, Recuperados, só como referência histórica. Não use em projeto novo.',
      ],
    },
    {
      title: 'Como testar uma peça no THOTH',
      items: [
        'Abra a página da peça e use a Área de testes para mudar propriedades e alternar variantes e estados.',
        'Mude a largura da prévia para os tamanhos de celular, tablet e computador.',
        'Alterne o tema claro e escuro e confira o contraste do texto e do foco.',
        'Leia o código da aba "Código": é o arquivo real que você vai copiar, não uma ilustração.',
        'Use "Copiar prompt" se for pedir a uma IA que adapte a peça ao seu projeto.',
      ],
    },
    {
      title: 'Para quem mantém o THOTH',
      paragraphs: ['A conferência no navegador por peça roda com o comando abaixo (celular, tablet e computador, nos dois temas; aponta erro de console, rolagem lateral e canvas liso).'],
      code: 'node scripts/check-pieces.mjs components --all',
    },
  ],
  'animacoes-css-waapi-motion': [
    {
      title: 'Qual tecnologia usar',
      paragraphs: ['Regra prática: comece em CSS; suba para a API só se precisar de controle; use Motion se precisar de mola, gesto ou animação de saída.'],
      items: [
        'CSS puro: transições e keyframes simples (hover, entrada, carregamento). É a opção mais leve e não precisa de JavaScript. Use primeiro.',
        'Web Animations API (element.animate): quando o JavaScript precisa controlar a animação (pausar, inverter, saber quando termina) sem biblioteca.',
        'Motion: quando há física de mola, animação de saída (AnimatePresence), movimento por gestos ou layout animado. O THOTH já usa Motion; o custo é o tamanho do pacote.',
      ],
    },
    {
      title: 'O que cada parâmetro muda',
      items: [
        'Duração: quanto tempo leva. Respostas a toque ficam entre 100 e 250 ms; entradas de página, entre 250 e 500 ms.',
        'Atraso: espera antes de começar. Use para encadear itens; atraso demais parece lentidão.',
        'Curva (easing): a aceleração. "ease-out" para entradas (começa rápido, assenta), "ease-in" para saídas, mola para gestos.',
        'Intensidade: distância e escala. Reduza a distância antes de reduzir a duração; movimentos pequenos cansam menos.',
      ],
    },
    {
      title: 'O que animar (e o que não)',
      paragraphs: [
        'Anime só transform, opacity e clip-path: o navegador faz isso na placa de vídeo sem recalcular o layout. Animar largura, altura, margem ou top força recálculo a cada quadro e engasga em celulares simples.',
      ],
    },
    {
      title: 'Movimento reduzido',
      paragraphs: ['Quem ativa "reduzir movimento" no sistema não deve ver deslocamentos grandes, giros, paralaxe nem laços infinitos. Mantenha a informação (troque o deslocamento por um fade curto) e não apague o feedback.'],
      code: '@media (prefers-reduced-motion: reduce) {\n  .minha-animacao { animation: none; transition: none; }\n}',
    },
    {
      title: 'Interrupção e desempenho',
      items: [
        'Uma animação pode ser interrompida (a pessoa sai do hover no meio): garanta que o estado final continue coerente.',
        'Pause o que está fora da tela. Fundos animados e shaders gastam bateria mesmo quando ninguém os vê.',
        'Evite várias animações contínuas na mesma tela. Uma bem escolhida vale mais que cinco.',
      ],
    },
    {
      title: 'Limitações a conhecer',
      items: ['Efeitos com WebGL ou canvas dependem de GPU e podem não rodar em navegadores sem aceleração.', 'Cada demo traz suas notas e parâmetros na própria página da animação.'],
    },
  ],
  'memoria-e-continuidade': [
    {
      title: 'Nada some sem deixar rastro',
      paragraphs: [
        'Quando uma peça sai do catálogo, o código dela é guardado em archive/recuperados e aparece em Ferramentas, Recuperados, com o motivo e o comando para trazê-la de volta. O código arquivado fica fora do app e do pacote de produção.',
      ],
      items: [
        'npm run verify tem um passo "Exclusões": um arquivo do catálogo que some sem cópia em archive/ reprova.',
        'Depois de uma remoção intencional, arquive a peça, registre em docs/recovery/INVENTARIO-REMOVIDOS.md e rode node scripts/check-removals.mjs --write.',
        'npm run recovery:index atualiza a lista exibida na página Recuperados.',
      ],
    },
    {
      title: 'Para retomar o trabalho depois de uma pausa',
      paragraphs: ['O estado vive em arquivos do repositório, não na conversa. Peça: "Retome o THOTH do último checkpoint".'],
      items: [
        'CLAUDE.md: regras e comandos.',
        'PROJECT_STATE.md: fase atual e próximo passo exato.',
        'TASKS.md e SESSION_LOG.md: o que falta e o que foi feito.',
        'RECOVERY.md: o passo a passo de retomada.',
        'Um hook de início de sessão mostra esse resumo automaticamente.',
      ],
    },
  ],
}
