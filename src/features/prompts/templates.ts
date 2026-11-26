/** Prompt templates of the Central de Prompts. `{{chave}}` in the body is replaced by what the person types. */

export type PromptLevel = 'cadastrado' | 'testado' | 'validado'

export interface PromptVariable {
  key: string
  label: string
  placeholder: string
  /** Long text (a snippet, a list) gets a text area. */
  long?: boolean
}

export interface PromptTemplate {
  id: string
  title: string
  category: string
  /** `cadastrado` = written and listed; `testado` = run with a model and the result checked; `validado` = a person approved the result. */
  level: PromptLevel
  description: string
  variables: PromptVariable[]
  body: string
}

const stack = 'React 19, TypeScript, Tailwind CSS 4 e tokens do tema (nada de cores soltas)'

export const promptCategories = ['Criar', 'Revisar', 'Converter', 'Animar', 'Telas'] as const

export const promptTemplates: PromptTemplate[] = [
  {
    id: 'criar-componente',
    title: 'Criar um componente novo',
    category: 'Criar',
    level: 'cadastrado',
    description: 'Pede um componente copiável, com teclado, leitor de tela e temas.',
    variables: [
      { key: 'nome', label: 'Nome do componente', placeholder: 'Campo de assinatura' },
      { key: 'funcao', label: 'O que ele faz', placeholder: 'Deixa a pessoa assinar com o dedo ou digitar o nome', long: true },
      { key: 'estados', label: 'Estados a cobrir', placeholder: 'vazio, preenchido, desativado, erro' },
    ],
    body: `Crie o componente "{{nome}}" em um único arquivo copiável.

O que ele faz: {{funcao}}

Regras:
- Stack: ${stack}.
- API previsível: controlado e não controlado, className por último, textos padrão em português que dá para trocar, tipos exportados.
- Acessibilidade: padrão WAI-ARIA do tipo de componente, teclado completo, foco visível, nome acessível. Qualquer gesto de arrastar precisa de alternativa por teclado.
- Estados a cobrir: {{estados}}.
- Funcione em temas claro e escuro sem código condicional e respeite prefers-reduced-motion.
- Seguro para SSR (nada de window na renderização).

Entregue: o componente, um exemplo de uso e a lista do que o teclado e o leitor de tela encontram.`,
  },
  {
    id: 'revisar-acessibilidade',
    title: 'Revisar a acessibilidade de um trecho',
    category: 'Revisar',
    level: 'cadastrado',
    description: 'Pede uma revisão objetiva, com problemas ordenados por gravidade.',
    variables: [
      { key: 'codigo', label: 'Código a revisar', placeholder: 'Cole o componente aqui', long: true },
      { key: 'publico', label: 'Quem vai usar', placeholder: 'painel interno usado só com teclado e mouse' },
    ],
    body: `Revise a acessibilidade do código abaixo. Contexto: {{publico}}.

Aponte, do mais grave para o menos grave: o problema, onde está, por que atrapalha quem usa teclado ou leitor de tela, e a correção em código. Considere nome acessível, papéis ARIA, ordem e armadilhas de foco, contraste, alvos de toque e movimento reduzido. Não elogie nem repita o que está certo.

\`\`\`tsx
{{codigo}}
\`\`\``,
  },
  {
    id: 'revisar-contraste',
    title: 'Conferir contraste de um par de cores',
    category: 'Revisar',
    level: 'cadastrado',
    description: 'Pede o cálculo WCAG e uma alternativa quando reprova.',
    variables: [
      { key: 'texto', label: 'Cor do texto', placeholder: '#6b7280' },
      { key: 'fundo', label: 'Cor do fundo', placeholder: '#f4f4f5' },
      { key: 'uso', label: 'Onde é usada', placeholder: 'texto secundário de 14 px em cartões' },
    ],
    body: `Calcule a razão de contraste WCAG entre {{texto}} (texto) e {{fundo}} (fundo), usada em: {{uso}}.

Diga o valor, se passa em AA e em AAA para esse tamanho de texto e, se reprovar, proponha a cor de texto mais próxima que passe, mantendo o matiz. Mostre a conta.`,
  },
  {
    id: 'converter-html',
    title: 'Converter um componente React para HTML puro',
    category: 'Converter',
    level: 'cadastrado',
    description: 'Pede a versão em HTML, CSS e JavaScript sem build, mantendo o comportamento.',
    variables: [
      { key: 'codigo', label: 'Componente React', placeholder: 'Cole o componente aqui', long: true },
      { key: 'tokens', label: 'Prefixo dos tokens CSS', placeholder: '--ac-' },
    ],
    body: `Converta o componente React abaixo para HTML semântico, CSS com variáveis (prefixo {{tokens}}) e JavaScript puro, sem build nem dependências.

Mantenha: os mesmos papéis ARIA, o mesmo teclado, os mesmos estados e o tratamento de prefers-reduced-motion. O JavaScript ativa o comportamento por atributo data-*, sem estado global. Liste o que mudou de comportamento, se algo mudou.

\`\`\`tsx
{{codigo}}
\`\`\``,
  },
  {
    id: 'animar-entrada',
    title: 'Criar uma animação de entrada',
    category: 'Animar',
    level: 'cadastrado',
    description: 'Pede movimento só com transform e opacity, com parâmetros ajustáveis.',
    variables: [
      { key: 'elemento', label: 'O que anima', placeholder: 'cartões de preço numa grade' },
      { key: 'sensacao', label: 'Sensação desejada', placeholder: 'suave, discreta, sem exagero' },
      { key: 'duracao', label: 'Duração em ms', placeholder: '450' },
    ],
    body: `Crie uma animação de entrada para: {{elemento}}. Sensação: {{sensacao}}.

Regras:
- Anime só transform e opacity (nada de largura, altura ou margem).
- Duração base de {{duracao}} ms, com curva de saída suave; escalone os itens em passos curtos.
- Exponha duração, atraso e curva como parâmetros.
- Com prefers-reduced-motion: reduce, o conteúdo aparece sem mover.
- Não deixe transform ligado depois de terminar (isso cria contexto de empilhamento e quebra elementos fixos).

Entregue em CSS puro e em Motion para React.`,
  },
  {
    id: 'montar-tela',
    title: 'Montar uma tela completa',
    category: 'Telas',
    level: 'cadastrado',
    description: 'Pede uma tela funcional com estados, responsiva e com dados plausíveis.',
    variables: [
      { key: 'tela', label: 'Qual tela', placeholder: 'painel de pedidos de uma loja' },
      { key: 'pessoa', label: 'Quem usa', placeholder: 'gerente que confere pedidos no celular e no computador' },
      { key: 'acoes', label: 'Ações principais', placeholder: 'filtrar, abrir pedido, marcar como enviado', long: true },
    ],
    body: `Monte a tela: {{tela}}. Quem usa: {{pessoa}}.

Ações principais: {{acoes}}

Regras:
- Use os componentes do catálogo antes de criar algo novo; responda com container queries (funciona em 375 px e em telas largas).
- Hierarquia clara: uma ação principal por vez.
- Dados de exemplo plausíveis em português do Brasil, sem "Lorem ipsum" e sem provas sociais inventadas.
- Cubra os estados: carregando, vazio, erro e com dados.
- Temas claro e escuro, foco visível e prefers-reduced-motion.

Entregue o código e uma lista curta do que a tela decide por quem usa.`,
  },
]

/** Fills {{key}} with the value; a key still empty stays visible as "[nome]" so nothing is silently dropped. */
export function fillPrompt(t: PromptTemplate, values: Record<string, string>): string {
  return t.body.replace(/\{\{(\w+)\}\}/g, (_, k: string) => (values[k]?.trim() ? values[k]!.trim() : `[${t.variables.find((v) => v.key === k)?.label ?? k}]`))
}

/** Keys used in the body but not declared as variables (a test catches a typo here). */
export function undeclaredKeys(t: PromptTemplate): string[] {
  const declared = new Set(t.variables.map((v) => v.key))
  return [...new Set([...t.body.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]!))].filter((k) => !declared.has(k))
}
