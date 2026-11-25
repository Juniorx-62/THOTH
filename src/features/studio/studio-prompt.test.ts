/// <reference types="node" />
/**
 * Prompt do Estúdio de fundos: seções e valores da tela (npm test).
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildCss, DEFAULT_STATE } from './model'
import { studioPrompt } from './studio-prompt'

test('CSS puro: seções, cores e movimento da tela, código de referência, sem placeholders', () => {
  const state = { ...DEFAULT_STATE, kind: 'linear' as const }
  const t = studioPrompt(state, [{ name: 'fundo.css', code: buildCss(state) }])
  for (const h of ['# Implementar fundo animado', '## Objetivo', '## Contexto visual', '## Comportamento e movimento', '## Acessibilidade', '## Dependências', '## Referência de implementação', '## Instruções de implementação', '## Critérios de aceite']) assert.ok(t.includes(h), h)
  for (const s of state.stops) assert.ok(t.includes(s.color), s.color)
  assert.ok(t.includes('fundo.css') && t.includes('prefers-reduced-motion'))
  assert.doesNotMatch(t, /undefined|\[object|NaN|TODO|\{\{/)
  assert.doesNotMatch(t, /[A-Za-z]:\|\/Users\//)
})

test('shader: pede React com WebGL e pausa fora da tela', () => {
  const t = studioPrompt({ ...DEFAULT_STATE, kind: 'shader' }, [{ name: 'FlowShader.tsx', code: 'export const A = 1' }])
  assert.ok(t.includes('React 19') && t.includes('WebGL') && t.includes('IntersectionObserver'))
})
