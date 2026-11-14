import { useState } from 'react'
import { Lock } from 'lucide-react'
import { Button } from '../../components/button/Button'
import { Checkbox } from '../../components/checkbox/Checkbox'

const roles = ['Owner', 'Admin', 'Editor', 'Viewer'] as const
const groups = [
  { name: 'Projects', perms: ['View projects', 'Create projects', 'Delete projects'] },
  { name: 'Deployments', perms: ['Trigger deploys', 'Promote to production', 'Roll back'] },
  { name: 'Workspace', perms: ['Invite members', 'Manage billing', 'Edit SSO'] },
]

const initial: Record<string, string[]> = {
  Owner: groups.flatMap((g) => g.perms),
  Admin: ['View projects', 'Create projects', 'Delete projects', 'Trigger deploys', 'Promote to production', 'Roll back', 'Invite members'],
  Editor: ['View projects', 'Create projects', 'Trigger deploys'],
  Viewer: ['View projects'],
}

/** Permissions matrix: roles × capabilities, grouped, with locked owner column. */
export default function PermissionsLayout() {
  const [grants, setGrants] = useState(initial)
  const [dirty, setDirty] = useState(false)
  const toggle = (role: string, perm: string, v: boolean) => {
    setGrants((g) => ({ ...g, [role]: v ? [...g[role], perm] : g[role].filter((p) => p !== perm) }))
    setDirty(true)
  }
  return (
    <div className="@container min-h-full bg-background p-4 text-fg @3xl:p-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-4">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Roles & permissions</h1>
            <p className="text-sm text-fg-muted">Owners always have every permission.</p>
          </div>
          <Button disabled={!dirty} onClick={() => setDirty(false)}>
            Save changes
          </Button>
        </header>
        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          <table className="w-full min-w-[560px] text-sm">
            <caption className="sr-only">Permissions by role</caption>
            <thead>
              <tr className="border-b border-border bg-background-subtle">
                <th scope="col" className="px-4 py-3 text-left font-mono text-[11px] font-medium tracking-[0.08em] text-fg-subtle uppercase">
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
                  <th colSpan={roles.length + 1} scope="colgroup" className="bg-muted/40 px-4 py-1.5 text-left font-mono text-[11px] font-medium tracking-[0.08em] text-fg-subtle uppercase">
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
                          {r === 'Owner' ? (
                            <Lock className="size-3.5 text-fg-subtle" aria-label="Always granted" />
                          ) : (
                            <Checkbox aria-label={`${r}: ${p}`} checked={grants[r].includes(p)} onCheckedChange={(v) => toggle(r, p, v)} />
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
      </div>
    </div>
  )
}
