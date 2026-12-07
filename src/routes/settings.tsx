import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { DatabaseIcon, Delete02Icon, Download01Icon, HardDriveIcon, HistoryIcon, UndoIcon, Upload01Icon } from '@hugeicons/core-free-icons'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { ThothLogo } from '~/components/brand/Logo'
import { Button, Dialog, Progress, RadioGroup, Switch, useToast } from '~/components/ui'
import { createBackup, estimateStorage, resetAllData, restoreBackup, restoreErrorText } from '~/data/backup'
import { getBackend } from '~/data/persistence'
import { clearHistory, useHistory } from '~/data/stores/history'
import { clearSeededReferences, useReferences } from '~/data/stores/references'
import { setThemePreference } from '~/components/app/preferences'
import { updateSettings, useSettings } from '~/data/stores/settings'
import type { MotionPreference, PreviewBackground, ThemePreference } from '~/data/types'
import { downloadFile, formatBytes, pluralize } from '~/lib/utils'
import { privateHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/settings')({
  head: () => privateHead('Configurações', '/settings', 'Preferências do THOTH neste navegador: tema, movimento e cópia de segurança dos seus dados.'),
  staticData: { crumb: 'Configurações' },
  component: SettingsPage,
})

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-4 border-t border-border py-8 first:border-0 first:pt-0 md:grid-cols-[240px_1fr]">
      <div className="flex flex-col gap-1">
        <h2 className="text-md font-medium text-fg">{title}</h2>
        <p className="text-sm text-fg-muted">{description}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
    </section>
  )
}

