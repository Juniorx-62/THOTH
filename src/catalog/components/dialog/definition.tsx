import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Delete02Icon } from '@hugeicons/core-free-icons'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Button } from '../button/Button'
import { TextField } from '../input/Input'
import { Dialog, type DialogSize } from './Dialog'
import { Drawer, type DrawerSide } from '../drawer/Drawer'
import { Switch } from '../switch/Switch'

interface DialogDemoProps {
  kind: 'form' | 'confirm' | 'info'
  size: DialogSize
  dismissible: boolean
  guardEdits: boolean
  title: string
}

export const dialogDefinition = defineComponent<DialogDemoProps>({
  id: 'dialog',
  name: 'Diálogo',
  term: 'Dialog',
  description:
    'Janela que abre por cima da página e prende o foco até ser fechada, para formulários curtos, confirmações e avisos. Tem animação de saída e, depois que o formulário foi editado, não fecha com um clique acidental fora dela.',
  category: 'modals',
  tags: ['janela', 'modal', 'confirmação', 'sobreposição', 'formulário', 'foco', 'dialog'],
  addedAt: '2026-11-14T10:30:00Z',
  files: [
    { name: 'Dialog.tsx', path: 'components/dialog/Dialog.tsx' },
    { name: 'focus.ts', path: 'components/_shared/focus.ts' },
    { name: 'Button.tsx', path: 'components/button/Button.tsx' },
  ],
  reference: { label: 'WAI-ARIA APG: diálogo (modal)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/' },
  defaultProps: { kind: 'form', size: 'md', dismissible: true, guardEdits: true, title: 'Convidar para a equipe' },
  controls: {
    kind: { type: 'segmented', label: 'Conteúdo', options: options('form', 'confirm', 'info') },
    title: { type: 'text', label: 'Título' },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg', 'xl') },
    dismissible: { type: 'boolean', label: 'Fechar ao clicar fora', description: 'Esc sempre fecha' },
    guardEdits: { type: 'boolean', label: 'Proteger depois de editar', description: 'No formulário: depois que você digita, clicar fora só balança a janela, sem fechar' },
  },
  variants: [
    { name: 'Formulário', props: { kind: 'form', title: 'Convidar para a equipe', size: 'md' } },
    { name: 'Confirmação destrutiva', props: { kind: 'confirm', title: 'Excluir projeto?', size: 'sm', dismissible: false } },
    { name: 'Informação', props: { kind: 'info', title: 'Novidades do THOTH', size: 'lg' } },
  ],
  Preview: ({ kind, size, dismissible, guardEdits, title }) => {
    const [open, setOpen] = useState(false)
    const [edited, setEdited] = useState(false)
    const close = () => setOpen(false)
    return (
      <>
        <Button variant={kind === 'confirm' ? 'destructive' : 'secondary'} leftIcon={kind === 'confirm' ? <HugeiconsIcon icon={Delete02Icon} aria-hidden /> : undefined} onClick={() => {
          setEdited(false)
          setOpen(true)
        }}>
          {kind === 'confirm' ? 'Excluir projeto' : 'Abrir diálogo'}
        </Button>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          title={title}
          size={size}
          dismissible={dismissible && !(guardEdits && kind === 'form' && edited)}
          description={
            kind === 'form'
              ? 'A pessoa vai receber um e-mail com um link para entrar neste espaço de trabalho.'
              : kind === 'confirm'
                ? 'Isso exclui para sempre o projeto loja-aurora, com todas as publicações e configurações.'
                : undefined
          }
          footer={
            kind === 'info' ? (
              <Button onClick={close}>Entendi</Button>
            ) : (
              <>
                <Button variant="ghost" onClick={close}>
                  Cancelar
                </Button>
                <Button variant={kind === 'confirm' ? 'destructive' : 'primary'} onClick={close}>
                  {kind === 'confirm' ? 'Excluir projeto' : 'Enviar convite'}
                </Button>
              </>
            )
          }
        >
          {kind === 'form' && (
            <div className="flex flex-col gap-4" onInput={() => setEdited(true)}>
              <TextField label="E-mail" type="email" placeholder="nome@empresa.com.br" required />
              <TextField label="Mensagem" placeholder="Recado opcional" />
            </div>
          )}
          {kind === 'info' && (
            <ul className="flex list-disc flex-col gap-2 pl-4 text-sm text-fg-muted">
              <li>O Sistema de design exporta as variáveis CSS e um arquivo JSON.</li>
              <li>As Animações respeitam a preferência de movimento reduzido.</li>
              <li>O Editor de código roda isolado, num iframe protegido.</li>
            </ul>
          )}
        </Dialog>
      </>
    )
  },
  usage: (p) =>
    `import { Dialog } from './Dialog'\nimport { Button } from './Button'\n\n` +
    jsx(
      'Dialog',
      {
        open: raw('open'),
        onOpenChange: raw('setOpen'),
        title: p.title,
        size: p.size,
        dismissible: p.dismissible,
        footer: raw('<Button onClick={() => setOpen(false)}>Pronto</Button>'),
      },
      { defaults: { size: 'md', dismissible: true }, children: '…', multiline: true },
    ),
  a11y: [
    'showModal() deixa o resto da página inativo; o foco entra na janela e, ao fechar, volta para o botão que a abriu.',
    'O título dá nome à janela (aria-labelledby) e a descrição a descreve (aria-describedby).',
    'Confirmações destrutivas e formulários editados não devem fechar com um clique fora: a janela balança e continua aberta, e Esc ou Cancelar ainda fecham.',
  ],
})

