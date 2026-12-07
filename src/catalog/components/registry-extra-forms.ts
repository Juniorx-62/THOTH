import type { ComponentDefinition } from '../types'
import { maskInputDefinition } from './mask-input/definition'
import { ratingDefinition } from './rating/definition'
import { checkboxGroupDefinition } from './checkbox-group/definition'
import { inputGroupDefinition } from './input-group/definition'
import { buttonGroupDefinition, splitButtonDefinition } from './button-group/definition'
import { editableDefinition } from './editable/definition'
import { colorPickerDefinition } from './color-picker/definition'
import { timeFieldDefinition } from './time-field/definition'
import { contextMeterDefinition } from './context-meter/definition'
import { timeScrubberDefinition } from './time-scrubber/definition'
import { labelInputDefinition } from './label-input/definition'
import { stepPlayerDefinition } from './step-player/definition'
import { signaturePadDefinition } from './signature-pad/definition'
import { aspectFrameDefinition } from './aspect-frame/definition'
import { checklistDefinition } from './checklist/definition'
import { voiceNoteDefinition } from './voice-note/definition'
import { pullToRefreshDefinition } from './pull-to-refresh/definition'
import { huddleBarDefinition } from './huddle-bar/definition'
import { generateButtonDefinition } from './generate-button/definition'
import { meshGradientDefinition } from './mesh-gradient/definition'
import { softSurfaceDefinition } from './soft-surface/definition'
import { volumeControlDefinition } from './volume-control/definition'
import { dragBallDefinition } from './drag-ball/definition'
import { assetSwapDefinition } from './asset-swap/definition'
import { foldingBillDefinition } from './folding-bill/definition'
import { actionNodeDefinition } from './action-node/definition'
import { taskStackDefinition } from './task-stack/definition'
import { speedDialDefinition } from './speed-dial/definition'
import { slideConfirmDefinition } from './slide-confirm/definition'
import { emojiReactionsDefinition } from './emoji-reactions/definition'
import { phoneFieldDefinition } from './phone-field/definition'
import { filterBarDefinition } from './filter-bar/definition'

/**
 * New components (batch "forms"). Each one lives in its own folder,
 * src/catalog/components/<id>/, like the rest of the library.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const extraForms: ComponentDefinition<any>[] = [
  maskInputDefinition,
  inputGroupDefinition,
  editableDefinition,
  ratingDefinition,
  colorPickerDefinition,
  timeFieldDefinition,
  checkboxGroupDefinition,
  buttonGroupDefinition,
  splitButtonDefinition,
  contextMeterDefinition,
  timeScrubberDefinition,
  labelInputDefinition,
  stepPlayerDefinition,
  signaturePadDefinition,
  aspectFrameDefinition,
  checklistDefinition,
  voiceNoteDefinition,
  pullToRefreshDefinition,
  huddleBarDefinition,
  generateButtonDefinition,
  meshGradientDefinition,
  softSurfaceDefinition,
  volumeControlDefinition,
  dragBallDefinition,
  assetSwapDefinition,
  foldingBillDefinition,
  actionNodeDefinition,
  taskStackDefinition,
  speedDialDefinition,
  slideConfirmDefinition,
  emojiReactionsDefinition,
  phoneFieldDefinition,
  filterBarDefinition,
]

/** Same shape as sandbox-apps.ts: imports, JSX body and optional hooks inside App(). */
const wrap = (imports: string, body: string, hooks = '') => `${imports}

export default function App() {${hooks ? `\n${hooks}\n` : ''}
  return (
    <main className="grid min-h-screen place-items-center p-8">
${body}
    </main>
  )
}
`

