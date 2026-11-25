# Implementar tela: Lista de primeiros passos

> Especificação gerada pelo THOTH em 25/11/2026, a partir do código-fonte do recurso. Tecnologia de destino: React (TSX).

## Objetivo

Cabeçalho de boas-vindas, progresso geral e uma lista de tarefas que destaca o próximo passo.

Modelo de tela do THOTH (categoria “Primeiros passos”). O resultado esperado é a tela completa, com a mesma hierarquia e o mesmo comportamento responsivo; os dados são de exemplo.

## Contexto visual

Grade: Coluna única · até 672 px.

Estrutura (de cima para baixo / da esquerda para a direita):

1. **Boas-vindas**: Saudação personalizada e o que esperar (“quatro passos”).
2. **Progresso**: Barra de progresso com rótulo.
3. **Lista de tarefas**: O próximo passo fica em destaque; os passos concluídos podem ser desfeitos.

Cores usadas (tokens do THOTH):

| Token | Tema escuro | Tema claro |
|---|---|---|
| `--color-background` | #0B0B0A | #F7F6F2 |
| `--color-surface` | #131312 | #FFFFFF |
| `--color-surface-elevated` | #191917 | #FFFFFF |
| `--color-surface-overlay` | #1D1D1B | #FFFFFF |
| `--color-muted` | #232320 | #EEECE6 |
| `--color-border` | #262623 | #E3E1DA |
| `--color-border-strong` | #363531 | #D2CFC6 |
| `--color-fg` | #EDEBE5 | #1A1916 |
| `--color-fg-muted` | #A19F97 | #5C5A54 |
| `--color-fg-subtle` | #86847C | #6B6862 |
| `--color-primary` | #3F63E6 | #2B4FD8 |
| `--color-primary-hover` | #4969E8 | #2443BC |
| `--color-primary-fg` | #FFFFFF | #FFFFFF |
| `--color-primary-emphasis` | #8EA6FF | #2A4CC2 |
| `--color-secondary` | #232320 | #EEECE6 |
| `--color-secondary-hover` | #2C2C29 | #E5E3DC |
| `--color-secondary-fg` | #EDEBE5 | #1A1916 |
| `--color-accent` | #D4AA5E | #9A6B1E |
| `--color-success` | #45B97C | #186C42 |
| `--color-warning` | #F08A3E | #954908 |
| `--color-error` | #F2555A | #AF272F |
| `--color-ring` | #5B7FF5 | #2B4FD8 |

## Tecnologia de destino

React (TSX).

Há uma implementação pronta nesta tecnologia (abaixo). Portabilidade: Portátil com dependências.

## Comportamento esperado

Os componentes da tela (botões, campos, abas, tabelas…) seguem o comportamento padrão de cada um; o código de referência traz todos.

Requisitos de tela completa:

- Marcos da página: header, nav, main, aside e footer; um único h1 e títulos em ordem.
- Regiões na ordem da tabela de estrutura; a ordem do HTML segue a ordem de leitura.
- Os dados são de exemplo: deixe-os em constantes ou props, fáceis de trocar pelos do sistema.

## Propriedades

A tela não recebe propriedades: os dados são constantes no próprio arquivo. Transforme-os em props ou ligue-os à sua fonte de dados.

## Responsividade

Responde ao espaço disponível (container queries) em 375, 768 e 1280 px; nada rola de lado.

## Acessibilidade

- Siga o padrão WAI-ARIA correspondente; tudo que funciona com o mouse funciona pelo teclado.

## Dependências

- `react` 19.3.1: Biblioteca de interface.
- `react-dom` 19.3.1: Renderização no navegador (e portais, nos componentes flutuantes).
- `@hugeicons/core-free-icons` 4.4.0: Ícones usados (conjunto gratuito, MIT).
- `@hugeicons/react` 1.1.10: Componente que desenha os ícones.
- `tailwindcss` 4: As classes do código são do Tailwind CSS 4.
- `@tailwindcss/vite` 4: Plugin do Tailwind para o Vite (ou use @tailwindcss/postcss em outro bundler).
- `thoth-theme.css`: Tokens, utilitários e animações do THOTH (incluído na exportação).
- `@fontsource-variable/geist` (opcional): Fonte Geist (e @fontsource-variable/geist-mono). Sem ela, vale a fonte do sistema.

Instalação: `npm install @hugeicons/core-free-icons @hugeicons/react`

## Referência de implementação

