// Gera comparacao-identidades.html: três identidades, a MESMA estrutura, contraste WCAG calculado.
// Uso: node docs/identity/gerar-comparacao.mjs   (somente estudo: não toca em src/ nem em brand/)
import { writeFileSync } from 'node:fs'

const lum = (h) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

const mixHex = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')
// Borda de campo (WCAG 1.4.11, 3:1): menor mistura de fg2 sobre a borda decorativa que atinge 3:1 contra a superfície do campo.
const fieldBorder = (t) => { for (let x = 0; x <= 1.001; x += 0.02) { const c = mixHex(t.border, t.fg2, x); if (cr(c, t.s1) >= 3 && cr(c, t.bg) >= 3) return c } return t.fg2 }
const sem = (d) => d
  ? { success: '#45B97C', warning: '#E8A93B', error: '#F2555A', info: '#5BB4DC' }
  : { success: '#14804F', warning: '#9A5B00', error: '#C42B31', info: '#0E6E96' }

// Papéis: bg (60%), s1/s2 superfícies (30%), border, fg, fg2 (muted), pri (10%), priFg (texto sobre pri), link (texto de destaque sobre bg), ring, sec (acento de apoio)
const P = {
  A: { nome: 'A · Grafite & Índigo', conceito: 'Evolução da marca atual: neutros frios de grafite e azul-índigo contido, com um acento quente raro. Personalidade: técnica, calma, confiável.', harmonia: 'Análoga fria + acento complementar pontual',
    dark: { bg: '#0C0D12', s1: '#14161E', s2: '#1C1F29', border: '#2B303D', fg: '#EEF0F6', fg2: '#A4AABA', pri: '#5B7CFA', priFg: '#0A0E24', link: '#9DB2FF', ring: '#8FA6FF', sec: '#E3B25C' },
    light: { bg: '#F6F7FB', s1: '#FFFFFF', s2: '#EDEFF6', border: '#D5D9E6', fg: '#12141C', fg2: '#4A5164', pri: '#3550D6', priFg: '#FFFFFF', link: '#2B43B8', ring: '#3550D6', sec: '#8A5F0F' } },
  B: { nome: 'B · Obsidiana & Âmbar', conceito: 'Tinta quase preta levemente azulada com âmbar como única cor viva: complementar (azul-tinta × laranja-âmbar). Personalidade: editorial, de ofício, premium.', harmonia: 'Complementar (tinta fria × âmbar quente)',
    dark: { bg: '#0B0E13', s1: '#12161D', s2: '#1A1F29', border: '#283040', fg: '#F2EFE9', fg2: '#A9ADB8', pri: '#E8A93B', priFg: '#1A1205', link: '#F0BD62', ring: '#F0BD62', sec: '#6FA3E8' },
    light: { bg: '#FAF8F3', s1: '#FFFFFF', s2: '#F1EDE3', border: '#DDD6C7', fg: '#15130F', fg2: '#58524A', pri: '#E8A93B', priFg: '#1A1205', link: '#7A4C00', ring: '#B7770F', sec: '#2F5FA8' } },
  C: { nome: 'C · Verdigris & Coral', conceito: 'Verde-azulado profundo (patina de bronze) com menta como ação e coral como alerta de atenção: complementar dividida. Personalidade: laboratório, orgânica, distinta do azul genérico de ferramentas dev.', harmonia: 'Complementar dividida (teal × coral)',
    dark: { bg: '#08110F', s1: '#0F1C19', s2: '#162825', border: '#243B36', fg: '#E9F3EF', fg2: '#9DB5AD', pri: '#3DD6A3', priFg: '#04130D', link: '#6BE3BC', ring: '#6BE3BC', sec: '#F27A5E' },
    light: { bg: '#F3F8F6', s1: '#FFFFFF', s2: '#E5EFEB', border: '#C9DBD4', fg: '#0D1B17', fg2: '#455A53', pri: '#0B7A58', priFg: '#FFFFFF', link: '#0A664A', ring: '#0B7A58', sec: '#B8412A' } },
}

const pairs = (t) => [
  ['Texto principal / fundo', t.fg, t.bg, 4.5], ['Texto principal / superfície', t.fg, t.s1, 4.5],
  ['Texto secundário / superfície', t.fg2, t.s1, 4.5], ['Texto do botão / botão', t.priFg, t.pri, 4.5],
  ['Link / fundo', t.link, t.bg, 4.5], ['Anel de foco / fundo', t.ring, t.bg, 3],
  ['Borda do campo / superfície do campo', fieldBorder(t), t.s1, 3],
]
// separação entre camadas (não é exigência WCAG de texto, mas mede se o olho percebe a elevação)
const sep = (t) => [['Borda decorativa / fundo (sem exigência)', t.border, t.bg], ['Fundo → superfície', t.bg, t.s1], ['Superfície → elevada', t.s1, t.s2]]

