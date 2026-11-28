import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { CodeBlock, type CodeFile } from './CodeBlock'

/* Demo files: a small cart summary, written the way a real project would be. */
const cartSummary = `import { useMemo } from 'react'
import { formatBRL } from './format'

interface Item {
  id: string
  name: string
  price: number
  quantity: number
}

// Frete grátis a partir de R$ 199,00
const FREE_SHIPPING = 199

export function CartSummary({ items, shipping = 24.9 }: { items: Item[]; shipping?: number }) {
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items])
  const freeShipping = subtotal >= FREE_SHIPPING
  const total = subtotal + (freeShipping ? 0 : shipping)

  return (
    <section aria-labelledby="resumo" className="cart-summary">
      <h2 id="resumo">Resumo do pedido</h2>
      <p>Subtotal: {formatBRL(subtotal)}</p>
      {freeShipping ? <p className="free">Frete grátis para todo o Brasil</p> : <p>Frete: {formatBRL(shipping)}</p>}
      <strong>Total: {formatBRL(total)}</strong>
    </section>
  )
}
`

const format = `const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** 1234.5 → "R$ 1.234,50" */
export const formatBRL = (value: number) => brl.format(value)

/** Parcelas sem juros, como aparece na vitrine: "3x de R$ 66,33" */
export function installments(total: number, times = 3) {
  return \`\${times}x de \${formatBRL(total / times)} sem juros\`
}
`

const css = `.cart-summary {
  display: grid;
  gap: 0.75rem;
  padding: 1rem;
  border: 1px solid var(--color-border);
  border-radius: 12px;
}

.cart-summary .free {
  color: var(--color-success);
}

@media (min-width: 640px) {
  .cart-summary {
    grid-template-columns: 1fr auto;
  }
}
`

const html = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Padaria Pão Dourado</title>
    <style>
      body { font-family: system-ui, sans-serif; margin: 0; }
    </style>
  </head>
  <body>
    <!-- Cabeçalho com o horário de funcionamento -->
    <header class="topo">
      <h1>Padaria Pão Dourado</h1>
      <p>Aberto todos os dias, das 6h às 21h, na Rua das Flores, 120, Centro, Curitiba. Encomendas de bolo com 48 horas de antecedência.</p>
    </header>
  </body>
</html>
`

const terminal = `# Instale as dependências e rode o projeto
bun install
bun add motion @hugeicons/react @hugeicons/core-free-icons
bun run dev --port 3000
`

const python = `from dataclasses import dataclass


@dataclass
class Item:
    nome: str
    preco: float
    quantidade: int = 1


def total(itens: list[Item], desconto: float = 0.0) -> float:
    """Soma o carrinho e aplica o desconto."""
    soma = sum(i.preco * i.quantidade for i in itens)
    return round(soma * (1 - desconto), 2)