Código pronto em React (TSX). Os caminhos indicam a estrutura de pastas esperada.

As classes de cor e tamanho (bg-surface, text-fg, h-control-md…) vêm do tema do THOTH (`thoth-theme.css`, Tailwind CSS 4). Mapeie-as para os tokens do projeto; a tabela de cores acima traz os valores.

### `src/layouts/screens/Onboarding.tsx`

```tsx
import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, GitBranchIcon, PaintBoardIcon, Rocket01Icon, Tick02Icon, UserAdd01Icon } from '@hugeicons/core-free-icons'
import { Button } from '../../components/button/Button'
import { Progress } from '../../components/progress/Progress'

const tasks = [
  { id: 'repo', title: 'Conectar um repositório', desc: 'Importe do GitHub ou do GitLab para ativar as prévias.', icon: GitBranchIcon },
  { id: 'brand', title: 'Definir as cores da marca', desc: 'Os tokens chegam a todas as páginas geradas.', icon: PaintBoardIcon },
  { id: 'team', title: 'Convidar a equipe', desc: 'Editores podem publicar; leitores podem comentar.', icon: UserAdd01Icon },
  { id: 'deploy', title: 'Fazer a primeira publicação', desc: 'Envie para a branch main e acompanhe o build.', icon: Rocket01Icon },
]

/** Onboarding checklist: welcome header, progress, actionable steps. */
export default function OnboardingLayout() {
  const [done, setDone] = useState<string[]>(['repo'])
  const pct = Math.round((done.length / tasks.length) * 100)
  return (
    <div className="@container min-h-full bg-background p-4 text-fg @3xl:p-10">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <header className="flex flex-col gap-2">
          <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Primeiros passos</span>
          <h1 className="text-2xl font-semibold tracking-tight">Boas-vindas à Northwind, Ana</h1>
          <p className="text-sm text-fg-muted">Quatro passos para deixar seu espaço de trabalho pronto. Você pode voltar a esta lista quando quiser.</p>
        </header>
        <Progress label={`${done.length} de ${tasks.length} concluídos`} value={pct} showValue />
        <ol className="flex flex-col gap-2">
          {tasks.map((t, i) => {
            const complete = done.includes(t.id)
            const next = !complete && tasks.findIndex((x) => !done.includes(x.id)) === i
            return (
              <li
                key={t.id}
                className={`flex items-center gap-4 rounded-xl border p-4 transition-colors ${next ? 'border-primary/50 bg-primary/6' : 'border-border bg-surface'}`}
              >
                <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${complete ? 'bg-success/15 text-success' : 'bg-muted text-fg-muted'}`}>
                  {complete ? <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-4" /> : <HugeiconsIcon icon={t.icon} aria-hidden className="size-4" />}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className={`text-sm font-medium ${complete ? 'text-fg-muted line-through' : ''}`}>{t.title}</span>
                  <span className="text-xs text-fg-subtle">{t.desc}</span>
                </div>
                {complete ? (
                  <button className="text-xs text-fg-subtle hover:text-fg" onClick={() => setDone((d) => d.filter((x) => x !== t.id))}>
                    Desfazer
                  </button>
                ) : (
                  <Button size="sm" variant={next ? 'primary' : 'secondary'} rightIcon={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden />} onClick={() => setDone((d) => [...d, t.id])}>
                    {next ? 'Começar' : 'Fazer'}
                  </Button>
                )}
              </li>
            )
          })}
        </ol>
        {pct === 100 && <p className="rounded-lg border border-success/30 bg-success/8 px-3 py-2 text-sm text-success">Tudo certo! Seu espaço de trabalho está pronto.</p>}
      </div>
    </div>
  )
}
```

### `src/components/button/Button.tsx`

```tsx
import { useEffect, useId, useState, type ButtonHTMLAttributes, type MouseEvent, type ReactNode, type Ref } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { LoaderCircleIcon, SquareLock01Icon } from '@hugeicons/core-free-icons'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

