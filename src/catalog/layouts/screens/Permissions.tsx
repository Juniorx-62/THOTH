import { useState } from 'react'
import { Lock, RotateCcw } from 'lucide-react'
import { Button } from '../../components/button/Button'
import { Checkbox } from '../../components/checkbox/Checkbox'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { SaveBar } from '../../components/save-bar/SaveBar'
import { useDirty } from '../../components/save-bar/use-dirty'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

const roles = ['Owner', 'Admin', 'Editor', 'Viewer'] as const
type Role = (typeof roles)[number]

/** Each group is a parent permission ("access the area"); children refine it. */
const groups = [
  { id: 'projects', name: 'Projects', perms: ['View projects', 'Create projects', 'Delete projects'] },
  { id: 'deploys', name: 'Deployments', perms: ['Trigger deploys', 'Promote to production', 'Roll back'] },
  { id: 'workspace', name: 'Workspace', perms: ['Invite members', 'Manage billing', 'Edit SSO'] },
]

/** Permissions that only the owner may hold — locked, with the reason shown. */
const ownerOnly: Record<string, string> = {
  'Manage billing': 'Only the owner can change billing.',
  'Edit SSO': 'SSO changes require the owner.',
}

const all = groups.flatMap((g) => g.perms)

const defaults: Record<Role, string[]> = {
  Owner: all,
  Admin: ['View projects', 'Create projects', 'Delete projects', 'Trigger deploys', 'Promote to production', 'Roll back', 'Invite members'],
  Editor: ['View projects', 'Create projects', 'Trigger deploys'],
  Viewer: ['View projects'],
}

const sorted = (list: string[]) => all.filter((p) => list.includes(p))

/**
 * Roles & permissions in two views. "By role" is a permission tree: checking
 * a permission grants its area, clearing the area clears everything in it,
 * partial areas show a mixed state, and locked items say why. "Matrix"
 * compares all roles at once. Both share one draft and one save bar.
 */
