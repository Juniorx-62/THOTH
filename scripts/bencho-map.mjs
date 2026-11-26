/**
 * Cruza os nomes públicos dos blocos do bencho.dev com o catálogo do THOTH (por id, nome e etiquetas).
 * Só nomes: o código dos blocos do plano Pro não é público e não é copiado.
 *   node scripts/bencho-map.mjs
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const d = JSON.parse(readFileSync(join(root, 'src/catalog/catalog-index.json'), 'utf8'))
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const all = [...d.components.map((x) => ({ ...x, k: 'componente' })), ...d.animations.map((x) => ({ ...x, k: 'animação' })), ...d.layouts.map((x) => ({ ...x, k: 'tela' }))]
const hay = (x) => norm([x.id, x.name, ...(x.tags ?? [])].join(' '))

// [slug do bencho, nome público, gesto, expressão que procura o equivalente no THOTH]
const BLOCKS = [
  ['huddle', 'Huddle (sala de voz)', 'Press', /huddle|sala|voz|voice/],
  ['asset-swap', 'Troca de ativos', 'Press', /swap|troca|conversor|currency|moeda/],
  ['wake-slider', 'Controle deslizante com rastro', 'Slide', /slider|deslizante|range/],
  ['context-meter', 'Medidor de contexto', 'Loading', /meter|medidor|gauge|progress/],
  ['rolling-counter', 'Contador rolante', 'Type', /counter|contador|numero|number/],
  ['folding-bill', 'Nota dobrável', 'Drag', /fold|dobra|flip|page-turn/],
  ['heat-word', 'Palavra com calor (mapa de calor)', 'Hover', /heat|calor|text-effects|gradient-text/],
  ['like', 'Curtir', 'Press', /like|curtir|heart|coracao|reaction/],
  ['voice-note', 'Nota de voz', 'Press', /voice|audio|voz|waveform|onda/],
  ['time-scrubber', 'Linha do tempo arrastável', 'Drag', /scrub|timeline|seek|linha do tempo/],
  ['label-input', 'Campo com rótulo animado', 'Type', /label|floating|rotulo|text-field/],
  ['generate', 'Gerar (botão com estado)', 'Press', /generate|gerar|loading|hold-button|button/],
  ['todo-tower', 'Torre de tarefas', 'Drag', /todo|tarefa|checklist|kanban|list/],
  ['glass-bubble', 'Bolha de vidro', 'Hover', /glass|vidro|bubble|bolha|lens|lente/],
  ['magnet-select', 'Seleção magnética', 'Select', /magnet|magnet|sticky|grud|select/],
  ['picker', 'Seletor de roda', 'Slide', /picker|wheel|roda|seletor/],
  ['carousel', 'Carrossel', 'Swipe', /carousel|carrossel|gallery|galeria/],
  ['liq-toggle', 'Interruptor líquido', 'Press', /toggle|switch|interruptor|liquid|fluido/],
  ['sound', 'Som de interface', 'Press', /sound|som|audio/],
  ['pull', 'Puxar para atualizar', 'Drag', /pull|puxar|refresh|elastic|elastico/],
  ['tilt', 'Inclinação 3D', 'Hover', /tilt|inclin|parallax|3d/],
  ['liq-create', 'Criar (efeito líquido)', 'Press', /liquid|fluido|morph|create|criar/],
  ['card-swap', 'Troca de cartões', 'Swipe', /card-swap|swap|stack|pilha|cartas|cards/],
  ['stacked-bars', 'Barras empilhadas', 'Hover', /bar-chart|barras|stacked|chart|grafico/],
  ['ascii-wake', 'Rastro em ASCII', 'Hover', /ascii/],
  ['slingshot', 'Estilingue', 'Drag', /sling|estilingue|elastic|elastico|spring|mola|physics|fisica/],
  ['toast-stack', 'Pilha de avisos', 'Press', /toast|aviso|banner|notific/],
  ['emoji-reactions', 'Reações com emoji', 'Press', /emoji|reaction|reacao/],
  ['image-compare', 'Comparar imagens', 'Slide', /compare|comparar|before-after|antes/],
  ['signature', 'Assinatura', 'Drag', /signature|assinatura|draw|desenho|canvas/],
  ['eye-tracker', 'Olhos que seguem o cursor', 'Hover', /eye|olho|cursor|follow|segue/],
  ['particles', 'Partículas', 'Hover', /particle|particula/],
  ['one-time-code', 'Código de uma vez', 'Type', /otp|one-time|codigo|pin/],
  ['step-player', 'Passos com player', 'Press', /step|passo|stepper|wizard|player/],
  ['image-accordion', 'Acordeão de imagens', 'Hover', /accordion|acordeao|expanding|expand/],
  ['action-node', 'Nó de ação', 'Drag', /node|no de|flow|fluxo|workflow/],
  ['slide-confirm', 'Deslizar para confirmar', 'Slide', /slide-confirm|confirm|hold|segurar|deslizar/],
  ['checklist', 'Lista de verificação', 'Press', /checklist|check-list|todo|verificacao/],
  ['palette', 'Paleta de comandos', 'Type', /palette|command|comando|spotlight/],
  ['dock', 'Dock', 'Hover', /\bdock\b/],
  ['aspect', 'Proporção ajustável', 'Drag', /aspect|proporcao|resize|redimension/],
  ['drag-ball', 'Bola arrastável', 'Drag', /drag|arrast|ball|bola|physics|fisica/],
  ['seek', 'Barra de busca de mídia', 'Slide', /seek|scrub|player|media|midia/],
]

const rows = BLOCKS.map(([slug, nome, gesto, rx]) => {
  const hits = all.filter((x) => rx.test(hay(x)))
  return { slug, nome, gesto, hits: hits.slice(0, 3).map((h) => `${h.id}`), n: hits.length }
})
const covered = rows.filter((r) => r.n > 0)
console.log('blocos públicos do bencho:', rows.length, '| com algum parecido no THOTH:', covered.length, '| sem parecido:', rows.length - covered.length)
console.log('sem parecido:', rows.filter((r) => r.n === 0).map((r) => r.slug).join(', '))
console.log('JSON', JSON.stringify(rows))
