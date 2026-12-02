import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { CheckboxGroup, type CheckboxGroupOption } from './CheckboxGroup'

interface CheckboxGroupDemoProps {
  content: 'notifications' | 'interests' | 'days'
  selectAll: boolean
  max: number
  orientation: 'vertical' | 'horizontal'
  descriptions: boolean
  error: boolean
  disabled: boolean
}

const sets: Record<CheckboxGroupDemoProps['content'], { label: string; hint: string; initial: string[]; options: CheckboxGroupOption[] }> = {
  notifications: {
    label: 'Quais e-mails você quer receber?',
    hint: 'Você pode mudar isso quando quiser.',
    initial: ['pedidos', 'seguranca'],
    options: [
      { value: 'pedidos', label: 'Pedidos e entregas', description: 'Confirmação, envio e entrega de cada compra.' },
      { value: 'ofertas', label: 'Ofertas e promoções', description: 'No máximo um e-mail por semana.' },
      { value: 'novidades', label: 'Novidades do aplicativo', description: 'Recursos novos e melhorias.' },
      { value: 'seguranca', label: 'Alertas de segurança', description: 'Sempre enviados: novos acessos e troca de senha.', disabled: true },
    ],
  },
  interests: {
    label: 'Áreas de interesse',
    hint: 'Usamos para sugerir cursos para você.',
    initial: ['design', 'dados'],
    options: [
      { value: 'design', label: 'Design', description: 'Interfaces, marca e ilustração.' },
      { value: 'programacao', label: 'Programação', description: 'Sites, aplicativos e automação.' },
      { value: 'dados', label: 'Dados', description: 'Planilhas, painéis e análises.' },
      { value: 'marketing', label: 'Marketing', description: 'Redes sociais, anúncios e e-mail.' },
      { value: 'vendas', label: 'Vendas', description: 'Negociação e atendimento ao cliente.' },
    ],
  },
  days: {
    label: 'Dias para entrega',
    hint: 'Marque os dias em que alguém pode receber o pedido.',
    initial: ['seg', 'qua', 'sex'],
    options: [
      { value: 'seg', label: 'Segunda' },
      { value: 'ter', label: 'Terça' },
      { value: 'qua', label: 'Quarta' },
      { value: 'qui', label: 'Quinta' },
      { value: 'sex', label: 'Sexta' },
      { value: 'sab', label: 'Sábado', description: 'Até 13h' },
    ],
  },
}

function CheckboxGroupDemo({ content, selectAll, max, orientation, descriptions, error, disabled }: CheckboxGroupDemoProps) {
  const set = sets[content]
  const [value, setValue] = useSyncedState(error ? [] : set.initial)
  const missing = error && value.length === 0
  return (
    <div className={orientation === 'horizontal' ? 'w-[min(460px,100%)]' : 'w-[min(360px,100%)]'}>
      <CheckboxGroup
        label={set.label}
        hint={set.hint}
        options={set.options.map((o) => ({ ...o, description: descriptions ? o.description : undefined }))}
        value={value}
        onValueChange={setValue}
        selectAll={selectAll}
        max={max > 0 ? max : undefined}
        orientation={orientation}
        error={missing ? 'Escolha pelo menos uma opção para continuar.' : undefined}
        required={error}
        disabled={disabled}
      />
    </div>
  )
}

export const checkboxGroupDefinition = defineComponent<CheckboxGroupDemoProps>({
  id: 'checkbox-group',
  name: 'Grupo de caixas de seleção',
  term: 'Checkbox group',
  description:
    'Várias opções sob uma mesma pergunta, com “Selecionar todos” no estado parcial, limite de quantas marcar e uma descrição por opção. Fica em coluna ou em linha e mostra erro para o grupo todo.',
  category: 'checkboxes',
  tags: ['caixas de seleção', 'selecionar todos', 'parcial', 'limite', 'formulário', 'preferências', 'checkbox group', 'select all'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'CheckboxGroup.tsx', path: 'components/checkbox-group/CheckboxGroup.tsx' }],
  reference: { label: 'WAI-ARIA APG: caixa de seleção mista (selecionar todos)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/examples/checkbox-mixed/' },
  defaultProps: { content: 'notifications', selectAll: true, max: 0, orientation: 'vertical', descriptions: true, error: false, disabled: false },
  controls: {
    content: {
      type: 'segmented',
      label: 'Conteúdo',
      options: [
        { value: 'notifications', label: 'E-mails' },
        { value: 'interests', label: 'Interesses' },
        { value: 'days', label: 'Dias' },
      ],
    },
    selectAll: { type: 'boolean', label: 'Selecionar todos', description: 'Some quando o limite é menor que o número de opções' },
    max: { type: 'number', label: 'Limite de escolhas', min: 0, max: 5, description: '0 = sem limite' },
    orientation: { type: 'segmented', label: 'Orientação', options: options('vertical', 'horizontal') },
    descriptions: { type: 'boolean', label: 'Descrições' },
    error: { type: 'boolean', label: 'Obrigatório, com erro' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'E-mails com Selecionar todos', props: {} },
    { name: 'Até 3 interesses', props: { content: 'interests', selectAll: false, max: 3 } },
    { name: 'Dias em linha', props: { content: 'days', orientation: 'horizontal', descriptions: false } },
    { name: 'Erro no grupo', props: { content: 'interests', selectAll: false, error: true, descriptions: false } },
  ],
  states: [
    { name: 'Padrão', props: {} },
    { name: 'Limite atingido', props: { content: 'interests', selectAll: false, max: 2 } },
    { name: 'Com erro', props: { error: true } },
    { name: 'Desativado', props: { disabled: true } },
  ],
  layout: 'center',
  Preview: (props) => <CheckboxGroupDemo key={`${props.content}-${props.error}`} {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { CheckboxGroup } from './CheckboxGroup'\n\n` +
    `const [value, setValue] = useState<string[]>([])\n\n` +
    jsx(
      'CheckboxGroup',
      {
        label: sets[p.content].label,
        options: raw(
          `[\n${sets[p.content].options
            .slice(0, 3)
            .map((o) => `    { value: '${o.value}', label: '${o.label}'${p.descriptions && o.description ? `, description: '${o.description}'` : ''} },`)
            .join('\n')}\n  ]`,
        ),
        value: raw('value'),
        onValueChange: raw('setValue'),
        selectAll: p.selectAll,
        max: p.max > 0 ? p.max : undefined,
        orientation: p.orientation,
        error: p.error ? raw("value.length === 0 ? 'Escolha pelo menos uma opção.' : undefined") : undefined,
        disabled: p.disabled,
      },
      { defaults: { orientation: 'vertical' }, multiline: true },
    ),
  a11y: [
    'Um <fieldset> com <legend> dá nome ao grupo; cada opção é uma caixa de seleção nativa, então Tab passa por elas e Espaço marca e desmarca.',
    '“Selecionar todos” é anunciado como parcialmente marcado (estado misto) quando só algumas opções estão marcadas, e indica com aria-controls as caixas que muda.',
    'Ao atingir o limite, as outras opções continuam no Tab e são lidas como indisponíveis; tentar marcar uma delas avisa como liberar espaço.',
    'A contagem (“2 de 3 escolhidas”) e o erro ficam ligados ao grupo por aria-describedby, e a contagem é anunciada sem interromper.',
  ],
})
