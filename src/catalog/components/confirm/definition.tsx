import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Delete02Icon } from '@hugeicons/core-free-icons'
import { defineComponent, options } from '../../define'
import { ConfirmProvider, useConfirm } from './Confirm'
import { SaveBar } from '../save-bar/SaveBar'
import { useDirty } from '../save-bar/use-dirty'
import { Button } from '../button/Button'
import { Field, TextField } from '../input/Input'
import { Switch } from '../switch/Switch'
import { Select } from '../select/Select'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/* ---------------------------------------------------------------------- */
/* Confirm & alert                                                         */
/* ---------------------------------------------------------------------- */

interface ConfirmDemoProps {
  kind: 'confirm' | 'alert'
  tone: 'default' | 'danger'
  typeToConfirm: boolean
  async: boolean
  fail: boolean
}

function ConfirmDemo({ kind, tone, typeToConfirm, async, fail }: ConfirmDemoProps) {
  const { confirm, alert } = useConfirm()
  const [result, setResult] = useState<string | null>(null)
  const run = async () => {
    if (kind === 'alert') {
      await alert({ title: 'Exportação concluída', description: '1.284 linhas foram exportadas para membros.csv.' })
      setResult('Alerta fechado')
      return
    }
    const ok = await confirm({
      title: tone === 'danger' ? 'Excluir “Campanha de Natal”?' : 'Publicar as alterações?',
      description:
        tone === 'danger'
          ? 'O projeto, as 12 telas e todos os comentários serão excluídos para todos. Não é possível desfazer.'
          : 'Todas as pessoas com acesso verão a nova versão na hora.',
      confirmLabel: tone === 'danger' ? 'Excluir projeto' : 'Publicar',
      tone,
      confirmText: typeToConfirm ? 'Campanha de Natal' : undefined,
      onConfirm: async
        ? async () => {
            await wait(1200)
            if (fail) throw new Error('O servidor não respondeu. Nada foi excluído; tente de novo.')
          }
        : undefined,
    })
    setResult(ok ? 'Confirmado' : 'Cancelado')
  }
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant={tone === 'danger' && kind === 'confirm' ? 'destructive' : 'primary'} leftIcon={tone === 'danger' && kind === 'confirm' ? <HugeiconsIcon icon={Delete02Icon} aria-hidden /> : undefined} onClick={run}>
        {kind === 'alert' ? 'Exportar membros' : tone === 'danger' ? 'Excluir projeto' : 'Publicar'}
      </Button>
      <p className="h-5 font-mono text-xs text-fg-subtle" aria-live="polite">
        {result && `→ ${result}`}
      </p>
    </div>
  )
}

