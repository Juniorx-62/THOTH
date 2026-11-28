/**
 * App.tsx from a component's usage snippet: the imports, then the JSX inside <main>.
 * Shared by the export (components without a hand-written sandbox app) and by the
 * Área de testes, which opens the editor with the props chosen in Propriedades.
 */
export function appFromUsage(usage: string) {
  const lines = usage.split('\n')
  const cut = lines.findIndex((l) => l.trim() && !/^\s*import\s/.test(l))
  const imports = lines.slice(0, cut).filter((l) => l.trim()).join('\n')
  const jsx = lines.slice(cut).join('\n').trim()
  return `${imports}

export default function App() {
  return (
    <main className="grid min-h-screen place-items-center p-8">
${jsx.replace(/^/gm, '      ')}
    </main>
  )
}
`
}