const base =
  'relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-medium ' +
  'transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-standard ' +
  'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-wait aria-busy:active:translate-y-0 active:translate-y-px ' +
  '[&_svg]:pointer-events-none [&_svg]:shrink-0'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-fg shadow-xs hover:bg-primary-hover',
  secondary: 'border border-border bg-secondary text-secondary-fg shadow-highlight hover:bg-secondary-hover',
  outline: 'border border-border-strong text-fg hover:border-fg-subtle hover:bg-muted',
  ghost: 'text-fg-muted hover:bg-muted hover:text-fg',
  // The tint stays light so the red text keeps 4.5:1 on every surface, also on hover.
  destructive: 'border border-error/30 bg-error/8 text-error hover:border-error/60',
  link: 'h-auto! px-0! text-primary-emphasis underline-offset-4 hover:underline',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-control-sm rounded-md px-2.5 text-sm [&_svg]:size-3.5',
  md: 'h-control-md rounded-md px-3 text-sm [&_svg]:size-4',
  lg: 'h-control-lg rounded-lg px-4 text-base [&_svg]:size-4',
  icon: 'size-control-md rounded-md [&_svg]:size-4',
  'icon-sm': 'size-control-sm rounded-md [&_svg]:size-3.5',
}

/** Class recipe — use it to style links or other elements as buttons. */
export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cx(base, variants[variant], sizes[size], className)
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  fullWidth?: boolean
  /**
   * Instead of a silent disabled button: keep it focusable, explain what is
   * missing on hover, focus or click, and never run onClick.
   */
  disabledReason?: string
  ref?: Ref<HTMLButtonElement>
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth,
  disabled,
  className,
  children,
  type = 'button',
  disabledReason,
  onClick,
  ...props
}: ButtonProps) {
  const reasonId = useId()
  const [explain, setExplain] = useState(false)
  const blocked = !!disabledReason && !disabled && !loading

  useEffect(() => {
    if (!explain) return
    const t = setTimeout(() => setExplain(false), 2600)
    return () => clearTimeout(t)
  }, [explain])

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    // Busy, not disabled: a disabled button drops the keyboard focus to the
    // page while the action runs. It stays focusable and ignores clicks
    // (and form submission) until it finishes.
    if (loading) {
      e.preventDefault()
      return
    }
    if (blocked) {
      e.preventDefault()
      setExplain(true)
      return
    }
    onClick?.(e)
  }

  return (
    <button
      type={type}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={blocked || loading || undefined}
      aria-describedby={blocked ? reasonId : undefined}
      onClick={handleClick}
      onBlur={() => setExplain(false)}
      className={buttonClasses(variant, size, cx('group/btn', fullWidth && 'w-full', blocked && 'cursor-not-allowed opacity-60 active:translate-y-0', className))}
      {...props}
    >
      {loading ? <HugeiconsIcon icon={LoaderCircleIcon} className="animate-spin" aria-hidden /> : blocked ? <HugeiconsIcon icon={SquareLock01Icon} aria-hidden /> : leftIcon}
      {children}
      {rightIcon}
      {blocked && (
        <span
          id={reasonId}
          role="tooltip"
          className={cx(
            'pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-60 -translate-x-1/2 rounded-md border border-border-strong bg-surface-overlay px-2.5 py-1.5 text-left text-xs font-normal whitespace-normal text-fg shadow-lg transition-opacity duration-150',
            explain ? 'opacity-100' : 'opacity-0 group-hover/btn:opacity-100 group-focus-visible/btn:opacity-100',
          )}
        >
          {disabledReason}
        </span>
      )}
    </button>
  )
}
```

### `src/components/progress/Progress.tsx`

```tsx
import { useEffect, useId, useState } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type ProgressTone = 'primary' | 'success' | 'warning' | 'error' | 'accent'

const fills: Record<ProgressTone, string> = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  accent: 'bg-accent',
}

export interface ProgressProps {
  /** 0–max. Omit for indeterminate. */
  value?: number
  max?: number
  label?: string
  showValue?: boolean
  size?: 'sm' | 'md' | 'lg'
  tone?: ProgressTone
  /**
   * Indeterminate only: render nothing for this many ms, so fast responses
   * never flash a loader. 250 ms is a good default for area loads.
   */
  delay?: number
  className?: string
}

const heights = { sm: 'h-1', md: 'h-1.5', lg: 'h-2.5' }

