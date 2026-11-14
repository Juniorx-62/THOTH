import { Dialog, Kbd } from '~/components/ui'
import { useShell } from './shell-context'
import { allNavItems } from './navigation'

const general = [
  { keys: 'mod+k', label: 'Open search' },
  { keys: '/', label: 'Open search' },
  { keys: '?', label: 'Show this list' },
  { keys: 't', label: 'Toggle light / dark theme' },
  { keys: '[', label: 'Collapse or expand the sidebar' },
]

const contextual = [
  { keys: 'f', label: 'Favourite the open item (detail pages)' },
  { keys: 'r', label: 'Restart animation (Animation Lab)' },
  { keys: 'space', label: 'Play / pause animation (Animation Lab)' },
  { keys: 'mod+enter', label: 'Run code (Code Playground)' },
  { keys: 'mod+s', label: 'Save snippet (Code Playground)' },
  { keys: 'n', label: 'New reference (Inspiration)' },
]

function Group({ title, rows }: { title: string; rows: Array<{ keys: string; label: string }> }) {
  return (
    <section className="flex flex-col gap-1">
      <h3 className="inscription mb-1 text-fg-subtle">{title}</h3>
      {rows.map((r) => (
        <div key={r.keys + r.label} className="flex items-center justify-between gap-4 py-1 text-sm">
          <span className="text-fg-muted">{r.label}</span>
          <Kbd keys={r.keys} />
        </div>
      ))}
    </section>
  )
}

export function ShortcutsDialog() {
  const { shortcutsOpen, setShortcutsOpen } = useShell()
  return (
    <Dialog
      open={shortcutsOpen}
      onOpenChange={setShortcutsOpen}
      title="Keyboard shortcuts"
      description="Shortcuts are ignored while you type in a field."
      size="lg"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-6">
          <Group title="General" rows={general} />
          <Group title="In context" rows={contextual} />
        </div>
        <Group title="Go to" rows={allNavItems.map((n) => ({ keys: n.shortcut, label: n.label }))} />
      </div>
    </Dialog>
  )
}
