import type { SourceCapture, SourceId, SourceProject } from './types'

const orthosCapture = (file: string, title: string): SourceCapture => ({ src: `/sources/orthos/${file}.png`, title })

export const sourceProjects: SourceProject[] = [
  {
    id: 'orthos',
    name: 'Orthos UI',
    kind: 'Component library',
    summary:
      'A dependency-free component library in plain HTML, CSS and JavaScript, activated with data-ac attributes. The broadest of the three sources: 81 component pages, 69 scripted behaviours and 4 screen templates.',
    stack: ['HTML', 'CSS (--ac-* tokens)', 'Vanilla JS (IIFE)', '<dialog> + Popover API', 'Hugeicons (inlined)'],
    license: {
      label: 'No licence file',
      detail: 'All rights reserved by the owner. Rebuilt independently unless the owner authorises a copy, item by item.',
    },
    runnable: { static: true, detail: 'Runs as static files — captured read-only at 1440×900.' },
    entryPoints: ['src/orthos.css', 'src/orthos.js', 'site/demos*.js', 'docs/componentes.md'],
    strengths: [
      'Advanced form controls: money, phone, password rules, number, tags, date range',
      'State feedback: result pages, long waits, syncing, banner queues, promise toasts',
      'A whole motion family: text effects, 3D marquees, tilt, flip, aurora, halftone',
      'Native <dialog> and Popover API — the same platform base as THOTH',
    ],
    cautions: [
      'Global CSS: tokens on :root and a reduced-motion rule with !important on .ac *',
      'Imperative DOM (innerHTML, nodes moved to <body>) with no destroy — never load it into the THOTH document',
      'Light by default; THOTH is dark by default',
    ],
    doc: 'docs/reference-ecosystem/orthos-analysis.md',
    analyzedAt: '2026-11-14',
    captures: [
      orthosCapture('table', 'Data table'),
      orthosCapture('stats', 'Stat cards'),
      orthosCapture('charts', 'Charts: area, bars and goal'),
      orthosCapture('command', 'Command palette'),
      orthosCapture('sheet', 'Side sheet'),
      orthosCapture('toast', 'Toasts'),
      orthosCapture('combobox', 'Combobox'),
      orthosCapture('datepicker', 'Date picker'),
      orthosCapture('people', 'People and tags picker'),
      orthosCapture('dirty', 'Unsaved changes bar'),
      orthosCapture('tour', 'Guided tour'),
    ],
  },
  {
    id: '4selet-v2',
    name: '4Selet V2',
    kind: 'SaaS product',
    summary:
      'A multi-tenant SaaS for selling digital products. The interface is server-rendered Blade with Bootstrap 5, jQuery and a large hand-written stylesheet — the most distant stack, but rich in product patterns.',
    stack: ['Laravel 12 · Blade', 'Bootstrap 5', 'jQuery 3.7', 'main.css (~40k lines)', 'Lucide + Phosphor'],
    license: {
      label: 'Proprietary',
      detail: 'No licence file. The "MIT" in composer.json is inherited from the laravel/laravel skeleton, not granted by the authors.',
    },
    runnable: { static: false, detail: 'Needs PHP, Composer, PostgreSQL and a .env — documented from the code.' },
    entryPoints: ['resources/views/components/**', 'public/assets/css/main.css', 'public/assets/js/*.js'],
    strengths: [
      'KPI cards with delta, sparkline and meter',
      'Two-layer surface (LayerCard) used across cards, tables and sections',
      'Settings sections with an unsaved-changes bar',
      'Filter bars that collapse into a sheet, detail in a side sheet, customisable dashboard grid',
    ],
    cautions: [
      'Opposite paradigm (server DOM + jQuery): nothing is portable as code',
      'Tailwind-named classes that are not real Tailwind',
      'Accessibility debts not to replicate: fixed ids, missing aria-invalid, nested interactive elements',
    ],
    doc: 'docs/reference-ecosystem/4selet-v2-analysis.md',
    analyzedAt: '2026-11-14',
  },
  {
    id: '4squad',
    name: '4Squad',
    kind: 'SaaS product',
    summary:
      'A creator-management product whose frontend shares THOTH’s base stack. Its own component base and admin console are the strongest reference for management screens and for disciplined data states and feedback.',
    stack: ['React 19', 'TanStack Start', 'Tailwind CSS 4', 'Radix (4 packages)', 'Hugeicons'],
    license: {
      label: 'Proprietary',
      detail: 'No licence file; package.json is private. Rebuilt independently unless the owner authorises a copy.',
    },
    runnable: { static: false, detail: 'Needs dependencies, the API and a team session (/base answers 404 otherwise) — documented from the code.' },
    entryPoints: ['frontend/src/components/base', 'frontend/src/routes/base.tsx', '.claude/skills/frontend/reference/componentes.md'],
    strengths: [
      'Admin shell, team, roles and permission tree, approvals, agenda',
      'A fixed feedback hierarchy and four mandatory data states',
      'Touch-first details: 44px targets, drag-to-close drawers, svh heights',
      'Visual regression at 8 widths including interactive states',
    ],
    cautions: [
      '~17 overlay pieces depend on Radix, which THOTH does not use',
      'Props and copy in Portuguese; some pieces carry business text',
      'Domain pieces (Instagram previews, AI cost buttons) are not reusable',
    ],
    doc: 'docs/reference-ecosystem/4squad-analysis.md',
    analyzedAt: '2026-11-14',
  },
]

export const getSourceProject = (id: string) => sourceProjects.find((s) => s.id === id)

export const isSourceId = (id: unknown): id is SourceId => sourceProjects.some((s) => s.id === id)

/** Short monogram used on compact badges. */
export const sourceMonogram: Record<SourceId, string> = {
  orthos: 'OR',
  '4selet-v2': '4S',
  '4squad': '4Q',
}
