import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Database, Download, HardDrive, History, RotateCcw, Trash2, Upload } from 'lucide-react'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { ThothLogo } from '~/components/brand/Logo'
import { Button, Dialog, Progress, RadioGroup, Switch, useToast } from '~/components/ui'
import { createBackup, estimateStorage, resetAllData, restoreBackup } from '~/data/backup'
import { getBackend } from '~/data/persistence'
import { clearHistory, useHistory } from '~/data/stores/history'
import { clearSeededReferences, useReferences } from '~/data/stores/references'
import { updateSettings, useSettings } from '~/data/stores/settings'
import type { MotionPreference, PreviewBackground, ThemePreference } from '~/data/types'
import { downloadFile, formatBytes } from '~/lib/utils'

export const Route = createFileRoute('/settings')({
  head: () => ({ meta: [{ title: 'Settings · THOTH' }] }),
  staticData: { crumb: 'Settings' },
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
    void getBackend().then((b) => setDriver(b.driver.name === 'indexeddb' ? 'IndexedDB' : b.driver.name === 'localstorage' ? 'localStorage (no images)' : 'Memory only — nothing persists'))
  }, [])

  const exportData = async () => {
    setBusy(true)
    try {
      const backup = await createBackup()
      downloadFile(`thoth-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(backup, null, 2), 'application/json')
      toast({ title: 'Backup downloaded', description: `${Object.keys(backup.assets).length} images included`, variant: 'success' })
    } catch (e) {
      toast({ title: 'Backup failed', description: e instanceof Error ? e.message : String(e), variant: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const importData = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    try {
      await restoreBackup(JSON.parse(await file.text()))
      toast({ title: 'Backup restored', variant: 'success' })
      refreshStorage()
    } catch (e) {
      toast({ title: 'Restore failed', description: e instanceof Error ? e.message : 'Invalid file', variant: 'error' })
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const seeded = refs.items.filter((r) => r.seeded).length

  return (
    <Page className="max-w-4xl">
      <PageHeader eyebrow="Workspace" title="Settings" description="Preferences and your local data. Changes save automatically." />

      <Section title="Appearance" description="Dark is THOTH’s home; light is fully supported.">
        <RadioGroup
          label="Theme"
          orientation="horizontal"
          variant="cards"
          value={settings.theme}
          onValueChange={(v) => updateSettings({ theme: v as ThemePreference })}
          options={[
            { value: 'dark', label: 'Dark', description: 'Carbon & papyrus' },
            { value: 'light', label: 'Light', description: 'Papyrus & ink' },
            { value: 'system', label: 'System', description: 'Follow the OS' },
          ]}
        />
        <RadioGroup
          label="Preview canvas background"
          orientation="horizontal"
          value={settings.previewBackground}
          onValueChange={(v) => updateSettings({ previewBackground: v as PreviewBackground })}
          options={[
            { value: 'grid', label: 'Construction grid' },
            { value: 'plain', label: 'Plain' },
            { value: 'checker', label: 'Checkerboard' },
          ]}
        />
      </Section>

      <Section title="Motion" description="Animation Lab demos never autoplay when motion is reduced — you can still play them on purpose.">
        <RadioGroup
          label="Animation"
          hideLabel
          value={settings.motion}
          onValueChange={(v) => updateSettings({ motion: v as MotionPreference })}
          options={[
            { value: 'system', label: 'Follow system', description: 'Respects prefers-reduced-motion.' },
            { value: 'reduce', label: 'Reduce motion', description: 'Interface transitions become instant.' },
            { value: 'full', label: 'Full motion', description: 'Ignore the OS setting inside THOTH.' },
          ]}
        />
      </Section>

      <Section title="Code" description="Defaults for code panels and the Code Playground.">
        <Switch checked={settings.codeWrap} onCheckedChange={(v) => updateSettings({ codeWrap: v })} label="Wrap long lines" description="Applies to every code panel." labelPosition="start" />
        <Switch checked={settings.autoRunCode} onCheckedChange={(v) => updateSettings({ autoRunCode: v })} label="Auto-run in Code Playground" description="Re-renders the sandbox 0.7s after you stop typing." labelPosition="start" />
        <Switch checked={settings.sidebarCollapsed} onCheckedChange={(v) => updateSettings({ sidebarCollapsed: v })} label="Collapse sidebar" description="Shortcut: [" labelPosition="start" />
      </Section>

      <Section title="Data" description="THOTH is local-first: everything lives in this browser. Back it up to move it elsewhere.">
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center gap-3">
            <Database className="size-4 text-fg-subtle" aria-hidden />
            <span className="text-sm text-fg">Storage</span>
            <span className="ml-auto font-mono text-xs text-fg-muted">{driver}</span>
          </div>
          {storage && storage.quota > 0 ? (
            <Progress
              size="sm"
              label={`${formatBytes(storage.usage)} used of ${formatBytes(storage.quota)} available to this site`}
              value={Math.max(0.5, (storage.usage / storage.quota) * 100)}
            />
          ) : (
            <p className="text-xs text-fg-subtle">This browser does not report storage usage.</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button leftIcon={<Download />} onClick={() => void exportData()} loading={busy}>
            Export backup
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => void importData(e.target.files?.[0])} />
          <Button variant="secondary" leftIcon={<Upload />} onClick={() => fileRef.current?.click()} disabled={busy}>
            Restore backup
          </Button>
        </div>
        <div className="flex flex-col divide-y divide-border rounded-xl border border-border">
          <div className="flex flex-wrap items-center gap-3 p-3">
            <History className="size-4 text-fg-subtle" aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm text-fg">Viewing history</span>
              <span className="text-xs text-fg-subtle">{history.entries.length} entries power “Continue” and suggestions.</span>
            </div>
            <Button variant="ghost" size="sm" disabled={!history.entries.length} onClick={() => (clearHistory(), toast({ title: 'History cleared' }))}>
              Clear
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-3 p-3">
            <HardDrive className="size-4 text-fg-subtle" aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm text-fg">Starter references</span>
              <span className="text-xs text-fg-subtle">{seeded} references shipped with THOTH.</span>
            </div>
            <Button variant="ghost" size="sm" disabled={!seeded} onClick={() => (clearSeededReferences(), toast({ title: 'Starter references removed' }))}>
              Remove
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-3 p-3">
            <RotateCcw className="size-4 text-error" aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm text-fg">Reset THOTH</span>
              <span className="text-xs text-fg-subtle">Deletes favourites, references, images, snippets, token sets and settings.</span>
            </div>
            <Button variant="destructive" size="sm" leftIcon={<Trash2 />} onClick={() => setConfirmReset(true)}>
              Reset…
            </Button>
          </div>
        </div>
      </Section>

      <Section title="About" description="Frontend Design Laboratory.">
        <div className="flex flex-col gap-3">
          <ThothLogo size={28} />
          <p className="text-sm text-fg-muted">
            Version 0.1.0 · React 19 · TanStack Start · Tailwind CSS 4 · Motion. Brand assets and guidelines live in <code className="font-mono text-xs">/brand</code>; project docs in{' '}
            <code className="font-mono text-xs">README.md</code> and <code className="font-mono text-xs">/docs</code>.
          </p>
        </div>
      </Section>

      <Dialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Reset all THOTH data?"
        description="This permanently deletes everything stored in this browser. Export a backup first if you might need it. This cannot be undone."
        size="sm"
        dismissible={false}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Cancel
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
                toast({ title: 'THOTH was reset', description: 'Starter content was restored.' })
              }}
            >
              Delete everything
            </Button>
          </>
        }
      />
    </Page>
  )
}