function SettingsPage() {
  const { data: settings } = useSettings()
  const { data: history } = useHistory()
  const { data: refs } = useReferences()
  const { toast } = useToast()
  const [storage, setStorage] = useState<{ usage: number; quota: number } | null>(null)
  const [driver, setDriver] = useState<string>('…')
  const [confirmReset, setConfirmReset] = useState(false)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const refreshStorage = () => void estimateStorage().then(setStorage)
  useEffect(() => {
    refreshStorage()
    void getBackend().then((b) => setDriver(b.driver.name === 'indexeddb' ? 'IndexedDB' : b.driver.name === 'localstorage' ? 'localStorage (sem imagens)' : 'Só na memória: nada fica salvo'))
  }, [])

  const exportData = async () => {
    setBusy(true)
    try {
      const backup = await createBackup()
      downloadFile(`thoth-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(backup, null, 2), 'application/json')
      toast({ title: 'Cópia de segurança baixada', description: pluralize(Object.keys(backup.assets).length, 'imagem incluída', 'imagens incluídas'), variant: 'success' })
    } catch (e) {
      toast({ title: 'Não foi possível criar a cópia de segurança', description: 'Tente de novo. Se continuar, recarregue a página.', variant: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const [pendingRestore, setPendingRestore] = useState<File | null>(null)
  const pickBackup = (file: File | undefined) => {
    if (fileRef.current) fileRef.current.value = ''
    if (file) setPendingRestore(file)
  }

  const importData = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    try {
      await restoreBackup(JSON.parse(await file.text()))
      toast({ title: 'Cópia de segurança restaurada', variant: 'success' })
      refreshStorage()
    } catch (e) {
      toast({
        title: 'Não foi possível restaurar',
        description: restoreErrorText(e),
        variant: 'error',
      })
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const seeded = refs.items.filter((r) => r.seeded).length

  return (
    <Page className="max-w-4xl">
      <PageHeader
        title="Configurações"
        description="Tema, movimento, código e os dados guardados neste navegador."
      />

      <Section title="Aparência" description="O THOTH foi pensado para o tema escuro, mas o claro funciona em tudo.">
        <RadioGroup
          label="Tema"
          orientation="horizontal"
          variant="cards"
          value={settings.theme}
          onValueChange={(v) => setThemePreference(v as ThemePreference)}
          options={[
            { value: 'dark', label: 'Escuro', description: 'Carvão e papiro' },
            { value: 'light', label: 'Claro', description: 'Papiro e tinta' },
            { value: 'system', label: 'Do sistema', description: 'Segue o tema do seu computador ou celular' },
          ]}
        />
        <RadioGroup
          label="Fundo das prévias"
          orientation="horizontal"
          value={settings.previewBackground}
          onValueChange={(v) => updateSettings({ previewBackground: v as PreviewBackground })}
          options={[
            { value: 'grid', label: 'Grade' },
            { value: 'plain', label: 'Liso' },
            { value: 'checker', label: 'Xadrez' },
          ]}
        />
      </Section>

      <Section title="Movimento" description="Com o movimento reduzido, as demonstrações de Animações não começam sozinhas, mas você ainda pode reproduzi-las quando quiser.">
        <RadioGroup
          label="Movimento na interface"
          hideLabel
          value={settings.motion}
          onValueChange={(v) => updateSettings({ motion: v as MotionPreference })}
          options={[
            { value: 'system', label: 'Seguir o sistema', description: 'Usa a preferência de movimento do seu computador ou celular (prefers-reduced-motion).' },
            { value: 'reduce', label: 'Movimento reduzido', description: 'As transições da interface ficam instantâneas.' },
            { value: 'full', label: 'Movimento completo', description: 'Ignora a preferência do sistema dentro do THOTH.' },
          ]}
        />
      </Section>

      <Section title="Código" description="Como o código aparece nos painéis e no Editor de código.">
        <Switch checked={settings.codeWrap} onCheckedChange={(v) => updateSettings({ codeWrap: v })} label="Quebrar linhas longas" description="Vale para todos os painéis de código." labelPosition="start" />
        <Switch
          checked={settings.autoRunCode}
          onCheckedChange={(v) => updateSettings({ autoRunCode: v })}
          label="Executar ao editar, no Editor de código"
          description="Atualiza a prévia 0,7 s depois que você para de digitar."
          labelPosition="start"
        />
        <Switch checked={settings.sidebarCollapsed} onCheckedChange={(v) => updateSettings({ sidebarCollapsed: v })} label="Recolher o menu lateral" description="Atalho: [" labelPosition="start" />
        <Switch
          checked={settings.explanations}
          onCheckedChange={(v) => updateSettings({ explanations: v })}
          label="Mostrar as explicações para quem está começando"
          description="O que quer dizer cada selo do painel de código e o link para o guia de primeira vez. Desligue se já conhece; as dicas ao passar o mouse continuam."
          labelPosition="start"
        />
      </Section>

      <Section title="Dados" description="Tudo o que você cria no THOTH fica guardado neste navegador. Para levar seus dados a outro navegador ou computador, exporte uma cópia de segurança.">
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center gap-3">
            <HugeiconsIcon icon={DatabaseIcon} className="size-4 text-fg-subtle" aria-hidden />
            <span className="text-sm text-fg">Armazenamento</span>
            <span className="ml-auto font-mono text-xs text-fg-muted">{driver}</span>
          </div>
          {storage && storage.quota > 0 ? (
            <Progress
              size="sm"
              label={`${formatBytes(storage.usage)} usados de ${formatBytes(storage.quota)} disponíveis para este site`}
              value={Math.max(0.5, (storage.usage / storage.quota) * 100)}
            />
          ) : (
            <p className="text-xs text-fg-subtle">Este navegador não informa quanto espaço está em uso.</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button leftIcon={<HugeiconsIcon icon={Download01Icon} aria-hidden />} onClick={() => void exportData()} loading={busy}>
            Exportar cópia de segurança
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => pickBackup(e.target.files?.[0])} />
          <Button variant="secondary" leftIcon={<HugeiconsIcon icon={Upload01Icon} aria-hidden />} onClick={() => fileRef.current?.click()} disabled={busy}>
            Restaurar cópia de segurança
          </Button>
        </div>
        <div className="flex flex-col divide-y divide-border rounded-xl border border-border">
          <div className="flex flex-wrap items-center gap-3 p-3">
            <HugeiconsIcon icon={HistoryIcon} className="size-4 text-fg-subtle" aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm text-fg">Histórico do que você abriu</span>
              <span className="text-xs text-fg-subtle">
                {pluralize(history.entries.length, 'item guardado', 'itens guardados')}. O Início e a busca usam essa lista para mostrar o que você abriu por último.
              </span>
            </div>
            <Button variant="ghost" size="sm" disabled={!history.entries.length} onClick={() => (clearHistory(), toast({ title: 'Histórico apagado' }))}>
              Limpar
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-3 p-3">
            <HugeiconsIcon icon={HardDriveIcon} className="size-4 text-fg-subtle" aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm text-fg">Referências de exemplo</span>
              <span className="text-xs text-fg-subtle">{pluralize(seeded, 'referência que já vem', 'referências que já vêm')} com o THOTH, em Inspirações.</span>
            </div>
            <Button variant="ghost" size="sm" disabled={!seeded} onClick={() => (clearSeededReferences(), toast({ title: 'Referências de exemplo removidas' }))}>
              Remover
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-3 p-3">
            <HugeiconsIcon icon={UndoIcon} className="size-4 text-error" aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm text-fg">Voltar o THOTH ao padrão</span>
              <span className="text-xs text-fg-subtle">Apaga favoritos, referências, imagens, trechos salvos, conjuntos de tokens e configurações.</span>
            </div>
            <Button variant="destructive" size="sm" leftIcon={<HugeiconsIcon icon={Delete02Icon} aria-hidden />} onClick={() => setConfirmReset(true)}>
              Voltar ao padrão…
            </Button>
          </div>
        </div>
      </Section>

      <Section title="Sobre" description="Laboratório de design de interfaces.">
        <div className="flex flex-col gap-3">
          <ThothLogo size={28} />
          <p className="text-sm text-fg-muted">
            Versão 0.1.0 · React 19 · TanStack Start · Tailwind CSS 4 · Motion. Os arquivos e as regras da marca ficam em <code className="font-mono text-xs">/brand</code>; a documentação do
            projeto, em <code className="font-mono text-xs">README.md</code> e na pasta <code className="font-mono text-xs">docs</code> do repositório.
          </p>
        </div>
      </Section>

      <Dialog
        open={pendingRestore !== null}
        onOpenChange={(o) => !o && setPendingRestore(null)}
        title="Restaurar esta cópia de segurança?"
        description="Os dados deste navegador serão substituídos pelos do arquivo, e o que foi salvo depois dessa cópia se perde. Se puder precisar dos dados atuais, exporte uma cópia antes."
        size="sm"
        dismissible={false}
        footer={
          <>
            <Button variant="ghost" onClick={() => setPendingRestore(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                const f = pendingRestore
                setPendingRestore(null)
                void importData(f ?? undefined)
              }}
            >
              Restaurar
            </Button>
          </>
        }
      />

      <Dialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Apagar todos os dados do THOTH?"
        description="Tudo o que está guardado neste navegador será apagado, e isso não pode ser desfeito. Se puder precisar desses dados, exporte uma cópia de segurança antes. Depois, o THOTH volta só com o conteúdo de exemplo."
        size="sm"
        dismissible={false}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              loading={busy}
              onClick={async () => {
                setBusy(true)
                await resetAllData()
                setBusy(false)
                setConfirmReset(false)
                refreshStorage()
                toast({ title: 'O THOTH voltou ao padrão', description: 'Seus dados foram apagados e o conteúdo de exemplo foi restaurado.' })
              }}
            >
              Apagar tudo
            </Button>
          </>
        }
      />
    </Page>
  )
}
