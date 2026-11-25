# Implementar componente: Botão

> Especificação gerada pelo THOTH em 25/11/2026, a partir do código-fonte do recurso. Tecnologia de destino: React (TSX).

## Objetivo

Dispara uma ação, como salvar, criar ou enviar. Tem seis estilos, cinco tamanhos, ícones, estado de carregamento que mantém a largura e um modo bloqueado que explica o que falta.

Tipo: ação (botão) (categoria “Botões” do THOTH; nome no código: `Button`). O resultado esperado é o mesmo componente funcionando no projeto de destino, com as variações, os estados e a acessibilidade abaixo.

Palavras-chave: ação, cta, carregando, ícone, enviar, motivo do bloqueio, button.

## Contexto visual

Posição na demonstração: centralizado, com largura própria.
Tema escuro por padrão, com variante clara; cantos arredondados de 6 a 14 px, bordas finas (1 px) e sombras suaves; tipografia Geist (ou a fonte do sistema), texto base de 14 px e controles de 28, 32 ou 40 px de altura.

Cores usadas (tokens do THOTH; no seu projeto, use os equivalentes):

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
| `--color-error` | #F2555A | #AF272F |
| `--color-ring` | #5B7FF5 | #2B4FD8 |

## Tecnologia de destino

React (TSX).

Há uma implementação pronta nesta tecnologia (abaixo). Portabilidade: Portátil com dependências.

## Comportamento esperado

- Variação “Principal” ({"variant":"primary"})
- Variação “Secundário” ({"variant":"secondary","label":"Cancelar","icon":"none"})
- Variação “Contorno” ({"variant":"outline","label":"Exportar","icon":"none"})
- Variação “Fantasma” ({"variant":"ghost","label":"Pular","icon":"none"})
- Variação “Destrutivo” ({"variant":"destructive","label":"Excluir","icon":"left"})
- Variação “Link” ({"variant":"link","label":"Saiba mais","icon":"right"})
- Estado “Padrão” ({})
- Estado “Carregando” ({"loading":true,"label":"Salvando"})
- Estado “Desativado” ({"disabled":true})
- Estado “Bloqueado com motivo” ({"reason":"Dê um nome ao projeto primeiro"})
- Estado “Só ícone” ({"size":"icon","icon":"left"})

Requisitos de ação (botão):

- Use <button type="button"> para ações e <a href> para navegação; Enter e Espaço acionam o botão.
- Carregando: desative o botão e marque aria-busy, sem mudar a largura (o texto não pula).
- Botões só com ícone precisam de aria-label.

## Propriedades

| Propriedade | Tipo | Padrão | Descrição |
|---|---|---|---|
| `label` | string | `"Criar projeto"` | Texto |
| `variant` | 'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'destructive' \| 'link' | `"primary"` | Variação |
| `size` | 'sm' \| 'md' \| 'lg' \| 'icon' \| 'icon-sm' | `"md"` | Tamanho |
| `icon` | 'none' \| 'left' \| 'right' | `"left"` | Ícone |
| `loading` | boolean | `false` | Carregando: Desativa o botão e mostra um indicador de carregamento |
| `disabled` | boolean | `false` | Desativado |
| `reason` | string | `""` | Motivo do bloqueio: O botão continua focável, mas não age; o motivo aparece ao passar o mouse, focar ou clicar |
| `fullWidth` | boolean | `false` | Largura total |

Estas são as propriedades da demonstração. A API completa, com os tipos em TypeScript, está no código de referência.

Exemplo de uso:

```tsx
import { Button } from './Button'
import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon } from '@hugeicons/core-free-icons'

<Button leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />}>Criar projeto</Button>
```

## Responsividade

Pode ocupar a largura toda em telas estreitas (opção de largura total).

## Acessibilidade

- É um <button> nativo: Enter e Espaço o acionam. Usa type="button" por padrão, então nunca envia um formulário sem querer.
- No carregamento, o botão recebe aria-busy e fica desativado, o que impede envios duplicados.
- Botões só com ícone precisam de um aria-label (o nome lido pelo leitor de tela).
- Com disabledReason, o botão continua focável (aria-disabled) e o motivo fica ligado a ele por aria-describedby. Assim, quem usa teclado ou leitor de tela descobre o porquê; um botão desativado comum é pulado sem aviso.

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

### `src/usage.tsx` (Como usar)

```tsx
import { Button } from './components/button/Button'
import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon } from '@hugeicons/core-free-icons'

<Button leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />}>Criar projeto</Button>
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

### `src/App.tsx` (Exemplo (App.tsx))

```tsx
import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon, Delete02Icon } from '@hugeicons/core-free-icons'
import { Button } from './components/button/Button'

export default function App() {
  return (
    <main className="grid min-h-screen place-items-center p-8">
      <div className="flex flex-wrap items-center gap-2">
        <Button leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />} onClick={() => console.log('criar')}>Criar</Button>
        <Button variant="secondary">Cancelar</Button>
        <Button variant="outline">Exportar</Button>
        <Button variant="ghost">Pular</Button>
        <Button variant="destructive" leftIcon={<HugeiconsIcon icon={Delete02Icon} aria-hidden />}>Excluir</Button>
        <Button loading>Salvando</Button>
      </div>
    </main>
  )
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
- Use <button type="button"> para ações e <a href> para navegação; Enter e Espaço acionam o botão.
- Carregando: desative o botão e marque aria-busy, sem mudar a largura (o texto não pula).
- Sem erros no console; sem rolagem lateral em 375 px.
- Usa as convenções, os tokens e as dependências que o projeto já tem.