export default function PermissionsLayout() {
  const [view, setView] = useState<'role' | 'matrix'>('role')
  const [role, setRole] = useState<Role>('Editor')
  const [grants, setGrants] = useState(defaults)
  const { dirty, changed, baseline, commit } = useDirty(grants)
  const [saving, setSaving] = useState(false)

  const setRolePerms = (r: Role, perms: string[]) => setGrants((g) => ({ ...g, [r]: sorted(perms) }))

  const togglePerm = (r: Role, perm: string, on: boolean) => setRolePerms(r, on ? [...grants[r], perm] : grants[r].filter((p) => p !== perm))

  // Parent ↔ child propagation: the area checkbox sets every grantable child.
  const toggleGroup = (r: Role, group: (typeof groups)[number], on: boolean) => {
    const grantable = group.perms.filter((p) => !ownerOnly[p])
    setRolePerms(r, on ? [...new Set([...grants[r], ...grantable])] : grants[r].filter((p) => !group.perms.includes(p)))
  }

  const save = () => {
    setSaving(true)
    setTimeout(() => {
      commit()
      setSaving(false)
    }, 700)
  }

  const isDefault = (r: Role) => JSON.stringify(sorted(grants[r])) === JSON.stringify(sorted(defaults[r]))

  return (
    <div className="@container min-h-full bg-background p-4 text-fg @3xl:p-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-4">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Roles & permissions</h1>
            <p className="text-sm text-fg-muted">Owners always have every permission.</p>
          </div>
          <SegmentedControl
            label="View"
            size="sm"
            value={view}
            onValueChange={setView}
            options={[
              { value: 'role', label: 'By role' },
              { value: 'matrix', label: 'Matrix' },
            ]}
          />
        </header>

        {view === 'role' ? (
          <div className="grid gap-4 @3xl:grid-cols-[220px_1fr]">
            {/* Role list with a live "N of M" summary */}
            <ul aria-label="Roles" className="flex gap-1 overflow-x-auto [scrollbar-width:none] @3xl:flex-col">
              {roles.map((r) => (
                <li key={r} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setRole(r)}
                    aria-current={role === r || undefined}
                    className={cx(
                      'flex w-full flex-col items-start gap-0.5 rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                      role === r ? 'border-border-strong bg-surface' : 'border-transparent hover:bg-muted/50',
                    )}
                  >
                    <span className="flex items-center gap-1.5 text-sm font-medium">
                      {r}
                      {r === 'Owner' && <Lock className="size-3 text-fg-subtle" aria-label="Locked" />}
                      {JSON.stringify(sorted(grants[r])) !== JSON.stringify(sorted(baseline[r])) && (
                        <span aria-label="Unsaved changes" className="size-1.5 rounded-full bg-warning" />
                      )}
                    </span>
                    <span className="text-xs text-fg-subtle tabular-nums">
                      {grants[r].length} of {all.length} permissions
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <section aria-label={`${role} permissions`} className="rounded-xl border border-border bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
                <h2 className="text-sm font-medium">{role}</h2>
                {role === 'Owner' ? (
                  <span className="flex items-center gap-1.5 text-xs text-fg-subtle">
                    <Lock className="size-3" aria-hidden /> The owner role can’t be edited.
                  </span>
                ) : (
                  <Button size="sm" variant="ghost" leftIcon={<RotateCcw />} disabled={isDefault(role)} onClick={() => setRolePerms(role, defaults[role])}>
                    Reset to default
                  </Button>
                )}
              </div>
              <ul className="divide-y divide-border">
                {groups.map((g) => {
                  const granted = g.perms.filter((p) => grants[role].includes(p))
                  const locked = role === 'Owner'
                  // Full = everything this role may hold in the area; a mixed area checks fully on click.
                  const grantable = locked ? g.perms : g.perms.filter((p) => !ownerOnly[p])
                  const full = grantable.every((p) => granted.includes(p))
                  return (
                    <li key={g.id} className="px-4 py-3">
                      <Checkbox
                        label={<span className="font-medium">{g.name}</span>}
                        description={`${granted.length} of ${g.perms.length}`}
                        checked={full}
                        indeterminate={granted.length > 0 && !full}
                        disabled={locked}
                        onCheckedChange={(on) => toggleGroup(role, g, on)}
                      />
                      <ul className="mt-2 ml-2.5 flex flex-col gap-2 border-l border-border pl-5">
                        {g.perms.map((p) => {
                          const reason = !locked && ownerOnly[p]
                          return (
                            <li key={p} className="flex items-center gap-2">
                              <Checkbox
                                size="sm"
                                label={p}
                                checked={grants[role].includes(p)}
                                disabled={locked || !!reason}
                                onCheckedChange={(on) => togglePerm(role, p, on)}
                              />
                              {reason && (
                                <span className="flex items-center gap-1 text-2xs text-fg-subtle">
                                  <Lock className="size-3" aria-hidden />
                                  {reason}
                                </span>
                              )}
                            </li>
                          )
                        })}
                      </ul>
                    </li>
                  )
                })}
              </ul>
            </section>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            <table className="w-full min-w-[560px] text-sm">
              <caption className="sr-only">Permissions by role</caption>
              <thead>
                <tr className="border-b border-border bg-background-subtle">
                  <th scope="col" className="px-4 py-3 text-left font-mono text-2xs font-medium tracking-inscription text-fg-subtle uppercase">
                    Capability
                  </th>
                  {roles.map((r) => (
                    <th key={r} scope="col" className="w-24 px-2 py-3 text-center text-sm font-medium">
                      {r}
                    </th>
                  ))}
                </tr>
              </thead>
              {groups.map((g) => (
                <tbody key={g.name}>
                  <tr>
                    <th
                      colSpan={roles.length + 1}
                      scope="colgroup"
                      className="bg-muted/40 px-4 py-1.5 text-left font-mono text-2xs font-medium tracking-inscription text-fg-subtle uppercase"
                    >
                      {g.name}
                    </th>
                  </tr>
                  {g.perms.map((p) => (
                    <tr key={p} className="border-t border-border">
                      <th scope="row" className="px-4 py-2.5 text-left font-normal text-fg">
                        {p}
                      </th>
                      {roles.map((r) => (
                        <td key={r} className="px-2 py-2.5">
                          <div className="flex justify-center">
                            {r === 'Owner' || ownerOnly[p] ? (
                              grants[r].includes(p) ? (
                                <Lock className="size-3.5 text-fg-subtle" aria-label={`${r}: always granted`} />
                              ) : (
                                <span className="text-fg-subtle" aria-label={`${r}: not available`}>
                                  —
                                </span>
                              )
                            ) : (
                              <Checkbox aria-label={`${r}: ${p}`} checked={grants[r].includes(p)} onCheckedChange={(v) => togglePerm(r, p, v)} />
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        )}

        <SaveBar
          open={dirty}
          saving={saving}
          message={`Unsaved changes in ${changed.length === 1 ? '1 role' : `${changed.length} roles`}`}
          onSave={save}
          onDiscard={() => setGrants(baseline)}
        />
      </div>
    </div>
  )
}