export function Progress({ value, max = 100, label, showValue, size = 'md', tone = 'primary', delay = 0, className }: ProgressProps) {
  const id = useId()
  const indeterminate = value === undefined
  const [visible, setVisible] = useState(!indeterminate || delay <= 0)
  useEffect(() => {
    if (!indeterminate || delay <= 0) return setVisible(true)
    setVisible(false)
    const t = setTimeout(() => setVisible(true), delay)
    return () => clearTimeout(t)
  }, [indeterminate, delay])
  if (!visible) return null
  const pct = indeterminate ? 0 : Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className={cx('flex w-full flex-col gap-1.5', className)}>
      {(label || showValue) && (
        <div className="flex items-baseline justify-between gap-2 text-xs">
          {label && (
            <span id={id} className="font-medium text-fg">
              {label}
            </span>
          )}
          {showValue && !indeterminate && <span className="font-mono text-fg-muted tabular-nums">{Math.round(pct)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-labelledby={label ? id : undefined}
        aria-label={label ? undefined : 'Progresso'}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        className={cx('relative w-full overflow-hidden rounded-full bg-muted', heights[size])}
      >
        {indeterminate ? (
          <span
            className={cx('absolute inset-y-0 w-1/3 rounded-full', fills[tone])}
            style={{ animation: 'progress-indeterminate 1.3s cubic-bezier(0.65,0,0.35,1) infinite' }}
          />
        ) : (
          <span
            className={cx('block h-full rounded-full transition-[width] duration-500 ease-emphasized', fills[tone])}
            style={{ width: `${pct}%` }}
          />
        )}
        <style>{`@keyframes progress-indeterminate{0%{left:-35%}100%{left:100%}}`}</style>
      </div>
    </div>
  )
}

export interface MeterProps {
  /** Current amount, e.g. storage used. */
  value: number
  min?: number
  max?: number
  label: string
  /** Shown on the right; defaults to the percentage. */
  valueText?: string
  /** Above `high` turns warning; reaching `max` (or above `critical`) turns error. */
  high?: number
  critical?: number
  className?: string
}

/**
 * A measurement within a known range (storage, seats, quota) — not task
 * progress. A native <meter> carries the semantics; the visible bar is drawn
 * on top of it so it looks the same in every browser.
 */
export function Meter({ value, min = 0, max = 100, label, valueText, high, critical, className }: MeterProps) {
  const id = useId()
  const pct = Math.min(100, Math.max(0, ((value - min) / Math.max(1, max - min)) * 100))
  const tone: ProgressTone = value >= (critical ?? max) ? 'error' : high !== undefined && value > high ? 'warning' : 'primary'
  return (
    <div className={cx('flex w-full flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <label htmlFor={id} className="font-medium text-fg">
          {label}
        </label>
        <span className="font-mono text-fg-muted tabular-nums">{valueText ?? `${Math.round(pct)}%`}</span>
      </div>
      <div className="relative">
        <meter id={id} min={min} max={max} value={value} high={high} optimum={min} aria-valuetext={valueText} className="absolute inset-0 size-full opacity-0" />
        <div aria-hidden className={cx('w-full overflow-hidden rounded-full bg-muted', heights.md)}>
          <span className={cx('block h-full rounded-full transition-[width] duration-500 ease-emphasized', fills[tone])} style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  )
}
```

### `src/App.tsx` (Exemplo (App.tsx))

```tsx
import Screen from './layouts/screens/Onboarding'

export default function App() {
  return <Screen />
}
```

## Instruções de implementação

Implemente esse recurso no projeto atual, respeitando sua arquitetura, identidade visual, tecnologias e convenções existentes.

1. Antes de implementar, analise a estrutura do projeto de destino: framework, pasta de componentes, sistema de estilos (Tailwind, CSS Modules, CSS puro…), tokens de cor e tipografia, ícones e convenções de nome.
2. Crie o componente como componente React com TypeScript, tipando as propriedades. Use os tokens e utilitários do projeto no lugar das classes de token do THOTH (a tabela de tokens acima mostra os valores originais).
3. Reproduza o comportamento, os estados e a acessibilidade descritos acima. Quando algo não for possível na tecnologia de destino, diga o que ficou diferente.
4. Não faça refatorações desnecessárias e não altere funcionalidades que não estejam relacionadas à tarefa.
5. Valide a implementação em execução real: teclado, leitor de tela (nomes e anúncios), 375 px e 1280 px de largura, tema claro e escuro (se o projeto tiver) e o console sem erros.

## Critérios de aceite

- Funciona com as variações e os estados descritos, com os dados reais do projeto.
- Marcos da página: header, nav, main, aside e footer; um único h1 e títulos em ordem.
- Regiões na ordem da tabela de estrutura; a ordem do HTML segue a ordem de leitura.
- Sem erros no console; sem rolagem lateral em 375 px.
- Usa as convenções, os tokens e as dependências que o projeto já tem.