carrinho = [Item("Pão de fermentação natural", 18.5, 2), Item("Café coado", 6.0)]
print(f"Total: R$ {total(carrinho, 0.1)}")  # 10% de desconto
`

type Example = 'project' | 'html' | 'terminal' | 'python'

const examples: Record<Example, { files: CodeFile[]; highlight: string; title?: string }> = {
  project: {
    files: [
      { name: 'CartSummary.tsx', code: cartSummary },
      { name: 'format.ts', code: format },
      { name: 'cart.css', code: css },
    ],
    highlight: '15-17',
  },
  html: { files: [{ name: 'index.html', code: html }], highlight: '12-15' },
  terminal: { files: [{ name: 'instalar.sh', code: terminal }], highlight: '3', title: 'Terminal' },
  python: { files: [{ name: 'carrinho.py', code: python }], highlight: '12-14' },
}

interface CodeDemoProps {
  example: Example
  showLineNumbers: boolean
  wrap: boolean
  highlight: boolean
  windowDots: boolean
  maxHeight: number
}

export const codeBlockDefinition = defineComponent<CodeDemoProps>({
  id: 'code-block',
  name: 'Bloco de código',
  term: 'Code block',
  description: 'Mostra código com cores, números de linha, abas de arquivos e um botão de copiar. Linhas longas quebram mantendo o recuo, então a página não rola para o lado no celular.',
  category: 'data-display',
  tags: ['código', 'trecho', 'copiar', 'abas', 'sintaxe', 'destaque', 'terminal', 'code block', 'syntax highlighting'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'CodeBlock.tsx', path: 'components/code-block/CodeBlock.tsx' }],
  reference: { label: 'WAI-ARIA APG: padrão de abas', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/' },
  defaultProps: { example: 'project', showLineNumbers: true, wrap: true, highlight: true, windowDots: true, maxHeight: 0 },
  controls: {
    example: {
      type: 'segmented',
      label: 'Exemplo',
      options: [
        { value: 'project', label: 'Vários arquivos' },
        { value: 'html', label: 'HTML' },
        { value: 'terminal', label: 'Terminal' },
        { value: 'python', label: 'Python' },
      ],
    },
    showLineNumbers: { type: 'boolean', label: 'Números de linha' },
    wrap: { type: 'boolean', label: 'Quebrar linhas longas', description: 'A continuação fica alinhada ao recuo do código. Desligado, o bloco rola para o lado' },
    highlight: { type: 'boolean', label: 'Destacar linhas' },
    windowDots: { type: 'boolean', label: 'Bolinhas de janela' },
    maxHeight: { type: 'number', label: 'Altura máxima', min: 0, max: 480, step: 40, unit: 'px', description: '0 mostra o código inteiro' },
  },
  variants: [
    { name: 'Vários arquivos', props: { example: 'project' } },
    { name: 'Um arquivo', props: { example: 'html' } },
    { name: 'Terminal', props: { example: 'terminal', showLineNumbers: false } },
    { name: 'Python', props: { example: 'python' } },
    { name: 'Rolagem para o lado', props: { wrap: false } },
    { name: 'Altura limitada', props: { maxHeight: 240 } },
  ],
  layout: 'fill',
  Preview: ({ example, showLineNumbers, wrap, highlight, windowDots, maxHeight }) => {
    const ex = examples[example]
    return (
      <div className="mx-auto w-full max-w-3xl">
        <CodeBlock
          key={example}
          title={ex.title}
          files={ex.files.map((f, i) => ({ ...f, highlight: highlight && i === 0 ? ex.highlight : undefined }))}
          showLineNumbers={showLineNumbers}
          wrap={wrap}
          windowDots={windowDots}
          maxHeight={maxHeight > 0 ? maxHeight : undefined}
        />
      </div>
    )
  },
  usage: (p) =>
    `import { CodeBlock } from './CodeBlock'\n\n` +
    `const files = [\n  { name: 'CartSummary.tsx', code: cartSummary${p.highlight ? `, highlight: '15-17'` : ''} },\n  { name: 'format.ts', code: format },\n]\n\n` +
    jsx(
      'CodeBlock',
      { files: raw('files'), showLineNumbers: p.showLineNumbers, wrap: p.wrap, windowDots: p.windowDots, maxHeight: p.maxHeight > 0 ? p.maxHeight : undefined },
      { defaults: { showLineNumbers: true, wrap: true, windowDots: true } },
    ),
  a11y: [
    'As abas de arquivos seguem o padrão de abas: setas para a esquerda e a direita trocam de arquivo, e Home e End vão para o primeiro e o último.',
    'A área do código recebe foco com Tab, para quem usa teclado conseguir rolar; os números de linha ficam ocultos para leitores de tela e fora da seleção ao copiar.',
    'O botão Copiar avisa o resultado numa região aria-live ("Código copiado"), e também quando o navegador bloqueia a área de transferência.',
    'O destaque de linhas é só visual: explique no texto ao redor o que as linhas destacadas mostram.',
  ],
})