/** Runnable App.tsx per component id for "Abrir no editor de código" (optional). */
export const extraFormsSandbox: Record<string, string> = {
  'phone-field': wrap(
    `import { useState } from 'react'
import { PhoneField, type PhoneValueDetails } from './PhoneField'`,
    `      <form className="flex w-full max-w-sm flex-col gap-3" onSubmit={(e) => { e.preventDefault(); console.log('enviar', telefone) }}>
        <PhoneField label="Celular" hint="Usamos só para confirmar o pedido por SMS." name="telefone" required
          value={telefone} onValueChange={(valor, d) => { setTelefone(valor); setDetalhes(d) }}
          onBlur={() => setSaiu(true)}
          error={saiu && telefone !== '' && detalhes !== null && !detalhes.valid ? 'Número incompleto. Confira o DDD e todos os dígitos.' : undefined} />
        <p className="text-sm opacity-70">Valor entregue: {telefone || '(vazio)'}</p>
        <button type="submit" className="h-10 rounded-md border px-4 text-sm font-medium">Continuar</button>
      </form>`,
    `  const [telefone, setTelefone] = useState<string>('')\n  const [detalhes, setDetalhes] = useState<PhoneValueDetails | null>(null)\n  const [saiu, setSaiu] = useState<boolean>(false)`,
  ),
  'filter-bar': wrap(
    `import { useState } from 'react'
import { FilterBar, type FilterFacet, type FilterValue } from './FilterBar'

interface Pedido {
  id: string
  cliente: string
  status: 'paid' | 'pending' | 'canceled'
  pagamento: 'pix' | 'card' | 'boleto'
}

const pedidos: Pedido[] = [
  { id: '4821', cliente: 'Ana Souza', status: 'paid', pagamento: 'pix' },
  { id: '4820', cliente: 'Rafael Lima', status: 'pending', pagamento: 'boleto' },
  { id: '4819', cliente: 'Camila Rocha', status: 'paid', pagamento: 'card' },
  { id: '4818', cliente: 'Diego Martins', status: 'canceled', pagamento: 'card' },
  { id: '4817', cliente: 'Juliana Prado', status: 'paid', pagamento: 'pix' },
]

const passa = (p: Pedido, f: FilterValue, busca: string) =>
  p.cliente.toLowerCase().includes(busca.trim().toLowerCase()) &&
  (!f.status?.length || f.status.includes(p.status)) &&
  (!f.pagamento?.length || f.pagamento.includes(p.pagamento))`,
    `      <div className="flex w-full max-w-xl flex-col gap-3">
        <FilterBar facets={facets} value={filtros} onValueChange={setFiltros} search={busca} onSearchChange={setBusca}
          searchPlaceholder="Buscar cliente" resultCount={resultados.length} />
        <ul className="divide-y rounded-xl border text-sm">
          {resultados.map((p) => <li key={p.id} className="px-3 py-2">#{p.id} · {p.cliente}</li>)}
          {resultados.length === 0 && <li className="px-3 py-6 text-center opacity-70">Nenhum pedido com esses filtros.</li>}
        </ul>
      </div>`,
    `  const [filtros, setFiltros] = useState<FilterValue>({})
  const [busca, setBusca] = useState<string>('')
  const resultados = pedidos.filter((p) => passa(p, filtros, busca))
  const conta = (campo: 'status' | 'pagamento', valor: string) => pedidos.filter((p) => passa(p, { ...filtros, [campo]: [] }, busca) && p[campo] === valor).length
  const facets: FilterFacet[] = [
    { id: 'status', label: 'Status', options: [
      { value: 'paid', label: 'Pago', count: conta('status', 'paid') },
      { value: 'pending', label: 'Pendente', count: conta('status', 'pending') },
      { value: 'canceled', label: 'Cancelado', count: conta('status', 'canceled') },
    ] },
    { id: 'pagamento', label: 'Pagamento', options: [
      { value: 'pix', label: 'Pix', count: conta('pagamento', 'pix') },
      { value: 'card', label: 'Cartão', count: conta('pagamento', 'card') },
      { value: 'boleto', label: 'Boleto', count: conta('pagamento', 'boleto') },
    ] },
  ]`,
  ),
  'mask-input': wrap(
    `import { useState } from 'react'\nimport { MaskInput } from './MaskInput'`,
    `      <div className="flex w-80 flex-col gap-4">
        <MaskInput label="CPF" mask="cpf" value={cpf} onValueChange={(semMascara) => setCpf(semMascara)} validate />
        <MaskInput label="Celular ou telefone fixo" mask="phone" value={phone} onValueChange={(semMascara) => setPhone(semMascara)} />
        <MaskInput label="CEP" mask="cep" value={cep} onValueChange={(semMascara) => setCep(semMascara)} onComplete={(c) => console.log('buscar endereço do CEP', c)} />
        <p className="text-sm opacity-70">Valores sem máscara: {[cpf, phone, cep].filter(Boolean).join(' · ') || '(vazio)'}</p>
      </div>`,
    `  const [cpf, setCpf] = useState('')\n  const [phone, setPhone] = useState('')\n  const [cep, setCep] = useState('')`,
  ),
  'context-meter': wrap(
    `import { ContextMeter } from './ContextMeter'`,
    `      <div className="w-full max-w-sm">
        <ContextMeter label="Contexto da conversa" used={64000} total={200000} unit="tokens" />
      </div>`,
    ``,
  ),
  'time-scrubber': wrap(
    `import { useState } from 'react'
import { TimeScrubber } from './TimeScrubber'`,
    `      <div className="w-full max-w-sm">
        <TimeScrubber label="Posição do áudio" value={posicao} duration={214} onValueChange={setPosicao} />
      </div>`,
    `  const [posicao, setPosicao] = useState<number>(75)`,
  ),
  'label-input': wrap(
    `import { useState } from 'react'
import { LabelInput } from './LabelInput'`,
    `      <div className="w-full max-w-sm">
        <LabelInput label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} hint="Usamos só para enviar o recibo." />
      </div>`,
    `  const [email, setEmail] = useState<string>('')`,
  ),
  'step-player': wrap(
    `import { useState } from 'react'
import { StepPlayer } from './StepPlayer'`,
    `      <div className="w-full max-w-md">
        <StepPlayer steps={passos} index={passo} onIndexChange={setPasso} playing={tocando} onPlayingChange={setTocando} />
      </div>`,
    `  const passos = [{ title: 'Conta', description: 'Crie o acesso.' }, { title: 'Equipe' }, { title: 'Publicar' }]
  const [passo, setPasso] = useState<number>(0)
  const [tocando, setTocando] = useState<boolean>(false)`,
  ),
  'signature-pad': wrap(
    `import { useState } from 'react'
import { SignaturePad } from './SignaturePad'`,
    `      <div className="w-full max-w-sm">
        <SignaturePad onChange={setAssinatura} />
        <p className="mt-2 text-xs">{assinatura ? 'Assinatura pronta.' : 'Nenhuma assinatura ainda.'}</p>
      </div>`,
    `  const [assinatura, setAssinatura] = useState<string | null>(null)`,
  ),
  'aspect-frame': wrap(
    `import { AspectFrame } from './AspectFrame'`,
    `      <div className="w-full max-w-sm">
        <AspectFrame ratio="16:9" caption="16:9">
          <div className="size-full bg-primary/20" />
        </AspectFrame>
      </div>`,
    ``,
  ),
  'checklist': wrap(
    `import { useState } from 'react'
import { Checklist } from './Checklist'`,
    `      <div className="w-full max-w-sm">
        <Checklist
          title="Primeiros passos"
          items={itens}
          onToggle={(id) => setItens((l) => l.map((i) => (i.id === id ? { ...i, done: !i.done } : i)))}
        />
      </div>`,
    `  const [itens, setItens] = useState([
    { id: 'a', label: 'Confirmar o e-mail', done: true },
    { id: 'b', label: 'Adicionar a equipe', done: false },
    { id: 'c', label: 'Publicar o site', done: false },
  ])`,
  ),
  'voice-note': wrap(
    `import { useState } from 'react'
import { VoiceNote } from './VoiceNote'`,
    `      <div className="w-full max-w-sm">
        <VoiceNote label="mensagem de voz de Ana" waveform={onda} duration={24} position={posicao} playing={tocando} onPlayingChange={setTocando} onSeek={setPosicao} />
      </div>`,
    `  const onda = Array.from({ length: 40 }, (_, i) => 0.25 + 0.75 * Math.abs(Math.sin(i * 0.9)))
  const [posicao, setPosicao] = useState<number>(0)
  const [tocando, setTocando] = useState<boolean>(false)`,
  ),
  'pull-to-refresh': wrap(
    `import { PullToRefresh } from './PullToRefresh'`,
    `      <div className="w-full max-w-sm">
        <PullToRefresh onRefresh={() => new Promise<void>((ok) => setTimeout(ok, 1000))}>
          <ul>
            <li className="border-b px-4 py-3 text-sm">Entrega 4821 saiu para a rota</li>
            <li className="px-4 py-3 text-sm">Pagamento de #3310 confirmado</li>
          </ul>
        </PullToRefresh>
      </div>`,
    ``,
  ),
  'huddle-bar': wrap(
    `import { useState } from 'react'
import { HuddleBar } from './HuddleBar'`,
    `      <div className="w-full max-w-md">
        <HuddleBar title="Revisão do lançamento" participants={pessoas} muted={mudo} onMutedChange={setMudo} onLeave={() => console.log('saiu da chamada')} />
      </div>`,
    `  const pessoas = [{ id: '1', name: 'Ana Souza', speaking: true }, { id: '2', name: 'Bruno Lima' }, { id: '3', name: 'Carla Dias' }]
  const [mudo, setMudo] = useState<boolean>(false)`,
  ),
  'generate-button': wrap(
    `import { useEffect, useState } from 'react'
import { GenerateButton, type GenerateStatus } from './GenerateButton'`,
    `      <GenerateButton status={estado} onGenerate={() => setEstado('generating')} onCancel={() => setEstado('idle')} />`,
    `  const [estado, setEstado] = useState<GenerateStatus>('idle')
  useEffect(() => {
    if (estado !== 'generating') return
    const t = setTimeout(() => setEstado('done'), 2500)
    return () => clearTimeout(t)
  }, [estado])`,
  ),
  'mesh-gradient': wrap(
    `import { MeshGradient } from './MeshGradient'`,
    `      <div className="w-full max-w-md">
        <MeshGradient>
          <p className="rounded-xl bg-surface/80 px-4 py-2 text-sm font-medium backdrop-blur">Seu produto, em foco</p>
        </MeshGradient>
      </div>`,
    ``,
  ),
  'soft-surface': wrap(
    `import { SoftSurface } from './SoftSurface'`,
    `      <div className="w-full max-w-xs rounded-2xl bg-background p-6">
        <SoftSurface>
          <p className="text-sm font-semibold">Volume</p>
          <p className="mt-1 text-sm">Superfície suave com contorno visível</p>
        </SoftSurface>
      </div>`,
    ``,
  ),
  'volume-control': wrap(
    `import { useState } from 'react'
import { VolumeControl } from './VolumeControl'`,
    `      <div className="w-full max-w-sm">
        <VolumeControl label="Volume do player" value={volume} onValueChange={setVolume} muted={mudo} onMutedChange={setMudo} />
      </div>`,
    `  const [volume, setVolume] = useState<number>(60)
  const [mudo, setMudo] = useState<boolean>(false)`,
  ),
  'drag-ball': wrap(
    `import { useState } from 'react'
import { DragBall, type Corner } from './DragBall'`,
    `      <div className="h-56 w-full max-w-sm">
        <DragBall label="Assistente" corner={canto} onCornerChange={setCanto} />
      </div>`,
    `  const [canto, setCanto] = useState<Corner>('bottom-right')`,
  ),
  'asset-swap': wrap(
    `import { useState } from 'react'
import { AssetSwap } from './AssetSwap'`,
    `      <div className="w-full max-w-sm">
        <AssetSwap options={moedas} from={par.from} to={par.to} onChange={setPar} />
      </div>`,
    `  const moedas = [{ id: 'BRL', name: 'Real (BRL)' }, { id: 'USD', name: 'Dólar (USD)' }, { id: 'EUR', name: 'Euro (EUR)' }]
  const [par, setPar] = useState<{ from: string; to: string }>({ from: 'BRL', to: 'USD' })`,
  ),
  'folding-bill': wrap(
    `import { useState } from 'react'
import { FoldingBill } from './FoldingBill'`,
    `      <div className="w-full max-w-sm">
        <FoldingBill title="Jantar de sexta" lines={itens} open={aberta} onOpenChange={setAberta} />
      </div>`,
    `  const itens = [{ label: 'Risoto de cogumelos', cents: 5800 }, { label: 'Salada da casa', cents: 2900 }, { label: 'Suco de laranja (2)', cents: 2400 }]
  const [aberta, setAberta] = useState<boolean>(false)`,
  ),
  'action-node': wrap(
    `import { useState } from 'react'
import { ActionNode } from './ActionNode'`,
    `      <div className="flex w-full max-w-sm flex-col gap-6">
        <ActionNode title="Novo pedido pago" description="Quando o pagamento for aprovado" status="done" selected={selecionado} onSelect={() => setSelecionado(true)} connectors={{ bottom: true }} />
        <ActionNode title="Enviar recibo" description="E-mail ao cliente" status="running" enabled={ligado} onEnabledChange={setLigado} connectors={{ top: true }} />
      </div>`,
    `  const [selecionado, setSelecionado] = useState<boolean>(false)
  const [ligado, setLigado] = useState<boolean>(true)`,
  ),
  'task-stack': wrap(
    `import { useState } from 'react'
import { TaskStack } from './TaskStack'`,
    `      <div className="w-full max-w-sm">
        <TaskStack
          title="Para hoje"
          tasks={tarefas}
          onToggle={(id) => setTarefas((l) => l.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))}
          expanded={aberta}
          onExpandedChange={setAberta}
        />
      </div>`,
    `  const [tarefas, setTarefas] = useState([
    { id: 'a', label: 'Responder o orçamento', done: false },
    { id: 'b', label: 'Revisar o contrato', done: false },
    { id: 'c', label: 'Atualizar a tabela de preços', done: false },
  ])
  const [aberta, setAberta] = useState<boolean>(false)`,
  ),
  'speed-dial': wrap(
    `import { SpeedDial } from './SpeedDial'`,
    `      <div className="relative flex h-64 w-full max-w-sm items-end justify-end p-4">
        <SpeedDial actions={acoes} onAction={(id) => console.log('ação', id)} />
      </div>`,
    `  const acoes = [{ id: 'doc', label: 'Novo documento' }, { id: 'folder', label: 'Nova pasta' }, { id: 'upload', label: 'Enviar arquivo' }]`,
  ),
  'slide-confirm': wrap(
    `import { useState } from 'react'
import { SlideConfirm } from './SlideConfirm'`,
    `      <div className="w-full max-w-sm">
        <SlideConfirm label="Deslize para pagar" doneLabel="Pagamento enviado" confirmed={pago} onConfirm={() => setPago(true)} />
      </div>`,
    `  const [pago, setPago] = useState<boolean>(false)`,
  ),
  'emoji-reactions': wrap(
    `import { useState } from 'react'
import { EmojiReactions, type Reaction } from './EmojiReactions'`,
    `      <div className="w-full max-w-sm">
        <EmojiReactions
          reactions={reacoes}
          palette={[{ emoji: '🎉', name: 'Festa' }, { emoji: '❤️', name: 'Coração' }]}
          onToggle={(emoji) =>
            setReacoes((lista) =>
              lista.map((r) => (r.emoji === emoji ? { ...r, count: r.count + (r.mine ? -1 : 1), mine: !r.mine } : r)),
            )
          }
        />
      </div>`,
    `  const [reacoes, setReacoes] = useState<Reaction[]>([{ emoji: '👍', name: 'Joinha', count: 12, mine: true }])`,
  ),
  rating: wrap(
    `import { useState } from 'react'\nimport { Rating } from './Rating'`,
    `      <div className="flex flex-col gap-6">
        <Rating label="Como foi a sua entrega?" showLabel value={nota} onValueChange={setNota} clearable
          labels={['Péssima', 'Ruim', 'Regular', 'Boa', 'Ótima']} />
        <Rating label="Nota média da loja" showLabel value={4.3} readOnly showValue size="sm" />
      </div>`,
    `  const [nota, setNota] = useState(0)`,
  ),
  'checkbox-group': wrap(
    `import { useState } from 'react'\nimport { CheckboxGroup } from './CheckboxGroup'`,
    `      <CheckboxGroup className="w-80" label="Quais e-mails você quer receber?" selectAll value={emails} onValueChange={setEmails}
        options={[
          { value: 'pedidos', label: 'Pedidos e entregas', description: 'Confirmação, envio e entrega.' },
          { value: 'ofertas', label: 'Ofertas e promoções', description: 'No máximo um por semana.' },
          { value: 'novidades', label: 'Novidades do aplicativo' },
        ]} />`,
    `  const [emails, setEmails] = useState<string[]>(['pedidos'])`,
  ),
  'input-group': wrap(
    `import { useState } from 'react'\nimport { HugeiconsIcon } from '@hugeicons/react'\nimport { Search01Icon } from '@hugeicons/core-free-icons'\nimport { InputCopyButton, InputGroup, InputGroupButton } from './InputGroup'`,
    `      <div className="flex w-96 max-w-full flex-col gap-5">
        <InputGroup label="Endereço da loja" prefix="https://" suffix=".com.br" value={slug} onChange={(e) => setSlug(e.target.value)} />
        <InputGroup label="Orçamento mensal" prefix="R$" suffix="por mês" inputMode="decimal" placeholder="0,00" />
        <InputGroup label="Buscar pedidos" hideLabel type="search" placeholder="Número do pedido" startIcon={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
          endAction={<InputGroupButton variant="primary" label="Buscar" onClick={() => console.log('buscar')} />} />
        <InputGroup label="Link de convite" readOnly value={link} endAction={<InputCopyButton value={link} label="Copiar link" />} />
      </div>`,
    `  const [slug, setSlug] = useState('minha-loja')\n  const link = 'https://thoth.app/convite/7KQ2-M9XA'`,
  ),
  'button-group': wrap(
    `import { useState } from 'react'\nimport { HugeiconsIcon } from '@hugeicons/react'\nimport { ArchiveIcon, ArrowLeft01Icon, ArrowRight01Icon, Copy01Icon, PencilEdit01Icon } from '@hugeicons/core-free-icons'\nimport { ButtonGroup, ButtonGroupItem } from './ButtonGroup'`,
    `      <div className="flex flex-col items-center gap-6">
        <ButtonGroup label="Navegar pelo calendário">
          <ButtonGroupItem icon={<HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />} onClick={() => setMes((m) => m - 1)}>Anterior</ButtonGroupItem>
          <ButtonGroupItem onClick={() => setMes(0)}>Hoje</ButtonGroupItem>
          <ButtonGroupItem endIcon={<HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />} onClick={() => setMes((m) => m + 1)}>Próximo</ButtonGroupItem>
        </ButtonGroup>
        <p className="text-sm opacity-70">Meses a partir de hoje: {mes}</p>
        <ButtonGroup label="Ações do arquivo" orientation="vertical" variant="secondary">
          <ButtonGroupItem icon={<HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />}>Editar</ButtonGroupItem>
          <ButtonGroupItem icon={<HugeiconsIcon icon={Copy01Icon} aria-hidden />}>Duplicar</ButtonGroupItem>
          <ButtonGroupItem icon={<HugeiconsIcon icon={ArchiveIcon} aria-hidden />}>Arquivar</ButtonGroupItem>
        </ButtonGroup>
      </div>`,
    `  const [mes, setMes] = useState(0)`,
  ),
  'split-button': wrap(
    `import { useState } from 'react'\nimport { HugeiconsIcon } from '@hugeicons/react'\nimport { CalendarClockIcon, Delete02Icon, File02Icon, SentIcon } from '@hugeicons/core-free-icons'\nimport { SplitButton } from './SplitButton'`,
    `      <div className="flex flex-col items-center gap-3">
        <SplitButton label="Publicar" icon={<HugeiconsIcon icon={SentIcon} aria-hidden />} onClick={() => setUltima('Publicado agora')} menuLabel="Mais opções de publicação"
          actions={[
            { label: 'Agendar publicação', icon: <HugeiconsIcon icon={CalendarClockIcon} aria-hidden />, description: 'Escolha o dia e a hora', onSelect: () => setUltima('Agendado') },
            { label: 'Salvar como rascunho', icon: <HugeiconsIcon icon={File02Icon} aria-hidden />, onSelect: () => setUltima('Rascunho salvo') },
            null,
            { label: 'Descartar alterações', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, destructive: true, onSelect: () => setUltima('Alterações descartadas') },
          ]} />
        <p className="text-sm opacity-70">{ultima || 'Nenhuma ação ainda'}</p>
      </div>`,
    `  const [ultima, setUltima] = useState('')`,
  ),
  editable: wrap(
    `import { useState } from 'react'\nimport { Editable } from './Editable'`,
    `      <div className="flex w-96 max-w-full flex-col gap-3 rounded-xl border p-5">
        <Editable label="Nome do projeto" size="lg" value={nome} onValueChange={setNome}
          validate={(v) => (v.length < 3 ? 'Use pelo menos 3 letras no nome.' : undefined)} />
        <Editable label="Descrição" showLabel multiline size="sm" value={descricao} onValueChange={setDescricao} placeholder="Adicionar uma descrição" />
      </div>`,
    `  const [nome, setNome] = useState('Campanha de Dia dos Pais')\n  const [descricao, setDescricao] = useState('')`,
  ),
  'color-picker': wrap(
    `import { useState } from 'react'\nimport { ColorPicker } from './ColorPicker'`,
    `      <div className="flex flex-col items-center gap-4">
        <ColorPicker label="Cor da marca" value={cor} onValueChange={setCor} alpha
          presets={['#FFF21A', '#7E9C76', '#A668FF', '#C2643F', { value: '#1D1D1B', label: 'Grafite' }]} />
        <p className="text-sm opacity-70">Cor escolhida: {cor}</p>
      </div>`,
    `  const [cor, setCor] = useState('#FFF21A')`,
  ),
  'time-field': wrap(
    `import { useState } from 'react'\nimport { TimeField } from './TimeField'`,
    `      <div className="flex w-72 flex-col gap-3">
        <TimeField label="Horário de chegada" value={hora} onValueChange={setHora} minuteStep={15} min="08:00" max="18:00"
          hint="Recebemos das 08:00 às 18:00." />
        <p className="text-sm opacity-70">Valor: {hora ?? 'null'}</p>
      </div>`,
    `  const [hora, setHora] = useState<string | null>('09:00')`,
  ),
}
