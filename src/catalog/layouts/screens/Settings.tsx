import { useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { CreditCardIcon, Key01Icon, Notification01Icon, PaintBoardIcon, Shield01Icon, UserIcon } from '@hugeicons/core-free-icons'
import { TextField } from '../../components/input/Input'
import { Switch } from '../../components/switch/Switch'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { SaveBar } from '../../components/save-bar/SaveBar'
import { useDirty } from '../../components/save-bar/use-dirty'
import { Button } from '../../components/button/Button'
import { Avatar } from '../parts'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

const sections = [
  { id: 'profile', label: 'Perfil', icon: UserIcon, title: 'Perfil', description: 'Como as pessoas do espaço de trabalho veem você.' },
  { id: 'appearance', label: 'Aparência', icon: PaintBoardIcon, title: 'Aparência', description: 'Tema e densidade neste dispositivo.' },
  { id: 'notifications', label: 'Notificações', icon: Notification01Icon, title: 'Notificações', description: 'Escolha o que chega à sua caixa de entrada.' },
  { id: 'security', label: 'Segurança', icon: Shield01Icon, title: 'Segurança', description: 'Proteção de acesso para a sua conta.' },
  { id: 'api', label: 'Chaves de API', icon: Key01Icon, title: 'Chaves de API', description: 'Tokens para scripts e integrações.' },
  { id: 'billing', label: 'Cobrança', icon: CreditCardIcon, title: 'Cobrança', description: 'Plano, faturas e forma de pagamento.' },
] as const

type SectionId = (typeof sections)[number]['id']

const saved = {
  name: 'Ana Souza',
  handle: 'ana',
  email: 'ana@northwind.dev',
  theme: 'system',
  density: 'comfortable',
  weekly: true,
  mentions: true,
  deploys: false,
  twoFactor: true,
  alerts: true,
}

/** One "label | controls" row group, stacked on narrow frames. */
function Group({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-8 gap-y-4 border-t border-border pt-6 @2xl:grid-cols-[200px_1fr]">
      <div>
        <h2 className="text-sm font-medium">{title}</h2>
        <p className="text-xs text-fg-subtle">{hint}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

function SwitchList({ children }: { children: ReactNode }) {
  return <div className="flex flex-col divide-y divide-border rounded-xl border border-border bg-surface [&>*]:p-3">{children}</div>
}

/**
 * Settings: section navigation, grouped label/field rows and a save bar that
 * exists only while the values differ from what was last saved — reverting a
 * change by hand makes it disappear again. ⌘/Ctrl+S saves.
 */
export default function SettingsLayout() {
  const [active, setActive] = useState<SectionId>('profile')
  const [values, setValues] = useState(saved)
  const { dirty, changed, baseline, commit } = useDirty(values)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const set = <K extends keyof typeof saved>(k: K, v: (typeof saved)[K]) => setValues((s) => ({ ...s, [k]: v }))

  const save = () => {
    setSaving(true)
    setTimeout(() => {
      commit()
      setSaving(false)
      setSavedAt('Salvo agora mesmo')
    }, 700)
  }

  const section = sections.find((s) => s.id === active)!
  // Which sections hold unsaved edits — marked in the navigation.
  const owners: Record<string, SectionId> = {
    name: 'profile',
    handle: 'profile',
    email: 'profile',
    theme: 'appearance',
    density: 'appearance',
    weekly: 'notifications',
    mentions: 'notifications',
    deploys: 'notifications',
    twoFactor: 'security',
    alerts: 'security',
  }
  const dirtySections = new Set(changed.map((k) => owners[k as string]))

  return (
    <div className="@container flex min-h-full flex-col bg-background text-fg">
      {/* Wide screens: the navigation becomes a column down to the bottom edge, and an account summary fills the right side. */}
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 @3xl:flex-row @3xl:gap-8 @3xl:p-8 @[90rem]:max-w-[80rem] @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem]">
        <nav aria-label="Seções das configurações" className="flex shrink-0 gap-1 overflow-x-auto [scrollbar-width:none] @3xl:w-48 @3xl:flex-col @3xl:border-r @3xl:border-border @3xl:pr-4">
          {sections.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActive(s.id)}
              aria-current={active === s.id ? 'page' : undefined}
              className={cx(
                'flex h-8 shrink-0 items-center gap-2 rounded-md px-2.5 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                active === s.id ? 'bg-muted text-fg' : 'text-fg-muted hover:text-fg',
              )}
            >
              <HugeiconsIcon icon={s.icon} className="size-4" aria-hidden /> {s.label}
              {dirtySections.has(s.id) && <span aria-label="Alterações não salvas" className="ml-auto size-1.5 rounded-full bg-warning" />}
            </button>
          ))}
        </nav>

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <header className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold tracking-tight">{section.title}</h1>
            <p className="text-sm text-fg-muted">{section.description}</p>
          </header>

          {active === 'profile' && (
            <>
              <Group title="Foto" hint="Aparece nos comentários e nas menções.">
                <div className="flex flex-wrap items-center gap-4">
                  <Avatar name={values.name || 'Ana Souza'} src="/fotos/pessoas/ana.webp" size={56} />
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary">
                      Trocar foto
                    </Button>
                    <Button size="sm" variant="ghost">
                      Remover
                    </Button>
                  </div>
                </div>
              </Group>
              <Group title="Dados pessoais" hint="Visíveis para a equipe.">
                <div className="grid gap-4 @lg:grid-cols-2">
                  <TextField label="Nome completo" value={values.name} onChange={(e) => set('name', e.target.value)} />
                  <TextField label="Nome de exibição" value={values.handle} onChange={(e) => set('handle', e.target.value)} />
                  <TextField
                    className="@lg:col-span-2"
                    label="E-mail"
                    value={values.email}
                    onChange={(e) => set('email', e.target.value)}
                    hint="Se você mudar o e-mail, vai precisar confirmá-lo de novo."
                  />
                </div>
              </Group>
            </>
          )}

          {active === 'appearance' && (
            <>
              <Group title="Tema" hint="Segue o sistema, a menos que você escolha um.">
                <SegmentedControl
                  label="Tema"
                  value={values.theme}
                  onValueChange={(v) => set('theme', v)}
                  options={[
                    { value: 'system', label: 'Do sistema' },
                    { value: 'light', label: 'Claro' },
                    { value: 'dark', label: 'Escuro' },
                  ]}
                />
              </Group>
              <Group title="Densidade" hint="Altura das linhas em tabelas e listas.">
                <SegmentedControl
                  label="Densidade"
                  value={values.density}
                  onValueChange={(v) => set('density', v)}
                  options={[
                    { value: 'compact', label: 'Compacta' },
                    { value: 'comfortable', label: 'Confortável' },
                  ]}
                />
              </Group>
            </>
          )}

          {active === 'notifications' && (
            <Group title="E-mail" hint="Escolha o que chega à sua caixa de entrada.">
              <SwitchList>
                {(
                  [
                    ['weekly', 'Resumo semanal', 'Um resumo toda segunda-feira.'],
                    ['mentions', 'Menções', 'Quando alguém menciona você com @.'],
                    ['deploys', 'Publicações com falha', 'Só nos projetos que são seus.'],
                  ] as const
                ).map(([k, label, desc]) => (
                  <div key={k}>
                    <Switch labelPosition="start" label={label} description={desc} checked={values[k]} onCheckedChange={(v) => set(k, v)} />
                  </div>
                ))}
              </SwitchList>
            </Group>
          )}

          {active === 'security' && (
            <Group title="Acesso" hint="Verificações extras na hora de entrar.">
              <SwitchList>
                <div>
                  <Switch
                    labelPosition="start"
                    label="Verificação em duas etapas"
                    description="Um código do seu app autenticador a cada acesso."
                    checked={values.twoFactor}
                    onCheckedChange={(v) => set('twoFactor', v)}
                  />
                </div>
                <div>
                  <Switch
                    labelPosition="start"
                    label="Alertas de novo dispositivo"
                    description="Receber um e-mail quando alguém entrar na minha conta de um lugar novo."
                    checked={values.alerts}
                    onCheckedChange={(v) => set('alerts', v)}
                  />
                </div>
              </SwitchList>
            </Group>
          )}

          {(active === 'api' || active === 'billing') && (
            <Group title={section.title} hint="Fora desta demonstração.">
              <p className="rounded-xl border border-dashed border-border-strong p-4 text-sm text-fg-muted">
                As alterações nas outras seções continuam pendentes enquanto você navega por aqui. A barra de salvar acompanha você.
              </p>
            </Group>
          )}

          <p className="h-4 text-xs text-fg-subtle" aria-live="polite">
            {!dirty && savedAt}
          </p>

          <SaveBar
            open={dirty}
            saving={saving}
            changes={changed.length}
            onSave={save}
            onDiscard={() => setValues(baseline)}
          />
        </div>

        <aside aria-label="Resumo da conta" className="hidden w-80 shrink-0 flex-col gap-4 @[90rem]:flex">
          <section className="flex flex-col items-center gap-2 rounded-xl border border-border bg-surface p-6 text-center">
            <Avatar name={values.name || 'Ana Souza'} src="/fotos/pessoas/ana.webp" size={72} />
            <p className="font-medium">{values.name || 'Sem nome'}</p>
            <p className="text-sm text-fg-muted">@{values.handle || '—'}</p>
            <p className="max-w-full truncate text-xs text-fg-subtle">{values.email}</p>
          </section>
          <section className="flex flex-1 flex-col gap-3 rounded-xl border border-border bg-surface p-6">
            <h2 className="text-sm font-medium">Sua conta</h2>
            <dl className="flex flex-col divide-y divide-border text-sm">
              {[
                ['Plano', 'Pro · renova em 12/01'],
                ['Verificação em duas etapas', values.twoFactor ? 'Ligada' : 'Desligada'],
                ['Tema', values.theme === 'system' ? 'Do sistema' : values.theme === 'light' ? 'Claro' : 'Escuro'],
                ['Alterações sem salvar', String(changed.length)],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-fg-muted">{k}</dt>
                  <dd className="text-right font-medium tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </div>
    </div>
  )
}
