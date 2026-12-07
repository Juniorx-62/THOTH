import type { ReactNode } from 'react'
import type { ComponentDefinition } from '~/catalog/types'
import { SectionHeader } from '~/components/app/PageHeader'
import { isAvailable } from '~/features/export/types'
import type { ExportState } from '~/features/export/use-export'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDef = ComponentDefinition<any>

/** The `import` lines at the top of a usage snippet, and the rest. */
function splitUsage(code: string) {
  const lines = code.split('\n')
  const imports = lines.filter((l) => /^import\s/.test(l))
  const body = lines.filter((l) => !/^import\s/.test(l)).join('\n').trim()
  return { imports: imports.join('\n'), body }
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary/14 text-xs font-semibold text-primary-emphasis">
        {n}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h3 className="text-sm font-semibold text-fg">{title}</h3>
        {children}
      </div>
    </li>
  )
}

const code = (text: string) => (
  <pre tabIndex={0} className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-3 font-mono text-xs leading-relaxed text-fg">
    {text}
  </pre>
)

/** "./Button" → "./components/button/Button": the same rewrite the export makes, from the component's own files. */
function rewriteImports(code: string, def: AnyDef) {
  const index = new Map(def.files.map((f) => [f.name.replace(/\.(t|j)sx?$/, ''), f.path.replace(/\.(t|j)sx?$/, '')]))
  return code.replace(/(from\s+['"])\.\/([\w-]+)(['"])/g, (m, a: string, name: string, b: string) => {
    const target = index.get(name)
    return target ? `${a}./${target}${b}` : m
  })
}

/**
 * Step-by-step guide for one component, the only one on the page: install, set up the theme, copy the files
 * keeping their folders, import and use. Paths, packages and the snippet come from the React export (the same
 * "Como usar" of the code panel and the same files of the .zip), so the guide never contradicts the code.
 * Until the export loads, the paths come from the component's own files with the same rewrite.
 */
export function PieceTutorial({ def, props, exp }: { def: AnyDef; props: Record<string, unknown>; exp?: ExportState }) {
  const impl = exp?.bundle?.react
  const ready = impl && isAvailable(impl) ? impl : undefined
  const usage = ready?.files.find((f) => f.path === 'src/usage.tsx')?.code ?? rewriteImports(def.usage(props), def)
  const { imports, body } = splitUsage(usage)
  const sources = ready ? ready.files.filter((f) => f.role === 'source').map((f) => f.path.replace(/^src\//, '')) : def.files.map((f) => f.path)
  const theme = ready?.files.find((f) => f.role === 'style')?.path.replace(/^src\//, '')
  let n = 0
  return (
    <section aria-labelledby="tutorial-h" id="passo-a-passo" className="min-w-0 scroll-mt-24">
      <SectionHeader id="tutorial-h" title="Passo a passo" />
      <ol className="flex flex-col gap-5">
        <Step n={++n} title="Instale o que ele usa">
          <p className="text-sm text-fg-muted">
            O projeto precisa de React e do Tailwind CSS 4.{ready?.install ? ' Depois, os pacotes desta peça:' : ready ? ' Esta peça não pede outros pacotes.' : ''}
          </p>
          {ready?.install && code(ready.install)}
          <p className="text-sm text-fg-muted">
            No CSS de entrada, importe o tema do THOTH depois do Tailwind (o arquivo vem junto):
          </p>
          {code(`@import "tailwindcss";\n@import "./thoth-theme.css";`)}
        </Step>
        <Step n={++n} title="Copie os arquivos mantendo as pastas">
          <p className="text-sm text-fg-muted">
            Copie para dentro de <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-fg">src/</code> {sources.length === 1 ? 'o arquivo' : `os ${sources.length} arquivos`}
            {theme ? ' e o tema' : ''}, com as mesmas pastas: os imports entre eles são relativos. O botão &quot;Baixar .zip&quot; do painel de código traz tudo já no lugar.
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {[...sources, ...(theme ? [theme] : [])].map((path) => (
              <li key={path} className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-xs [overflow-wrap:anywhere] text-fg-muted">
                {path}
              </li>
            ))}
          </ul>
        </Step>
        {imports && (
          <Step n={++n} title="Importe">
            <p className="text-sm text-fg-muted">No arquivo onde a peça aparece. Os caminhos partem de um arquivo em src/ (como src/App.tsx); de outra pasta, ajuste o começo do caminho.</p>
            {code(imports)}
          </Step>
        )}
        <Step n={++n} title="Use na tela">
          <p className="text-sm text-fg-muted">Este é o código com as propriedades que estão na prévia agora; mude a prévia e ele muda junto. É o mesmo de &quot;Como usar&quot;, no painel de código.</p>
          {code(body)}
        </Step>
        {(def.variants.length > 0 || def.states?.length) && (
          <Step n={++n} title="Escolha a variação ou o estado">
            <p className="text-sm text-fg-muted">
              {def.variants.length > 0 && <>Variações prontas: {def.variants.map((v) => v.name).join(', ')}. </>}
              {def.states?.length ? <>Estados para conferir: {def.states.map((v) => v.name).join(', ')}.</> : null}
            </p>
          </Step>
        )}
        {def.a11y && def.a11y.length > 0 && (
          <Step n={++n} title="Confira a acessibilidade">
            {/* The rules themselves are in "Teclado e leitores de tela", above: no second copy here. */}
            <a
              href="#teclado"
              onClick={() => {
                const rules = document.getElementById('teclado-regras')
                if (rules instanceof HTMLDetailsElement) rules.open = true
              }}
              className="inline-flex min-h-6 w-fit items-center text-sm text-primary-emphasis hover:underline"
            >
              {def.a11y.length === 1 ? 'Ver a regra de teclado e leitor de tela' : `Ver as ${def.a11y.length} regras de teclado e leitor de tela`}
            </a>
          </Step>
        )}
      </ol>
    </section>
  )
}