interface DrawerDemoProps {
  mode: 'filters' | 'detail'
  side: DrawerSide
  modal: boolean
  footer: boolean
  title: string
}

const people = [
  { name: 'Ana Souza', role: 'Proprietário', email: 'ana@estudio.com.br', joined: 'março de 2024' },
  { name: 'Bruno Lima', role: 'Administrador', email: 'bruno@estudio.com.br', joined: 'junho de 2024' },
  { name: 'Carla Mendes', role: 'Editor', email: 'carla@estudio.com.br', joined: 'setembro de 2025' },
  { name: 'Diego Ferreira', role: 'Leitor', email: 'diego@estudio.com.br', joined: 'janeiro de 2026' },
]

const sideLabel: Record<DrawerSide, string> = { left: 'à esquerda', right: 'à direita', bottom: 'de baixo' }

function DetailDemo({ side, modal }: Pick<DrawerDemoProps, 'side' | 'modal'>) {
  const [index, setIndex] = useState<number | null>(null)
  const person = index === null ? null : people[index]
  return (
    <div className="w-[min(420px,100%)]">
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
        {people.map((p, i) => (
          <li key={p.name}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-current={index === i || undefined}
              className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current]:bg-primary/8"
            >
              <span className="text-fg">{p.name}</span>
              <span className="text-xs text-fg-subtle">{p.role}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-fg-subtle">
        {modal ? 'Modal: a lista fica bloqueada enquanto o painel está aberto.' : 'Não modal: você continua clicando na lista com o painel aberto.'}
      </p>
      <Drawer
        open={person !== null}
        onOpenChange={(o) => !o && setIndex(null)}
        side={side}
        modal={modal}
        title={person?.name ?? ''}
        description={person?.role}
        position={index !== null ? `${index + 1} de ${people.length}` : undefined}
        onPrevious={index !== null && index > 0 ? () => setIndex(index - 1) : undefined}
        onNext={index !== null && index < people.length - 1 ? () => setIndex(index + 1) : undefined}
      >
        {person && (
          <dl className="flex flex-col divide-y divide-border px-5">
            {[
              ['E-mail', person.email],
              ['Função', person.role],
              ['Entrou em', person.joined],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 py-3 text-sm">
                <dt className="text-fg-subtle">{k}</dt>
                <dd className="text-fg">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </Drawer>
    </div>
  )
}

function FiltersDemo({ side, modal, footer, title }: Omit<DrawerDemoProps, 'mode'>) {
  const [open, setOpen] = useState(false)
  const [a, setA] = useState(true)
  const [b, setB] = useState(false)
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Abrir painel {sideLabel[side]}
      </Button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        side={side}
        modal={modal}
        title={title}
        description="As mudanças valem quando você clica em Aplicar."
        footer={
          footer ? (
            <>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Limpar
              </Button>
              <Button onClick={() => setOpen(false)}>Aplicar</Button>
            </>
          ) : undefined
        }
      >
        <div className="flex flex-col gap-4 p-5">
          <Switch checked={a} onCheckedChange={setA} label="Só os meus projetos" />
          <Switch checked={b} onCheckedChange={setB} label="Incluir arquivados" />
          <TextField label="Responsável" placeholder="Qualquer pessoa" />
        </div>
      </Drawer>
    </>
  )
}

export const drawerDefinition = defineComponent<DrawerDemoProps>({
  id: 'drawer',
  name: 'Painel lateral',
  term: 'Drawer',
  description:
    'Painel que desliza de uma borda da tela (esquerda, direita ou de baixo) para filtros, navegação ou detalhes de um item. Pode bloquear a página (modal) ou ficar ao lado de uma lista, com botões de anterior e próximo.',
  category: 'modals',
  tags: ['painel', 'gaveta', 'lateral', 'celular', 'navegação', 'filtros', 'lista e detalhe', 'drawer', 'sheet'],
  addedAt: '2026-11-14T10:32:00Z',
  files: [
    { name: 'Drawer.tsx', path: 'components/drawer/Drawer.tsx' },
    { name: 'focus.ts', path: 'components/_shared/focus.ts' },
  ],
  reference: { label: 'Material Design 3: painéis laterais', url: 'https://m3.material.io/components/side-sheets/overview' },
  defaultProps: { mode: 'filters', side: 'right', modal: true, footer: true, title: 'Filtros' },
  controls: {
    mode: { type: 'segmented', label: 'Demonstração', options: options('filters', 'detail') },
    side: { type: 'segmented', label: 'Lado', options: options('left', 'right', 'bottom') },
    modal: { type: 'boolean', label: 'Modal', description: 'Desligado: o fundo não escurece e a página continua utilizável' },
    title: { type: 'text', label: 'Título' },
    footer: { type: 'boolean', label: 'Ações no rodapé' },
  },
  variants: [
    { name: 'Painel à direita', props: { side: 'right' } },
    { name: 'Detalhe ao lado da lista', props: { mode: 'detail', modal: false } },
    { name: 'Navegação à esquerda', props: { side: 'left', title: 'Navegação', footer: false } },
    { name: 'Painel de baixo', props: { side: 'bottom', title: 'Compartilhar' } },
  ],
  Preview: ({ mode, side, modal, footer, title }) =>
    mode === 'detail' ? <DetailDemo side={side} modal={modal} /> : <FiltersDemo side={side} modal={modal} footer={footer} title={title} />,
  usage: (p) =>
    `import { Drawer } from './Drawer'\n\n` +
    jsx(
      'Drawer',
      {
        open: raw('open'),
        onOpenChange: raw('setOpen'),
        side: p.side,
        modal: p.modal,
        title: p.mode === 'detail' ? raw('person.name') : p.title,
        position: p.mode === 'detail' ? raw('`${index + 1} de ${people.length}`') : undefined,
        onPrevious: p.mode === 'detail' ? raw('previous') : undefined,
        onNext: p.mode === 'detail' ? raw('next') : undefined,
      },
      { defaults: { side: 'right', modal: true }, children: '…', multiline: true },
    ),
  a11y: [
    'O painel modal tem as mesmas garantias do Diálogo (<dialog> nativo): página inativa e foco preso; clicar fora ou Esc fecham.',
    'O painel não modal deixa a página utilizável: o fundo não escurece, o foco entra no painel, Esc ainda fecha e o foco volta.',
    'Os botões de anterior e próximo têm nome e ficam desativados nas pontas da lista; a posição (“3 de 12”) aparece ao lado deles.',
  ],
})