const css = Object.entries(P).map(([k, p]) => ['dark', 'light'].map((m) => {
  const t = p[m], s = sem(m === 'dark')
  return `.id${k}[data-m=${m}]{--bg:${t.bg};--s1:${t.s1};--s2:${t.s2};--bd:${t.border};--fg:${t.fg};--fg2:${t.fg2};--pri:${t.pri};--prif:${t.priFg};--lk:${t.link};--ring:${t.ring};--bdi:${fieldBorder(t)};--sec:${t.sec};--ok:${s.success};--wn:${s.warning};--er:${s.error};--in:${s.info}}`
}).join('\n')).join('\n')

const frame = (k) => `
<section class="id id${k}" data-m="dark" aria-label="${P[k].nome}">
  <header class="idh"><div><h2>${P[k].nome}</h2><p>${P[k].conceito}</p><small>Harmonia: ${P[k].harmonia}</small></div>
    <button class="mode" onclick="const f=this.closest('.id');f.dataset.m=f.dataset.m==='dark'?'light':'dark';this.textContent=f.dataset.m==='dark'?'Ver claro':'Ver escuro'">Ver claro</button></header>
  <div class="app">
    <nav class="side" aria-label="Exemplo"><b class="logo">THOTH</b><a class="on" href="#">Componentes</a><a href="#">Animações</a><a href="#">Modelos</a><a href="#">Favoritos</a></nav>
    <div class="main">
      <div class="top"><input class="in" placeholder="Buscar…" aria-label="Buscar"><button class="btn pri">Novo recurso</button></div>
      <h3>Componentes</h3><p class="mut">Peças prontas para copiar e adaptar.</p>
      <div class="cards">
        <article class="card"><div class="thumb"></div><h4>Botão</h4><p class="mut">Cinco variantes e estados.</p><span class="b ok">Validado</span> <span class="b wn">Testado</span></article>
        <article class="card"><div class="thumb"></div><h4>Tabela</h4><p class="mut">Ordenação e seleção.</p><span class="b in2">Cadastrado</span> <span class="b er">Quebrado</span></article>
      </div>
      <div class="row"><button class="btn pri">Copiar código</button><button class="btn sec">Cancelar</button><button class="btn gh">Detalhes</button><a class="lk" href="#">Ver documentação</a></div>
      <label class="fl">Nome do recurso<input class="in" value="sidebar-v2"></label>
      <pre class="code"><span class="k">const</span> tema = <span class="s">'${P[k].nome.split(' ')[2] ?? ''}'</span></pre>
    </div>
  </div>
</section>`

const tabela = Object.entries(P).map(([k, p]) => ['dark', 'light'].map((m) => {
  const t = p[m]
  const rows = pairs(t).map(([n, a, b, min]) => { const r = cr(a, b); return `<tr><td>${n}</td><td>${r.toFixed(2)}:1</td><td>${min}:1</td><td class="${r >= min ? 'p' : 'f'}">${r >= min ? 'passa' : 'FALHA'}</td></tr>` }).join('')
  const s = sep(t).map(([n, a, b]) => `<tr><td>${n}</td><td>${cr(a, b).toFixed(2)}:1</td><td>—</td><td>percepção</td></tr>`).join('')
  return `<details><summary>${p.nome} — ${m === 'dark' ? 'escuro' : 'claro'}</summary><table><tr><th>Par</th><th>Razão</th><th>Mínimo AA</th><th>Resultado</th></tr>${rows}${s}</table></details>`
}).join('')).join('')

// Referência: tokens atuais do THOTH, medidos com a mesma régua
const atual = { fg: '#EDEBE5', bg: '#0B0B0A', s1: '#131312', primary: '#3F63E6', primaryFg: '#FFFFFF', emph: '#8EA6FF', fg3: '#86847C', border: '#262623' }
const ref = [['Texto / fundo', atual.fg, atual.bg], ['Texto do botão primário / primário', atual.primaryFg, atual.primary], ['Primário como texto / fundo', atual.primary, atual.bg], ['Primário-ênfase como texto / fundo', atual.emph, atual.bg], ['Texto sutil / fundo', atual.fg3, atual.bg], ['Borda / fundo', atual.border, atual.bg], ['Fundo → superfície', atual.bg, atual.s1]]
  .map(([n, a, b]) => `<tr><td>${n}</td><td>${cr(a, b).toFixed(2)}:1</td></tr>`).join('')

