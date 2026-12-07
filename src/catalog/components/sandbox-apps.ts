import { extraFormsSandbox } from './registry-extra-forms'
import { extraStructureSandbox } from './registry-extra-structure'
import { extraVisualSandbox } from './registry-extra-visual'
import { extra21stSandbox } from './registry-extra-21st'

/**
 * Runnable App.tsx for each component, used by "Open in Code Playground".
 * The component's real source files are added next to it.
 */
const wrap = (imports: string, body: string, hooks = '') => `${imports}

export default function App() {${hooks ? `\n${hooks}\n` : ''}
  return (
    <main className="grid min-h-screen place-items-center p-8">
${body}
    </main>
  )
}
`

const baseApps: Record<string, string> = {
  'chat-bubble': `import { useRef, useState } from 'react'
import { Copy01Icon } from '@hugeicons/core-free-icons'
import { BubbleAction, ChatBubble, ChatThread, groupPositions, type BubbleSide } from './ChatBubble'
import { ScrollArea } from './ScrollArea'

interface Mensagem {
  id: number
  side: BubbleSide
  author: string
  text: string
  time: string
}

const inicio: Mensagem[] = [
  { id: 1, side: 'start', author: 'Rafael Lima', text: 'Oi! Fiz um pedido na semana passada e ele ainda não chegou.', time: '09:41' },
  { id: 2, side: 'start', author: 'Rafael Lima', text: 'O número é 48213.', time: '09:41' },
  { id: 3, side: 'end', author: 'Você', text: 'Oi, Rafael! Já estou olhando o seu pedido.', time: '09:43' },
  { id: 4, side: 'end', author: 'Você', text: 'Ele saiu para entrega hoje cedo.', time: '09:43' },
  { id: 5, side: 'start', author: 'Rafael Lima', text: 'Que ótimo! Até que horas ele chega?', time: '09:44' },
  { id: 6, side: 'end', author: 'Você', text: 'A previsão é até as 18h. Posso te avisar quando o entregador estiver perto.', time: '09:46' },
  { id: 7, side: 'start', author: 'Rafael Lima', text: 'Pode sim, obrigado!', time: '09:47' },
  { id: 8, side: 'start', author: 'Rafael Lima', text: 'Moro no segundo andar e o interfone está quebrado.', time: '09:47' },
  { id: 9, side: 'end', author: 'Você', text: 'Anotado! Vou pedir para ele ligar antes de subir.', time: '09:49' },
  { id: 10, side: 'start', author: 'Rafael Lima', text: 'Perfeito. Se eu não atender, pode deixar com o porteiro.', time: '09:50' },
]

const chegando = ['Oi de novo! O entregador acabou de ligar.', 'Ele já está subindo.', 'Recebi tudo certinho, muito obrigado!']

export default function App() {
  const [mensagens, setMensagens] = useState<Mensagem[]>(inicio)
  const [novas, setNovas] = useState<number>(0)
  const noFim = useRef<boolean>(true)
  const posicoes = groupPositions(mensagens)

  function receber() {
    const texto = chegando[mensagens.length % chegando.length]
    setMensagens((lista) => [...lista, { id: lista.length + 1, side: 'start', author: 'Rafael Lima', text: texto, time: '17:12' }])
    if (!noFim.current) setNovas((n) => n + 1)
  }

  return (
    <main className="grid min-h-screen place-items-center p-8">
      <div className="flex w-full max-w-sm flex-col gap-3 rounded-xl border border-border bg-surface p-3">
        <ScrollArea
          aria-label="Mensagens da conversa"
          className="h-80"
          followEnd
          jumpToEnd
          jumpLabel="Ir para a mensagem mais nova"
          newCount={novas}
          jumpNewLabel={(n) => n + (n === 1 ? ' mensagem nova' : ' mensagens novas')}
          onAtEndChange={(fim) => {
            noFim.current = fim
            if (fim) setNovas(0)
          }}
        >
          <ChatThread label="Conversa com Rafael Lima" className="p-3">
            {mensagens.map((m, i) => (
              <ChatBubble
                key={m.id}
                side={m.side}
                author={m.author}
                position={posicoes[i]}
                time={m.time}
                reactions={m.id === 6 ? [{ emoji: '👍', name: 'Joinha' }] : undefined}
                actions={m.id === 6 ? <BubbleAction label="Copiar" icon={Copy01Icon} onClick={() => console.log('copiado')} /> : undefined}
              >
                {m.text}
              </ChatBubble>
            ))}
          </ChatThread>
        </ScrollArea>
        <button
          type="button"
          onClick={receber}
          className="h-9 self-end rounded-md bg-primary px-3 text-sm font-medium text-primary-fg outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
        >
          Receber mensagem
        </button>
      </div>
    </main>
  )
}
`,
  button: wrap(
    `import { HugeiconsIcon } from '@hugeicons/react'\nimport { Add01Icon, Delete02Icon } from '@hugeicons/core-free-icons'\nimport { Button } from './Button'`,
    `      <div className="flex flex-wrap items-center gap-2">
        <Button leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />} onClick={() => console.log('criar')}>Criar</Button>
        <Button variant="secondary">Cancelar</Button>
        <Button variant="outline">Exportar</Button>
        <Button variant="ghost">Pular</Button>
        <Button variant="destructive" leftIcon={<HugeiconsIcon icon={Delete02Icon} aria-hidden />}>Excluir</Button>
        <Button loading>Salvando</Button>
      </div>`,
  ),
  'copy-button': wrap(
    `import { CopyButton } from './CopyButton'`,
    `      <CopyButton value="bun add motion" showLabel variant="secondary" onCopied={(ok) => console.log('copiado', ok)} />`,
  ),
  'text-field': wrap(
    `import { useState } from 'react'\nimport { TextField } from './Input'`,
    `      <TextField className="w-80" label="E-mail" placeholder="voce@empresa.com.br" value={email} onChange={(e) => setEmail(e.target.value)}
        error={email && !email.includes('@') ? 'Digite um e-mail válido' : undefined} hint="Nunca compartilhamos seu e-mail." required />`,
    `  const [email, setEmail] = useState('')`,
  ),
  'otp-input': wrap(
    `import { useState } from 'react'\nimport { OtpInput } from './OtpInput'`,
    `      <OtpInput value={code} onValueChange={setCode} onComplete={(c) => console.log('completo', c)} />`,
    `  const [code, setCode] = useState('')`,
  ),
  select: wrap(
    `import { useState } from 'react'\nimport { Select } from './Select'`,
    `      <div className="w-64">
        <Select aria-label="Visibilidade" value={value} onValueChange={setValue} options={[
          { value: 'private', label: 'Privado' },
          { value: 'team', label: 'Equipe' },
          { value: 'public', label: 'Público' },
        ]} />
      </div>`,
    `  const [value, setValue] = useState<string | null>(null)`,
  ),
  combobox: wrap(
    `import { useState } from 'react'\nimport { Combobox } from './Combobox'`,
    `      <div className="w-64">
        <Combobox aria-label="Framework" value={value} onValueChange={setValue}
          options={['React', 'Vue', 'Svelte', 'Solid'].map((l) => ({ value: l.toLowerCase(), label: l }))} />
      </div>`,
    `  const [value, setValue] = useState<string | null>('react')`,
  ),
  checkbox: wrap(
    `import { useState } from 'react'\nimport { Checkbox } from './Checkbox'`,
    `      <Checkbox checked={checked} onCheckedChange={setChecked} label="Receber por e-mail as novidades de cada versão" description="Um e-mail por versão." />`,
    `  const [checked, setChecked] = useState(false)`,
  ),
  'radio-group': wrap(
    `import { useState } from 'react'\nimport { RadioGroup } from './RadioGroup'`,
    `      <RadioGroup className="w-80" label="Plano" variant="cards" value={plan} onValueChange={setPlan} options={[
        { value: 'hobby', label: 'Básico', meta: 'Grátis' },
        { value: 'pro', label: 'Pro', meta: 'R$ 49/mês' },
      ]} />`,
    `  const [plan, setPlan] = useState('pro')`,
  ),
  switch: wrap(
    `import { useState } from 'react'\nimport { Switch } from './Switch'`,
    `      <Switch checked={on} onCheckedChange={setOn} label="Prévias automáticas" description="Gera uma prévia a cada pull request." />`,
    `  const [on, setOn] = useState(true)`,
  ),
  card: wrap(
    `import { Card, CardHeader, CardFooter } from './Card'`,
    `      <Card className="w-80">
        <CardHeader title="thoth-web" description="Produção · publicado há 12 minutos" />
        <CardFooter><span className="text-xs text-fg-subtle">main</span></CardFooter>
      </Card>`,
  ),
  dialog: wrap(
    `import { useState } from 'react'\nimport { Dialog } from './Dialog'`,
    `      <button className="rounded-md bg-primary px-3 py-2 text-sm text-primary-fg" onClick={() => setOpen(true)}>Abrir diálogo</button>
      <Dialog open={open} onOpenChange={setOpen} title="Convidar colega" description="A pessoa vai receber um e-mail."
        footer={<button className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-fg" onClick={() => setOpen(false)}>Concluir</button>}>
        <p className="text-sm text-fg-muted">Conteúdo do diálogo.</p>
      </Dialog>`,
    `  const [open, setOpen] = useState(false)`,
  ),
  drawer: wrap(
    `import { useState } from 'react'\nimport { Drawer } from './Drawer'`,
    `      <button className="rounded-md border border-border px-3 py-2 text-sm" onClick={() => setOpen(true)}>Abrir painel lateral</button>
      <Drawer open={open} onOpenChange={setOpen} title="Filtros"><div className="p-5 text-sm text-fg-muted">Conteúdo do painel</div></Drawer>`,
    `  const [open, setOpen] = useState(false)`,
  ),
  tooltip: wrap(
    `import { HugeiconsIcon } from '@hugeicons/react'\nimport { TextBoldIcon } from '@hugeicons/core-free-icons'\nimport { Tooltip } from './Tooltip'`,
    `      <Tooltip content="Negrito" shortcut="Ctrl B">
        <button aria-label="Negrito" className="grid size-9 place-items-center rounded-md border border-border"><HugeiconsIcon icon={TextBoldIcon} aria-hidden className="size-4" /></button>
      </Tooltip>`,
  ),
  popover: wrap(
    `import { Popover } from './Popover'`,
    `      <Popover label="Configurações" content={(close) => (
        <div className="flex flex-col gap-3 text-sm"><p>Conteúdo do balão</p><button onClick={close} className="self-end text-primary-emphasis">Concluir</button></div>
      )}>
        <button className="rounded-md border border-border px-3 py-2 text-sm">Abrir balão</button>
      </Popover>`,
  ),
  toast: `import { ToastProvider, useToast } from './Toast'

function Demo() {
  const { toast } = useToast()
  return (
    <button className="rounded-md bg-primary px-3 py-2 text-sm text-primary-fg"
      onClick={() => toast({ title: 'Salvo', description: 'Suas alterações já estão no ar.', variant: 'success' })}>
      Mostrar aviso
    </button>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <main className="grid min-h-screen place-items-center p-8"><Demo /></main>
    </ToastProvider>
  )
}
`,
  'data-table': wrap(
    `import { useState } from 'react'\nimport { DataTable } from './DataTable'`,
    `      <DataTable className="w-full max-w-xl" caption="Membros" selectable selected={selected} onSelectedChange={setSelected}
        columns={[{ key: 'name', header: 'Nome', sortable: true }, { key: 'role', header: 'Função', sortable: true }]}
        rows={[{ id: '1', name: 'Ana', role: 'Proprietária' }, { id: '2', name: 'Bruno', role: 'Administrador' }, { id: '3', name: 'Camila', role: 'Editora' }]} />`,
    `  const [selected, setSelected] = useState<string[]>([])`,
  ),
  tabs: wrap(
    `import { useState } from 'react'\nimport { Tabs, TabPanel } from './Tabs'`,
    `      <div className="flex w-96 flex-col gap-4">
        <Tabs aria-label="Visualizações" idBase="v" value={tab} onValueChange={setTab}
          items={[{ id: 'preview', label: 'Prévia' }, { id: 'code', label: 'Código' }]} />
        <TabPanel idBase="v" tabId={tab} active>Painel da aba “{tab}”</TabPanel>
      </div>`,
    `  const [tab, setTab] = useState('preview')`,
  ),
  accordion: wrap(
    `import { Accordion } from './Accordion'`,
    `      <Accordion className="w-96" items={[
        { id: 'a', title: 'Onde os dados ficam guardados?', content: 'No IndexedDB do navegador.' },
        { id: 'b', title: 'Posso exportar os tokens?', content: 'Sim, em CSS ou JSON.' },
      ]} />`,
  ),
  'dropdown-menu': wrap(
    `import { DropdownMenu } from './DropdownMenu'`,
    `      <DropdownMenu items={[
        { label: 'Renomear', onSelect: () => console.log('renomear') },
        { type: 'separator' },
        { label: 'Excluir', destructive: true, onSelect: () => console.log('excluir') },
      ]}>
        <button className="rounded-md border border-border px-3 py-2 text-sm">Ações</button>
      </DropdownMenu>`,
  ),
  'breadcrumbs-pagination': wrap(
    `import { useState } from 'react'\nimport { Breadcrumbs } from './Breadcrumbs'\nimport { Pagination } from './Pagination'`,
    `      <div className="flex flex-col items-center gap-6">
        <Breadcrumbs items={[{ label: 'Projetos', href: '#' }, { label: 'thoth-web', href: '#' }, { label: 'Configurações' }]} />
        <Pagination page={page} pageCount={12} onPageChange={setPage} />
      </div>`,
    `  const [page, setPage] = useState(4)`,
  ),
  spinner: wrap(
    `import { Spinner } from './Spinner'`,
    `      <div className="flex items-center gap-6">
        <Spinner /><Spinner variant="dots" /><Spinner variant="bars" /><Spinner variant="stylus" size="lg" />
      </div>`,
  ),
  progress: wrap(`import { Progress } from './Progress'`, `      <Progress className="w-80" label="Enviando" value={64} showValue />`),
  skeleton: wrap(`import { SkeletonPreset } from './Skeleton'`, `      <div className="w-96"><SkeletonPreset preset="card" /></div>`),
  'empty-state': wrap(
    `import { HugeiconsIcon } from '@hugeicons/react'\nimport { InboxIcon } from '@hugeicons/core-free-icons'\nimport { EmptyState } from './EmptyState'`,
    `      <EmptyState variant="dashed" icon={<HugeiconsIcon icon={InboxIcon} aria-hidden />} title="Nenhuma referência ainda" description="Guarde algo para ver depois." />`,
  ),
  'bar-chart': wrap(
    `import { BarChart } from './BarChart'`,
    `      <div className="w-full max-w-xl">
        <BarChart title="Publicações por dia" data={[{ label: 'Seg', value: 42 }, { label: 'Ter', value: 58 }, { label: 'Qua', value: 51 }, { label: 'Qui', value: 77 }]} />
      </div>`,
  ),
  'line-chart': wrap(
    `import { LineChart } from './LineChart'`,
    `      <div className="w-full max-w-xl">
        <LineChart title="Visitas" labels={['Jan', 'Fev', 'Mar', 'Abr', 'Mai']} series={[{ name: 'Visitas', values: [320, 410, 380, 520, 610] }]} />
      </div>`,
  ),
  'status-badge': wrap(
    `import { StatusBadge } from './StatusBadge'`,
    `      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge tone="success" dot="pulse">No ar</StatusBadge>
        <StatusBadge tone="warning" dot>Aguardando revisão</StatusBadge>
        <StatusBadge tone="error" appearance="solid">Falhou</StatusBadge>
        <StatusBadge tone="neutral" appearance="outline">Rascunho</StatusBadge>
      </div>`,
  ),
  avatar: wrap(
    `import { Avatar, AvatarStack } from './Avatar'`,
    `      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-3">
          <Avatar name="Ana Souza" src="/fotos/pessoas/ana.webp" status="online" size="lg" />
          <Avatar name="Rafael Lima" src="/fotos/pessoas/rafael.webp" status="away" size="lg" />
          {/* Uma imagem que não carrega: o avatar mostra as iniciais no lugar. */}
          <Avatar name="Imagem Quebrada" src="data:image/png;base64,AAAA" status="busy" size="lg" />
        </div>
        <AvatarStack people={[
          { name: 'Ana Souza', src: '/fotos/pessoas/ana.webp' },
          { name: 'Rafael Lima', src: '/fotos/pessoas/rafael.webp' },
          { name: 'Beatriz Santos', src: '/fotos/pessoas/beatriz.webp' },
          { name: 'Carlos Pereira', src: '/fotos/pessoas/carlos.webp' },
          { name: 'Juliana Ribeiro', src: '/fotos/pessoas/eduarda.webp' },
          { name: 'Marcos Oliveira' },
        ]} max={4} label="6 colaboradores" />
      </div>`,
  ),
  alert: wrap(
    `import { useState } from 'react'\nimport { Alert } from './Alert'`,
    `      <div className="flex w-full max-w-xl flex-col gap-3">
        {open && (
          <Alert tone="warning" title="Seu plano será renovado em 3 dias" onDismiss={() => setOpen(false)}
            actions={<button className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-fg">Atualizar cartão</button>}>
            O cartão com final 4242 vence este mês.
          </Alert>
        )}
        <Alert tone="error" compact title="Não foi possível atualizar. Mostrando os dados das 10:42." />
        <Alert tone="success" appearance="accent" title="Domínio verificado">thoth.dev agora aponta para este espaço de trabalho.</Alert>
      </div>`,
    `  const [open, setOpen] = useState(true)`,
  ),
  'segmented-control': wrap(
    `import { useState } from 'react'\nimport { SegmentedControl } from './SegmentedControl'`,
    `      <div className="flex flex-col items-center gap-3">
        <SegmentedControl label="Período" value={period} onValueChange={setPeriod}
          options={[{ value: '7d', label: '7 dias' }, { value: '30d', label: '30 dias' }, { value: '90d', label: '90 dias' }]} />
        <p className="text-sm opacity-70">Período escolhido: {period}</p>
      </div>`,
    `  const [period, setPeriod] = useState('30d')`,
  ),
  stepper: wrap(
    `import { useState } from 'react'\nimport { Stepper } from './Stepper'`,
    `      <div className="flex w-full max-w-2xl flex-col gap-6">
        <Stepper current={step} onStepClick={setStep}
          steps={[{ title: 'Conta', description: 'Nome e e-mail' }, { title: 'Espaço de trabalho', description: 'Equipe e endereço' }, { title: 'Revisão', description: 'Confirme e comece' }]} />
        <div className="flex justify-end gap-2">
          <button className="rounded-md px-3 py-1.5 text-sm" onClick={() => setStep(Math.max(0, step - 1))}>Voltar</button>
          <button className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-fg" onClick={() => setStep(Math.min(3, step + 1))}>Avançar</button>
        </div>
      </div>`,
    `  const [step, setStep] = useState(1)`,
  ),
  'stat-card': wrap(
    `import { StatCard } from './StatCard'`,
    `      <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-3">
        <StatCard label="Receita" value="R$ 48.320" delta={{ value: 12.4, label: 'vs. mês anterior' }} series={[12, 14, 13, 17, 16, 19, 21, 24, 27]} />
        <StatCard label="Cancelamentos" value="2,1%" tone="success" delta={{ value: -0.8, goodWhen: 'down', label: 'vs. mês anterior' }} series={[30, 28, 27, 25, 22, 21, 19, 18]} />
        <StatCard label="Pagamentos recusados" value="37" tone="error" delta={{ value: 18, goodWhen: 'down', label: 'vs. mês anterior' }} series={[8, 9, 12, 11, 15, 18, 21]} />
      </div>`,
  ),
  confirm: wrap(
    `import { useState } from 'react'\nimport { ConfirmProvider, useConfirm } from './Confirm'\n\nfunction DeleteButton() {\n  const { confirm } = useConfirm()\n  const [result, setResult] = useState('')\n  return (\n    <div className="flex flex-col items-center gap-3">\n      <button className="rounded-md border border-error/30 bg-error/12 px-3 py-1.5 text-sm text-error" onClick={async () => {\n        const ok = await confirm({ title: 'Excluir projeto?', description: 'Essa ação não pode ser desfeita.', confirmLabel: 'Excluir', tone: 'danger',\n          onConfirm: () => new Promise((r) => setTimeout(r, 1000)) })\n        setResult(ok ? 'Excluído' : 'Cancelado')\n      }}>Excluir projeto</button>\n      <p className="text-sm opacity-70">{result}</p>\n    </div>\n  )\n}`,
    `      <ConfirmProvider>
        <DeleteButton />
      </ConfirmProvider>`,
  ),
  'save-bar': wrap(
    `import { useState } from 'react'\nimport { SaveBar } from './SaveBar'\nimport { useDirty } from './use-dirty'`,
    `      <div className="w-full max-w-md rounded-xl border p-5">
        <label className="flex flex-col gap-1.5 text-sm">Nome de exibição
          <input className="rounded-md border px-3 py-2" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
        </label>
        <SaveBar open={dirty} changes={changed.length} saving={saving} onDiscard={() => setValues(baseline)}
          onSave={() => { setSaving(true); setTimeout(() => { setSaving(false); commit() }, 800) }} />
      </div>`,
    `  const [values, setValues] = useState({ name: 'Ana Souza' })\n  const { dirty, changed, baseline, commit } = useDirty(values)\n  const [saving, setSaving] = useState(false)`,
  ),
  'date-picker': wrap(
    `import { useState } from 'react'\nimport { DatePicker } from './DatePicker'\nimport type { DateRange } from './Calendar'`,
    `      <div className="flex w-72 flex-col gap-4">
        <DatePicker label="Data de entrega" value={date} onChange={setDate} />
        <DatePicker mode="range" label="Período do relatório" value={range} onChange={setRange} />
      </div>`,
    `  const [date, setDate] = useState<Date | null>(null)\n  const [range, setRange] = useState<DateRange | null>(null)`,
  ),
  'number-field': wrap(
    `import { useState } from 'react'\nimport { NumberField } from './NumberField'`,
    `      <NumberField className="w-56" label="Licenças" value={seats} onValueChange={setSeats} min={1} max={50} suffix="licenças" />`,
    `  const [seats, setSeats] = useState(5)`,
  ),
  slider: wrap(
    `import { useState } from 'react'\nimport { Slider } from './Slider'`,
    `      <Slider className="w-72" label="Volume" value={v} onValueChange={setV} format={(n) => n + '%'} />`,
    `  const [v, setV] = useState(40)`,
  ),
  'password-field': wrap(
    `import { useState } from 'react'\nimport { PasswordField } from './PasswordField'`,
    `      <PasswordField className="w-72" value={pw} onValueChange={setPw} />`,
    `  const [pw, setPw] = useState('')`,
  ),
  'money-input': wrap(
    `import { useState } from 'react'\nimport { MoneyInput } from './MoneyInput'`,
    `      <MoneyInput className="w-80" label="Valor do saque" cents={cents} onCentsChange={setCents} min={1000} max={248000} fee={50} />`,
    `  const [cents, setCents] = useState(15000)`,
  ),
  'choice-cards': wrap(
    `import { useState } from 'react'\nimport { ChoiceCards } from './ChoiceCards'`,
    `      <ChoiceCards className="w-full max-w-2xl" label="Plano" value={plan} onValueChange={setPlan} columns={3} options={[
        { value: 'starter', title: 'Inicial', description: 'Para uma pessoa.' },
        { value: 'team', title: 'Equipe', description: 'Projetos compartilhados.', badge: 'Mais escolhido' },
        { value: 'scale', title: 'Empresa', description: 'SSO e SLA.', disabledReason: 'Fale com a equipe de vendas.' },
      ]} />`,
    `  const [plan, setPlan] = useState('team')`,
  ),
  'theme-picker': wrap(
    `import { useState } from 'react'\nimport { ThemePicker } from './ThemePicker'`,
    `      <div className="flex w-full max-w-2xl flex-col gap-3">
        <ThemePicker label="Aparência do painel" value={tema} onValueChange={setTema} options={[
          { value: 'dark', label: 'Escuro', theme: 'dark', description: 'Fundo carvão, limão na ação.' },
          { value: 'light', label: 'Claro', theme: 'light', description: 'Fundo de papel.' },
          { value: 'system', label: 'Do sistema', theme: 'system', description: 'Segue o aparelho.' },
          { value: 'graphite', label: 'Grafite', description: 'Neutro, com um só acento.', colors: { background: '#141413', sidebar: '#1A1A19', card: '#20201F', line: '#4A4A47', text: '#F2F1EC', muted: '#A8A7A0', accent: '#8FA7FF', select: '#F2F1EC' } },
        ]} />
        <p className="text-sm opacity-70">Escolhido: {tema}</p>
      </div>`,
    `  const [tema, setTema] = useState('dark')`,
  ),
  'tag-input': wrap(
    `import { useState } from 'react'\nimport { TagInput } from './TagInput'`,
    `      <div className="w-80 pb-40"><TagInput label="Assuntos" value={tags} onValueChange={setTags} options={['design', 'movimento', 'tokens', 'pesquisa'].map((t) => ({ value: t, label: t }))} /></div>`,
    `  const [tags, setTags] = useState(['movimento'])`,
  ),
  dropzone: wrap(
    `import { Dropzone } from './Dropzone'`,
    `      <Dropzone className="w-96" accept="image/*" maxSize={5e6} onFiles={(ok, rejected) => console.log('aceitos', ok.map((f) => f.name), 'recusados', rejected)} hint="Imagens de até 5 MB" />`,
  ),
  'toggle-group': wrap(
    `import { useState } from 'react'\nimport { ToggleGroup, Toolbar } from './ToggleGroup'`,
    `      <Toolbar label="Formatação">
        <ToggleGroup type="multiple" label="Estilo" value={marks} onValueChange={setMarks}
          items={[{ value: 'b', label: 'Negrito' }, { value: 'i', label: 'Itálico' }, { value: 'u', label: 'Sublinhado' }]} />
      </Toolbar>`,
    `  const [marks, setMarks] = useState(['b'])`,
  ),
  'context-menu': wrap(
    `import { ContextMenu } from './ContextMenu'`,
    `      <ContextMenu label="Arquivo: relatorio.pdf" items={[
        { label: 'Renomear', onSelect: () => console.log('renomear') },
        { type: 'separator' },
        { label: 'Excluir', destructive: true, onSelect: () => console.log('excluir') },
      ]}>
        <div className="rounded-xl border border-dashed p-10 text-sm">Clique aqui com o botão direito (ou Shift+F10)</div>
      </ContextMenu>`,
  ),
  'hover-card': wrap(
    `import { HoverCard } from './HoverCard'`,
    `      <p>Revisado por <HoverCard content={<div><b>Rafael Lima</b><p>Engenheiro sênior</p></div>}><a href="#">@rafael</a></HoverCard>.</p>`,
  ),
  'guided-tour': wrap(
    `import { useState } from 'react'\nimport { Tour } from './Tour'`,
    `      <div className="flex flex-col items-center gap-4">
        <span id="step-a" className="rounded-md border px-3 py-2">Buscar</span>
        <span id="step-b" className="rounded-md bg-primary px-3 py-2 text-primary-fg">Novo projeto</span>
        <button onClick={() => setOpen(true)}>Iniciar tour</button>
        <Tour open={open} onClose={() => setOpen(false)} steps={[
          { target: '#step-a', title: 'Encontre o que precisar', body: 'Busque pelo nome ou por uma etiqueta.' },
          { target: '#step-b', title: 'Comece um projeto', body: 'Do zero ou a partir de um modelo.' },
        ]} />
      </div>`,
    `  const [open, setOpen] = useState(false)`,
  ),
  timeline: wrap(
    `import { Timeline } from './Timeline'`,
    `      <Timeline className="w-80" label="Publicação" variant="progress" events={[
        { id: '1', title: 'Compilação', state: 'done', time: '14:02' },
        { id: '2', title: 'Testes', state: 'current', time: '14:03' },
        { id: '3', title: 'Publicação', state: 'upcoming' },
      ]} />`,
  ),
  'banner-queue': wrap(
    `import { BannerQueue } from './BannerQueue'`,
    `      <div className="flex w-full max-w-2xl flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="text-sm opacity-70">Fila com setas</p>
          <BannerQueue banners={[
            { id: 'a', tone: 'critical', message: 'O pagamento falhou. Atualize seu cartão.' },
            { id: 'b', tone: 'info', message: 'Novidade: exportação em CSV.', dismissible: true },
          ]} onDismiss={(id) => console.log('fechar', id)} />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm opacity-70">Troca automática: pare o mouse sobre a faixa para pausar</p>
          <BannerQueue autoRotate minSeconds={4} banners={[
            { id: 'c', tone: 'warning', message: 'Você está usando 9 das 10 vagas do seu plano.' },
            { id: 'd', tone: 'maintenance', message: 'Manutenção no domingo, das 2h às 3h. As publicações ficam pausadas.' },
            { id: 'e', tone: 'info', message: 'Novidade: exportação em CSV.' },
          ]} />
        </div>
      </div>`,
  ),
}

/** Every runnable App.tsx, by component id: the original set plus the new batches. */
export const sandboxApps: Record<string, string> = { ...baseApps, ...extraFormsSandbox, ...extraStructureSandbox, ...extraVisualSandbox, ...extra21stSandbox }
