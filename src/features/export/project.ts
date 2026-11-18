/**
 * The ready-to-run project around an export: a clean Vite + React + TypeScript
 * app (Tailwind CSS 4 when the code needs it) or a plain HTML page. It goes in
 * the .zip and is exactly what scripts/check-exports.mjs builds and runs, so
 * the files people download are the files that were validated.
 */
import { KNOWN_VERSIONS } from '~/lib/code/dependencies'
import { THEME_FILE } from './theme'
import type { ExportFile } from './types'

/** Toolchain of the generated React project (the versions THOTH builds with; TypeScript is the stable 5.x line). */
export const TOOLCHAIN: Record<string, string> = {
  vite: '8.3.8',
  '@vitejs/plugin-react': '6.3.0',
  typescript: '5.9.3',
  '@types/react': '19.3.0',
  '@types/react-dom': '19.3.0',
  tailwindcss: '4.3.5',
  '@tailwindcss/vite': '4.3.5',
}

const sorted = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)))

export interface ReactProjectOptions {
  slug: string
  title: string
  /** npm packages the code imports (react and react-dom are always added). */
  packages: string[]
  tailwind: boolean
  /** Extra global CSS for the example page (added to src/index.css). */
  pageCss?: string
}

/** package.json, index.html, vite.config.ts, tsconfig.json, src/main.tsx and src/index.css. */
export function reactProject({ slug, title, packages, tailwind, pageCss }: ReactProjectOptions): ExportFile[] {
  const deps: Record<string, string> = { react: KNOWN_VERSIONS.react, 'react-dom': KNOWN_VERSIONS['react-dom'] }
  for (const p of packages) deps[p] = KNOWN_VERSIONS[p] ?? 'latest'
  const dev: Record<string, string> = {
    vite: TOOLCHAIN.vite,
    '@vitejs/plugin-react': TOOLCHAIN['@vitejs/plugin-react'],
    typescript: TOOLCHAIN.typescript,
    '@types/react': TOOLCHAIN['@types/react'],
    '@types/react-dom': TOOLCHAIN['@types/react-dom'],
    ...(tailwind ? { tailwindcss: TOOLCHAIN.tailwindcss, '@tailwindcss/vite': TOOLCHAIN['@tailwindcss/vite'] } : {}),
  }
  const pkg = {
    name: slug,
    private: true,
    type: 'module',
    scripts: { dev: 'vite', build: 'tsc --noEmit && vite build', preview: 'vite preview' },
    dependencies: sorted(deps),
    devDependencies: sorted(dev),
  }
  return [
    { path: 'package.json', role: 'project', code: `${JSON.stringify(pkg, null, 2)}\n` },
    {
      path: 'index.html',
      role: 'project',
      code: `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
    },
    {
      path: 'vite.config.ts',
      role: 'project',
      code: `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
${tailwind ? "import tailwindcss from '@tailwindcss/vite'\n" : ''}
export default defineConfig({
  plugins: [react()${tailwind ? ', tailwindcss()' : ''}],
})
`,
    },
    {
      path: 'tsconfig.json',
      role: 'project',
      code: `${JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2022',
            lib: ['ES2023', 'DOM', 'DOM.Iterable'],
            module: 'ESNext',
            moduleResolution: 'bundler',
            jsx: 'react-jsx',
            strict: true,
            skipLibCheck: true,
            isolatedModules: true,
            noEmit: true,
            types: ['vite/client'],
          },
          include: ['src'],
        },
        null,
        2,
      )}\n`,
    },
    {
      path: 'src/main.tsx',
      role: 'project',
      // With Motion, reducedMotion="user" makes every animation follow the system's
      // "reduce motion" setting (useReducedMotionConfig() reads it too), as in THOTH.
      code: packages.includes('motion')
        ? `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* As animações seguem a opção "reduzir movimento" do sistema. */}
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)
`
        : `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
`,
    },
    {
      path: 'src/index.css',
      role: 'project',
      code: [
        ...(tailwind ? ['@import "tailwindcss";', `@import "./${THEME_FILE}";`, ''] : []),
        ...(pageCss ? [pageCss.trim(), ''] : []),
      ].join('\n') || '/* Estilos globais do projeto. */\n',
    },
  ]
}

/** Plain HTML page that links the component's CSS and JS files. */
export function htmlPage({ title, css, js, body, inlineScript }: { title: string; css: string[]; js: string[]; body: string; inlineScript?: string }) {
  return [
    '<!doctype html>',
    '<html lang="pt-BR">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    `  <title>${title}</title>`,
    ...css.map((href) => `  <link rel="stylesheet" href="${href}">`),
    '</head>',
    '<body class="ac">',
    body
      .split('\n')
      .map((l) => (l.trim() ? `  ${l}` : l))
      .join('\n'),
    ...js.map((src) => `  <script src="${src}"></script>`),
    ...(inlineScript ? ['  <!-- Só da demonstração: simula o que a sua aplicação faria. -->', '  <script>', inlineScript.trim().replace(/^/gm, '    '), '  </script>'] : []),
    '</body>',
    '</html>',
    '',
  ].join('\n')
}
