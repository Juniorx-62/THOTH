/**
 * Prompt do Estúdio de fundos: o mesmo formato dos outros itens do THOTH
 * (objetivo, visual, comportamento, acessibilidade, dependências, código de
 * referência), montado com os valores que estão na tela.
 */
import { textColor, verdict, worstContrast, KINDS, type StudioState } from './model'

const KIND_TEXT: Record<StudioState['kind'], string> = {
  linear: 'degradê linear (`linear-gradient`)',
  radial: 'degradê radial (`radial-gradient`)',
  conic: 'degradê cônico (`conic-gradient`)',
  mesh: 'malha de degradês (vários `radial-gradient` sobrepostos, um por ponto de cor)',
  shader: 'shader de fluxo em WebGL (ruído que escoa), em um `<canvas>`',
  glsl: 'shader próprio em GLSL (fragment shader) rodando em WebGL, em um `<canvas>`',
}
const MOTION_TEXT: Record<StudioState['motion'], string> = {
  none: 'parado',
  flow: 'o degradê desliza e volta (fluir)',
  rotate: 'o degradê gira em volta do centro (girar)',
  hue: 'o tom das cores muda ao longo do tempo',
}

export interface StudioFile {
  name: string
  code: string
}

const FORMAT_TEXT = { css: 'CSS puro (funciona em qualquer projeto)', react: 'React 19 + TypeScript', tailwind: 'classes do Tailwind CSS 4', svg: 'SVG (imagem vetorial, sem JavaScript)' } as const

/** `format` é o formato aberto no painel de código do Estúdio; sem ele, vale React para shaders e CSS para o resto. */
export function studioPrompt(state: StudioState, files: StudioFile[], format?: keyof typeof FORMAT_TEXT): string {
  const fence = '```'
  const canvas = state.kind === 'shader' || state.kind === 'glsl'
  const ratio = worstContrast(state)
  const stops = [...state.stops].sort((a, b) => a.at - b.at)
  const out = [
    '# Implementar fundo animado',
    '',
    `> Prompt gerado pelo Estúdio do THOTH. Tecnologia: ${FORMAT_TEXT[format ?? (canvas ? 'react' : 'css')]}${canvas ? ' (componente com WebGL)' : ''}.`,
    '',
    '## Objetivo',
    '',
    `Um fundo de seção do tipo ${KIND_TEXT[state.kind]}, com ${stops.length} cores, que ocupa a área toda atrás do conteúdo. O resultado esperado é o mesmo fundo, com as mesmas cores, o mesmo movimento e a mesma legibilidade do texto por cima.`,
    '',
    '## Contexto visual',
    '',
    `- Tipo: ${KINDS.find((k) => k.id === state.kind)?.label ?? state.kind}.`,
    `- Cores, da primeira à última: ${stops.map((s) => `\`${s.color}\` (${s.at}%)`).join(', ')}.`,
    ...(state.kind === 'linear' ? [`- Ângulo: ${state.angle}°.`] : []),
    ...(state.kind === 'radial' || state.kind === 'conic' ? [`- Centro em ${state.x}% × ${state.y}%${state.kind === 'conic' ? `; ângulo inicial ${state.angle}°` : ''}.`] : []),
    ...(canvas ? [`- Velocidade ${state.speed}${state.kind === 'shader' ? `, escala ${state.scale}, distorção ${state.warp}` : ''}.`] : []),
    `- Grão (textura de ruído sobre o fundo): ${state.grain}.`,
    `- Cor do texto por cima: \`${textColor(state)}\` (${state.text === 'auto' ? 'escolhida automaticamente pelo contraste' : state.text === 'light' ? 'texto claro' : 'texto escuro'}); pior contraste medido ${ratio.toFixed(1)}:1 (${verdict(ratio)}).`,
    '',
    '## Comportamento e movimento',
    '',
    `- Movimento: ${MOTION_TEXT[state.motion]}${state.motion !== 'none' ? `; um ciclo dura ${state.duration} s` : ''}.`,
    '- Com `prefers-reduced-motion: reduce` o fundo fica parado (um quadro estático), sem esconder nada.',
    ...(canvas ? ['- O canvas pausa fora da tela (IntersectionObserver) e quando a aba fica em segundo plano; se WebGL não existir, mostra um degradê CSS com as mesmas cores.'] : ['- Anime só `transform`, `opacity` ou propriedades registradas com `@property`; nunca `width`, `height`, `top` ou `left`.']),
    '',
    '## Acessibilidade',
    '',
    '- O fundo é decorativo: `aria-hidden="true"`, fora da ordem de tabulação, sem texto.',
    '- Texto sobre o fundo com contraste de pelo menos 4,5:1 (3:1 para texto grande) em todos os pontos, não só na média.',
    '',
    '## Dependências',
    '',
    canvas ? '- `react` 19. WebGL do navegador; nenhuma biblioteca extra.' : '- Nenhuma: só CSS.',
    '',
    '## Referência de implementação',
    '',
    'Os arquivos abaixo reproduzem o fundo da tela. Os caminhos indicam a estrutura esperada.',
    '',
    ...files.flatMap((f) => [`### \`${f.name}\``, '', `${fence}${f.name.split('.').pop() === 'tsx' ? 'tsx' : f.name.split('.').pop()}`, f.code.replace(/\n$/, ''), fence, '']),
    '## Instruções de implementação',
    '',
    '1. Analise o projeto de destino (framework, estilos, tokens) e encaixe o fundo na seção indicada, sem refatorações não relacionadas.',
    '2. Mantenha as cores como variáveis ou tokens do projeto quando houver equivalente.',
    '3. Valide em execução real: 375 px e 1280 px, tema claro e escuro, movimento reduzido, console sem erros.',
    '',
    '## Critérios de aceite',
    '',
    '- Mesmas cores e mesmo movimento do Estúdio.',
    '- Texto legível sobre o fundo (AA).',
    '- Parado com movimento reduzido; sem rolagem lateral em 375 px.',
    '',
  ]
  return out.join('\n')
}