const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>THOTH · comparação de identidades</title>
<style>
${css}
*{box-sizing:border-box}body{margin:0;font:14px/1.5 system-ui,sans-serif;background:#111;color:#eee;padding:24px}
h1{font-size:22px;margin:0 0 4px}.lead{color:#aaa;max-width:70ch;margin:0 0 20px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));gap:20px}
.id{background:var(--bg);color:var(--fg);border:1px solid var(--bd);border-radius:14px;overflow:hidden}
.idh{padding:14px 16px;border-bottom:1px solid var(--bd);display:flex;gap:12px;justify-content:space-between}
.idh h2{margin:0;font-size:15px}.idh p{margin:4px 0;color:var(--fg2);font-size:12.5px}.idh small{color:var(--fg2)}
.mode{background:var(--s2);color:var(--fg);border:1px solid var(--bd);border-radius:8px;padding:6px 10px;height:32px;cursor:pointer;white-space:nowrap}
.app{display:grid;grid-template-columns:120px 1fr;min-height:420px}
.side{background:var(--s1);border-right:1px solid var(--bd);padding:12px;display:flex;flex-direction:column;gap:2px}
.logo{letter-spacing:.14em;font-size:12px;margin-bottom:10px}
.side a{color:var(--fg2);text-decoration:none;padding:6px 8px;border-radius:7px;font-size:13px}.side a:hover{background:var(--s2);color:var(--fg)}
.side a.on{background:var(--s2);color:var(--fg);box-shadow:inset 2px 0 0 var(--pri)}
.main{padding:14px;min-width:0}.top{display:flex;gap:8px}.main h3{margin:14px 0 0;font-size:17px}.mut{color:var(--fg2);margin:2px 0 8px;font-size:12.5px}
.in{flex:1;background:var(--s1);color:var(--fg);border:1px solid var(--bdi);border-radius:8px;padding:7px 10px;font:inherit;width:100%}
.in:focus-visible,.btn:focus-visible,.lk:focus-visible,.mode:focus-visible{outline:2px solid var(--ring);outline-offset:2px}
.cards{display:grid;grid-template-columns:1fr 1fr;gap:10px}.card{background:var(--s1);border:1px solid var(--bd);border-radius:10px;padding:10px;transition:border-color .15s,background .15s}
.card:hover{background:var(--s2);border-color:var(--fg2)}.card h4{margin:8px 0 0;font-size:13.5px}
.thumb{height:54px;border-radius:7px;background:var(--s2);border:1px solid var(--bd);background-image:linear-gradient(135deg,transparent 60%,var(--bd))}
.b{display:inline-block;font-size:11px;padding:1px 7px;border-radius:99px;border:1px solid currentColor}
.ok{color:var(--ok)}.wn{color:var(--wn)}.er{color:var(--er)}.in2{color:var(--in)}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}
.btn{border-radius:8px;padding:7px 12px;font:inherit;border:1px solid transparent;cursor:pointer;transition:filter .12s,transform .12s}
.btn:hover{filter:brightness(1.1)}.btn:active{transform:translateY(1px)}
.pri{background:var(--pri);color:var(--prif);font-weight:600}.sec{background:var(--s2);color:var(--fg);border-color:var(--bd)}.gh{background:none;color:var(--fg2)}.gh:hover{background:var(--s2);color:var(--fg)}
.lk{color:var(--lk)}.fl{display:grid;gap:4px;font-size:12.5px;color:var(--fg2)}
.code{background:var(--s1);border:1px solid var(--bd);border-radius:8px;padding:10px;margin:12px 0 0;font:12px ui-monospace,monospace;color:var(--fg)}.k{color:var(--lk)}.s{color:var(--sec)}
details{background:#1a1a1a;border-radius:8px;margin:6px 0;padding:8px 12px}table{border-collapse:collapse;width:100%;margin-top:6px}td,th{padding:3px 8px;text-align:left;border-bottom:1px solid #333}.p{color:#5fd49a}.f{color:#ff7075;font-weight:700}
h2.sec{margin:28px 0 8px}@media(max-width:480px){.app{grid-template-columns:1fr}.side{flex-direction:row;overflow:auto}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style>
<h1>THOTH · três identidades, uma estrutura</h1>
<p class="lead">Mesma página nas três; só os tokens mudam. Passe o mouse, use Tab (foco) e alterne claro/escuro em cada uma. Contrastes abaixo calculados pela fórmula WCAG 2.2, não estimados.</p>
<div class="grid">${frame('A')}${frame('B')}${frame('C')}</div>
<h2 class="sec">Contraste calculado (WCAG 2.2)</h2>${tabela}
<h2 class="sec">Referência: identidade atual do THOTH, mesma régua</h2><table><tr><th>Par</th><th>Razão</th></tr>${ref}</table>
</html>`
writeFileSync(new URL('./comparacao-identidades.html', import.meta.url), html)

const fails = []
for (const [k, p] of Object.entries(P)) for (const m of ['dark', 'light']) for (const [n, a, b, min] of pairs(p[m])) { const r = cr(a, b); if (r < min) fails.push(`${k}/${m} ${n} ${r.toFixed(2)}<${min}`) }
console.log(fails.length ? 'FALHAS:\n' + fails.join('\n') : 'todos os pares passam')
for (const [k, p] of Object.entries(P)) console.log(k, 'sep escuro', sep(p.dark).map(([, a, b]) => cr(a, b).toFixed(2)).join(' / '))
console.log('atual', ref.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 400))