export const confirmDefinition = defineComponent<ConfirmDemoProps>({
  id: 'confirm',
  name: 'Confirmar e alertar',
  description: 'Janela que pede confirmação antes de uma ação importante, como excluir, ou que só dá um aviso. Pode exigir que a pessoa digite um nome para confirmar e continua aberta, mostrando o erro, se a ação falhar.',
  category: 'modals',
  tags: ['confirmação', 'destrutivo', 'excluir', 'promise', 'assíncrono', 'diálogo'],
  addedAt: '2026-11-15T09:30:00Z',
  files: [
    { name: 'Confirm.tsx', path: 'components/confirm/Confirm.tsx' },
    { name: 'Dialog.tsx', path: 'components/dialog/Dialog.tsx' },
    { name: 'focus.ts', path: 'components/_shared/focus.ts' },
    { name: 'Button.tsx', path: 'components/button/Button.tsx' },
  ],
  reference: { label: 'WAI-ARIA APG: diálogo de alerta', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/' },
  defaultProps: { kind: 'confirm', tone: 'danger', typeToConfirm: false, async: true, fail: false },
  controls: {
    kind: { type: 'segmented', label: 'Tipo', options: options('confirm', 'alert') },
    tone: { type: 'segmented', label: 'Tom', options: options('default', 'danger') },
    typeToConfirm: { type: 'boolean', label: 'Digitar para confirmar' },
    async: { type: 'boolean', label: 'Ação demorada', description: 'Espera 1,2 s com o botão em carregamento' },
    fail: { type: 'boolean', label: 'Ação falha', description: 'O erro aparece dentro da janela, que continua aberta' },
  },
  variants: [
    { name: 'Destrutivo', props: {} },
    { name: 'Digitar para confirmar', props: { typeToConfirm: true } },
    { name: 'Ação com falha', props: { fail: true } },
    { name: 'Confirmação neutra', props: { tone: 'default', async: false } },
    { name: 'Alerta', props: { kind: 'alert' } },
  ],
  Preview: (props) => (
    <ConfirmProvider>
      <ConfirmDemo {...props} />
    </ConfirmProvider>
  ),
  usage: (p) =>
    p.kind === 'alert'
      ? `import { useConfirm } from './Confirm'\n\nconst { alert } = useConfirm()\n\nawait alert({ title: 'Exportação concluída', description: '1.284 linhas exportadas.' })`
      : `import { ConfirmProvider, useConfirm } from './Confirm'\n\n// uma vez, perto da raiz: <ConfirmProvider>{app}</ConfirmProvider>\n\nconst { confirm } = useConfirm()\n\n` +
        `const ok = await confirm({\n  title: 'Excluir “Campanha de Natal”?',\n  description: 'Não é possível desfazer.',\n  confirmLabel: 'Excluir projeto',\n` +
        (p.tone === 'danger' ? `  tone: 'danger',\n` : '') +
        (p.typeToConfirm ? `  confirmText: 'Campanha de Natal',\n` : '') +
        (p.async ? `  onConfirm: () => api.deleteProject(id), // se falhar, o erro aparece e a janela continua aberta\n` : '') +
        `})`,
  a11y: [
    'Usa o <dialog> modal nativo: o foco fica preso na janela, o resto da página fica inativo e Esc cancela.',
    'Em confirmações destrutivas, o foco começa em Cancelar; nas neutras, no botão de confirmar.',
    'Enquanto a ação roda, o botão de confirmar fica com aria-busy, e Esc ou clique fora são ignorados.',
    'Falhas são anunciadas com role="alert" dentro da janela.',
  ],
})

/* ---------------------------------------------------------------------- */
/* Save bar                                                                */
/* ---------------------------------------------------------------------- */

interface SaveBarDemoProps {
  delay: number
  showCount: boolean
  fail: boolean
}

const initialProfile = { name: 'Ana Souza', email: 'ana.souza@exemplo.com.br', role: 'editor', digest: true }

function SaveBarDemo({ delay, showCount, fail }: SaveBarDemoProps) {
  const [values, setValues] = useState(initialProfile)
  const { dirty, changed, baseline, commit } = useDirty(values)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const set = <K extends keyof typeof values>(k: K, v: (typeof values)[K]) => setValues((s) => ({ ...s, [k]: v }))

  const save = async () => {
    setSaving(true)
    setStatus(null)
    await wait(delay)
    setSaving(false)
    if (fail) return setStatus('Não foi possível salvar. Suas alterações continuam aqui.')
    commit()
    setStatus('Salvo')
  }

  return (
    <div className="w-[min(520px,100%)] rounded-xl border border-border bg-surface">
      <div className="flex max-h-80 flex-col overflow-y-auto">
        <div className="flex flex-col gap-4 p-5">
          <TextField label="Nome de exibição" value={values.name} onChange={(e) => set('name', e.target.value)} />
          <TextField label="E-mail" type="email" value={values.email} onChange={(e) => set('email', e.target.value)} />
          <Field label="Função">
            {(field) => (
              <Select
                id={field.id}
                value={values.role}
                onValueChange={(v) => set('role', v)}
                options={[
                  { value: 'viewer', label: 'Leitor' },
                  { value: 'editor', label: 'Editor' },
                  { value: 'admin', label: 'Administrador' },
                ]}
              />
            )}
          </Field>
          <Switch checked={values.digest} onCheckedChange={(v) => set('digest', v)} label="Resumo semanal" description="Um resumo das atividades toda segunda-feira." />
          <p className="h-4 text-xs text-fg-subtle" aria-live="polite">
            {status}
          </p>
        </div>
        {/* A direct child of the scroller, so `sticky` can pin it to the bottom edge. */}
        <SaveBar
          className="px-3"
          open={dirty}
          onSave={save}
          onDiscard={() => setValues(baseline)}
          saving={saving}
          changes={showCount ? changed.length : undefined}
        />
      </div>
    </div>
  )
}

export const saveBarDefinition = defineComponent<SaveBarDemoProps>({
  id: 'save-bar',
  name: 'Barra de alterações não salvas',
  description: 'Barra que só aparece enquanto o formulário tem alterações não salvas, com Salvar, Descartar e o atalho ⌘/Ctrl+S. Use em telas de configurações; o hook useDirty detecta o que mudou.',
  category: 'forms',
  tags: ['alterações', 'formulário', 'salvar', 'configurações', 'não salvo', 'hook', 'dirty'],
  addedAt: '2026-11-15T09:35:00Z',
  files: [
    { name: 'SaveBar.tsx', path: 'components/save-bar/SaveBar.tsx' },
    { name: 'use-dirty.ts', path: 'components/save-bar/use-dirty.ts' },
  ],
  reference: { label: 'MDN: beforeunload', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event' },
  defaultProps: { delay: 900, showCount: true, fail: false },
  controls: {
    delay: { type: 'number', label: 'Tempo para salvar', min: 0, max: 3000, step: 100, unit: 'ms' },
    showCount: { type: 'boolean', label: 'Mostrar número de alterações' },
    fail: { type: 'boolean', label: 'Falha ao salvar' },
  },
  variants: [
    { name: 'Formulário de configurações', props: {} },
    { name: 'Salvamento lento', props: { delay: 2500 } },
    { name: 'Salvamento com falha', props: { fail: true } },
  ],
  layout: 'center',
  Preview: (props) => <SaveBarDemo key={`${props.fail}`} {...props} />,
  usage: () =>
    `import { SaveBar } from './SaveBar'\nimport { useDirty, useUnsavedChangesWarning } from './use-dirty'\n\n` +
    `const [values, setValues] = useState(profile)\nconst { dirty, changed, baseline, commit } = useDirty(values)\nuseUnsavedChangesWarning(dirty)\n\n` +
    `<SaveBar\n  open={dirty}\n  changes={changed.length}\n  saving={saving}\n  onSave={async () => { await api.save(values); commit() }}\n  onDiscard={() => setValues(baseline)}\n/>`,
  a11y: [
    'A barra é uma região com nome; quando aparece, é anunciada uma vez, sem interromper (região aria-live polite).',
    'Salvar nunca é um botão sem efeito: a barra só existe enquanto há algo para salvar.',
    '⌘/Ctrl+S salva enquanto a barra está aberta; useUnsavedChangesWarning avisa antes de fechar a aba.',
  ],
})
