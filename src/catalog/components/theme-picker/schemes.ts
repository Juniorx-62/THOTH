import type { ThemeChoice } from './ThemePicker'

/**
 * Esquemas de exemplo do Seletor de tema: cores que pertencem à demonstração, não ao THOTH.
 * Neutros com um só acento, tons dessaturados e papel quente, como nos produtos atuais. Cada
 * esquema passa em AA (texto e texto discreto sobre o fundo e o cartão) e o acento se destaca do
 * cartão (3:1): schemes.test.ts confere.
 */
export const schemes: ThemeChoice[] = [
  {
    value: 'graphite',
    label: 'Grafite',
    description: 'Quase preto e neutro, com um só acento azul-pervinca.',
    theme: 'dark',
    colors: { background: '#141413', sidebar: '#1A1A19', card: '#20201F', line: '#4A4A47', text: '#F2F1EC', muted: '#A8A7A0', accent: '#8FA7FF', select: '#F2F1EC' },
  },
  {
    value: 'sage',
    label: 'Sálvia',
    description: 'Verde-oliva escuro e dessaturado, com sálvia na ação e mel no que está escolhido.',
    theme: 'dark',
    colors: { background: '#141A15', sidebar: '#19211A', card: '#1F2820', line: '#4A5A48', text: '#EDF2EA', muted: '#A3B09D', accent: '#A9C29B', select: '#D9B26A' },
  },
  {
    value: 'sand',
    label: 'Areia',
    description: 'Tons de papel quente, com terracota na ação.',
    theme: 'light',
    colors: { background: '#F4EEE3', sidebar: '#EBE2D2', card: '#FBF8F2', line: '#CDBFA6', text: '#2B2418', muted: '#6B5F48', accent: '#A9471F', select: '#2E6F95' },
  },
  {
    value: 'mist',
    label: 'Névoa',
    description: 'Cinza-lavanda claro e suave, com índigo na ação.',
    theme: 'light',
    colors: { background: '#EEEFF3', sidebar: '#E4E6EC', card: '#F8F9FB', line: '#B9BDC9', text: '#1B1D26', muted: '#545969', accent: '#5457C2', select: '#B0507A' },
  },
]
