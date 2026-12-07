import type { IconSvgElement } from '@hugeicons/react'

const kebab = (k: string) => k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)

/**
 * Um ícone do Hugeicons como SVG em texto, para a marcação de um porte: o mesmo desenho que o HugeiconsIcon
 * dos componentes em React desenha (traço em currentColor, caixa de 24), sem a biblioteca no arquivo exportado.
 * `strokeWidth` troca a espessura do traço, como a propriedade de mesmo nome do HugeiconsIcon.
 */
export function iconSvg(icon: IconSvgElement, className = '', strokeWidth?: number): string {
  const children = icon
    .map(([tag, attrs]) => {
      const list = Object.entries(attrs)
        .filter(([k]) => k !== 'key')
        .map(([k, v]) => `${kebab(k)}="${k === 'strokeWidth' && strokeWidth !== undefined ? strokeWidth : v}"`)
      return `<${tag} ${list.join(' ')} />`
    })
    .join('')
  return `<svg${className ? ` class="${className}"` : ''} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">${children}</svg>`
}
