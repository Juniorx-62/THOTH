import type { CodeExample } from '../types'

/** Starter projects for the Code Playground. */
export const exampleRegistry: CodeExample[] = [
  {
    id: 'react-motion-list',
    title: 'Lista de tarefas animada',
    description: 'Estado do React, entrada e saída com AnimatePresence e animação de layout. Carrega o Motion pelo esm.sh.',
    mode: 'react',
    tags: ['react', 'motion', 'lista', 'AnimatePresence'],
    files: [
      {
        name: 'App.tsx',
        content: `import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon, Cancel01Icon } from '@hugeicons/core-free-icons'

export default function App() {
  const [items, setItems] = useState(['Ajustar a curva', 'Exportar os tokens', 'Publicar'])
  const [text, setText] = useState('')

  const add = () => {
    if (!text.trim()) return
    setItems((list) => [text.trim(), ...list])
    setText('')
    console.log('adicionada', text)
  }

  return (
    <main className="mx-auto flex max-w-sm flex-col gap-4 p-8">
      <h1 className="text-xl font-semibold tracking-tight">Tarefas</h1>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); add() }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Nova tarefa"
          className="h-9 flex-1 rounded-md border border-border-strong bg-surface px-3 text-sm outline-none focus:border-primary"
        />
        <button className="grid size-9 place-items-center rounded-md bg-primary text-primary-fg">
          <HugeiconsIcon icon={Add01Icon} aria-hidden className="size-4" />
        </button>
      </form>
      <ul className="flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.li
              key={item}
              layout
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 24 }}
              className="flex items-center justify-between rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            >
              {item}
              <button onClick={() => setItems((l) => l.filter((x) => x !== item))} className="text-fg-subtle hover:text-fg">
                <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-4" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </main>
  )
}
`,
      },
    ],
  },
  {
    id: 'react-multi-file',
    title: 'Componente em vários arquivos',
    description: 'O App importa um componente tipado de um segundo arquivo. Mostra como o editor de código encontra os arquivos locais.',
    mode: 'react',
    tags: ['react', 'typescript', 'módulos', 'propriedades'],
    files: [
      {
        name: 'App.tsx',
        content: `import { Meter } from './Meter'

export default function App() {
  return (
    <main className="grid min-h-screen place-items-center p-8">
      <div className="flex w-72 flex-col gap-5 rounded-xl border border-border bg-surface p-5">
        <Meter label="CPU" value={42} />
        <Meter label="Memória" value={78} tone="warning" />
        <Meter label="Disco" value={93} tone="error" />
      </div>
    </main>
  )
}
`,
      },
      {
        name: 'Meter.tsx',
        content: `interface MeterProps {
  label: string
  value: number
  tone?: 'primary' | 'warning' | 'error'
}

const fills = { primary: 'bg-primary', warning: 'bg-warning', error: 'bg-error' }

export function Meter({ label, value, tone = 'primary' }: MeterProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-fg-muted">{value}%</span>
      </div>
      <div role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className={'h-full rounded-full ' + fills[tone]} style={{ width: value + '%' }} />
      </div>
    </div>
  )
}
`,
      },
    ],
  },
  {
    id: 'html-stylus-loader',
    title: 'Indicador do estilete (só CSS)',
    description: 'O indicador de carregamento da marca THOTH em HTML e CSS puros. Funciona totalmente offline, sem dependências.',
    mode: 'html',
    tags: ['css', 'svg', 'keyframes', 'offline'],
    files: [
      {
        name: 'index.html',
        content: `<main class="stage">
  <svg viewBox="0 0 28 28" class="logo" role="img" aria-label="Carregando">
    <path class="stylus" d="M23.5 11.75V16.25H15C11.8 16.25 9.55 16.62 7.95 17.35C8.85 13.8 11.4 11.75 15 11.75Z" />
    <path class="ring" fill-rule="evenodd" d="M14 1.5a12.5 12.5 0 1 1 0 25a12.5 12.5 0 0 1 0-25Zm0 4.5a8 8 0 1 0 0 16a8 8 0 0 0 0-16Z" />
  </svg>
  <p>Escrevendo…</p>
</main>
`,
      },
      {
        name: 'styles.css',
        content: `.stage {
  min-height: 100vh;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 16px;
}
.logo { width: 72px; height: 72px; }
.ring { fill: var(--color-fg); }
.stylus {
  fill: var(--color-primary-emphasis);
  transform-origin: 23.5px 14px;
  animation: write 1.4s cubic-bezier(0.16, 1, 0.3, 1) infinite;
}
p {
  font: 500 11px/1 var(--font-mono);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-fg-subtle);
}
@keyframes write {
  0% { transform: scaleX(0); opacity: 0; }
  35% { opacity: 1; }
  60%, 100% { transform: scaleX(1); opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .stylus { animation: none; }
}
`,
      },
      { name: 'script.js', content: `console.log('Indicador montado às', new Date().toLocaleTimeString('pt-BR'))\n` },
    ],
  },
  {
    id: 'html-contrast-checker',
    title: 'Verificador de contraste',
    description: 'JavaScript puro que calcula o contraste WCAG entre duas cores escolhidas e mostra a nota na hora.',
    mode: 'html',
    tags: ['javascript', 'acessibilidade', 'wcag', 'cor'],
    files: [
      {
        name: 'index.html',
        content: `<main class="card">
  <h1>Verificador de contraste</h1>
  <div class="row">
    <label>Texto <input type="color" id="fg" value="#171717"></label>
    <label>Fundo <input type="color" id="bg" value="#fff21a"></label>
  </div>
  <div id="sample" class="sample">Um jabuti xereta viu dez cegonhas</div>
  <output id="result"></output>
</main>
`,
      },
      {
        name: 'styles.css',
        content: `body { display: grid; place-items: center; min-height: 100vh; }
.card { width: 320px; display: flex; flex-direction: column; gap: 14px; padding: 20px;
  border: 1px solid var(--color-border); border-radius: 14px; background: var(--color-surface); }
h1 { margin: 0; font-size: 16px; }
.row { display: flex; gap: 16px; font-size: 13px; color: var(--color-fg-muted); }
label { display: flex; align-items: center; gap: 8px; }
.sample { padding: 18px; border-radius: 10px; font-size: 18px; font-weight: 600; }
output { font: 13px var(--font-mono); }
`,
      },
      {
        name: 'script.js',
        content: `const $ = (id) => document.getElementById(id)

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

function update() {
  const fg = $('fg').value, bg = $('bg').value
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x)
  const ratio = (a + 0.05) / (b + 0.05)
  const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA só para texto grande' : 'Reprovado'
  $('sample').style.cssText = 'color:' + fg + ';background:' + bg
  $('result').textContent = ratio.toFixed(2) + ':1 · ' + grade
  console.info('contraste', ratio.toFixed(2), grade)
}

$('fg').addEventListener('input', update)
$('bg').addEventListener('input', update)
update()
`,
      },
    ],
  },
  {
    id: 'react-blank',
    title: 'Projeto React em branco',
    description: 'Um único App.tsx com o Tailwind e os tokens do THOTH prontos para usar.',
    mode: 'react',
    tags: ['react', 'ponto de partida'],
    files: [
      {
        name: 'App.tsx',
        content: `export default function App() {
  return (
    <main className="grid min-h-screen place-items-center p-8">
      <h1 className="text-2xl font-semibold tracking-tight">Olá, THOTH</h1>
    </main>
  )
}
`,
      },
    ],
  },
  {
    id: 'html-blank',
    title: 'Projeto HTML em branco',
    description: 'index.html, styles.css e script.js com as variáveis CSS do THOTH. Funciona offline.',
    mode: 'html',
    tags: ['html', 'css', 'javascript', 'ponto de partida'],
    files: [
      { name: 'index.html', content: `<main>\n  <h1>Olá, THOTH</h1>\n</main>\n` },
      { name: 'styles.css', content: `main {\n  min-height: 100vh;\n  display: grid;\n  place-items: center;\n}\n` },
      { name: 'script.js', content: `console.log('pronto')\n` },
    ],
  },
]

export const blankExample = (mode: 'react' | 'html') => exampleRegistry.find((e) => e.id === `${mode}-blank`)!
