import type { VanillaPort } from '../../types'
import { escapeHtml, jsString, srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Globo em HTML, CSS e JavaScript puro (porte de globe/Globe.tsx): globo de pontos desenhado num <canvas>
 * com a API 2D (sem WebGL, devicePixelRatio até 2). Os continentes são pontos, os locais pulsam e as conexões
 * são arcos com uma luz que corre. Arraste para girar (continua um pouco depois de soltar), ou foque e use as
 * setas (Shift gira 45°) e Home. Os locais e as conexões vêm da lista em texto da marcação, que é também a
 * descrição para leitores de tela. Fora da tela, com a aba escondida ou com movimento reduzido, para.
 */

/* Terra: Natural Earth (domínio público), grade de 1°, comprimentos de trecho por linha (o mesmo de Globe.tsx). */
const LAND =
  '_0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0fc_0_0_0i._0v21lfp_0_0_0d._0qp4D29_0_0_03._0l76d3Pz213m4F6_0j._0ml8Lu824_057_0h._0435513341d2Rw7_0i5_0c.Z341g16a9Ox441_0h2_0c.W48273252a9N_0n4wb_05._71353221615mD_0e6ron8z._032m611pB_0d3ro_07.U8924415232213mz_0c3ow1544d3B.T6191335124931mx_0b4d48Ma6z.0185G41e53133g11hx_0b4c4121R31221dt.jaBb743ket21L7A61_0nk.ho4f3e3414545ad21rGfr4361_0v282.1cR6371362567goIme23a251_0G.4c_0d164229alLr322p2_0G.513612_0g9c9iMk263s1_0I.0174_0i11b632adh9qa3a5_0_0e.61813_0a244318ebj7qa3b2_0_0f2.829_07522197eaOb2_0_0v1.f_0a824173h7Nc3_0_0u111.e_09g6n6Mc4_0_0a23297.fh2Qg8o3Md4_0_07799.i822aJh932_06d721_0W2453h.n3gJfa14W293267_0Si3i.m213iFgfU4c115511_0Rh6h.k2qIbfU3b3145_0Si7h.h2tK8iS4a2137_0Qj7i.f1xN2nM323a1631_0Sj5j.L13L3nL3337_0_0811d4k.QK3nL2362_0_0b11d2m.QM1m11P53_0_0b11e1m.Q11_0331P24_0_0e12A.R21V324211Q_0_0g22A.VS1366M_0_0j21B.U11V9111O_0_0g31B.UX1121Wx133c3_0m42A.U_Ye1g322b5_0lH.UU22_d3e993_0n61B.US-339342cc83_0l64z.UR-c834ae65_0f94A.UR-ba43945485_0dO.UO_02a725315212l3_0517b2C.UO_0298261333n4_033123c2C.VM_039l33m5_0173c1D.VL_048e2624n4_02124393D.WK_0716ab162122_0m5375D.XJ_0713dp_0l7248D.YH_07hq_0l614312H.-D_08jo_0n94K._B_08o62c_0n92M._21x_08q47314_0o81N._0112w_08t1_0CX._0212h4262_08G1f2_09W._0311gd2_07J1d3_08W._0231ee3_04K3d4_05X._0413cf211_01M2e7_Y._0512cg1_02O2d117YZ._0513a_0kO2e33aQ21W._0a9_0jQ3k9N31X._0b8e113_Q3lal1n51X._0c8i2YS2kbh5g12_06._0b973a2XR3jee6e_0a.o1O954e3SR4hfc9c32_06._0d925e611OS3ggbac31_07._0gd_09T3diabdd2W._0ib_08U4ak9cec2W._0o9_04V39m6ibb2W._0p9_03W26p6ibb2W._0r6_04X14s5ibd2U._0u4_03Yw5i227f1T._0v2b1UX62p4j136d121S._0v3741523KX16p4i153c1Y._0x221341aL_02p311h161c161S._0x42iL_r121h2n111S._0A12jK_u2h1m113R._0EjLYv2i2e261T._0DpHa5IP3d3Z._0EpI1dGM232b5Z._0EqZBO222a4_._0CsZAQ22277-._0CtXAS31159a1P._0BuXyU4692441P._0BvWxW459e1L._0AASxX3672393K._0AA11RvY54723b124E._0BFOt-482311141312aB._0AHNs_013g1d9z._0AKLr_022g1b1382112s._0AKLr_043p13a71o._0BJMq_056p9b1l._0CIMq_0c122111131d332w._0CHNr_0g141m2b2i._0DGNr_0L1t._0EEPq_0t191B._0EDPs81_0i651B._0FBQs81_0h662A._0FBPt72_0d21763z._0GAPs73_0bc63z.0_0IyPs46_0be35l1b1._0KwPq65_0ai15w11._0LuQo85_0aoy._0LuRm95_09qx._0LuRm95_06vf1f._0LtTl85_04yg1e._0LsUm75_03Au._0LpXl94_03Bt._0Ko-k93_03Ds._0Kn_ic1_05Dr._0Km_01i_0hEr._0Km_01i_0iDr._0Km_02g_0kDq._0Kl_04e_0lCr._0Jm_04e_0lCr._0Jl_06c_0nBr._0Kj_07b_0oa8is._0Jj_089_0p9b21dt._0Je13_0a2_0w3g11et._0Ig_0_0_06cn16._0Ig_0_0_08ao15._0Hh_0_0_08ap14._0Ie_0_0_0d112s32._0Ib_0_0_0L33._0Hc_0_0_0M23._0H9_0_0_0l3o2114._0Hb_0_0_0j3n36._0I8_0_0_0m1n37._0H9_0_0_0I39._0G8_0_0_0J49._0G8_0_0_0K2a._0G9_0_0_0V._0F9_0_0_0W._0F8_0_0b1_0L._0G6_0_0_0Y._0G683_0_0_0N._0H4_0_0_0Z._0H6_0_0_0X._0J6_0_0_0V._0M1_0_0_0X._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0_0_0_0_0J._0W2_0_0_0M._0T1_0_0_0Q._0R1_0_0_091I._0O3_0Q6I464f6I._0N3_0Ocm_01y._0N3_0Jqa_08u._0J225_0w62u7_0im._0J316_0542a2I5_0pj._0G716O22_0c4_0A9._0O6M_0_0W9.R222i53a435cJ_0_0Xb.Ia132711aCL_0_0Ue.y_0iK_0_0Vg.y_0dG_0_0_03g.m_0kH_0_0_07g.g34_0gt58_0_0_0ed.i3a_09q8d_0_0_02j.x_0b7668g_0_0_01k.p_0ro_0_0_0dj.r_0v4_0_0_0ug.q_0_0_0_0_08b.0_0_0_0_0_0J.0_0_0_0_0_0J.0_0_0_0_0_0J.0_0_0_0_0_0J.0_0_0_0_0_0J.0_0_0_0_0_0J'

const CITIES = [
  { id: 'sp', lat: -23.55, lon: -46.63, label: 'São Paulo' },
  { id: 'lis', lat: 38.72, lon: -9.14, label: 'Lisboa' },
  { id: 'ny', lat: 40.71, lon: -74.01, label: 'Nova York' },
  { id: 'lag', lat: 6.52, lon: 3.38, label: 'Lagos' },
  { id: 'tok', lat: 35.68, lon: 139.69, label: 'Tóquio' },
  { id: 'syd', lat: -33.87, lon: 151.21, label: 'Sydney' },
  { id: 'mex', lat: 19.43, lon: -99.13, label: 'Cidade do México' },
]
const LINKS = [
  ['sp', 'lis'],
  ['sp', 'ny'],
  ['sp', 'lag'],
  ['lis', 'tok'],
  ['ny', 'mex'],
  ['tok', 'syd'],
]
const DENSITY = { low: 5000, medium: 9000, high: 15000 } as const
const TONES = ['primary', 'accent', 'success', 'info']

const port: VanillaPort = (p) => {
  const rotateRaw = Number(p.autoRotate ?? 8)
  const autoRotate = Number.isFinite(rotateRaw) ? Math.min(40, Math.max(0, rotateRaw)) : 8
  const density = DENSITY[p.density === 'low' || p.density === 'high' ? p.density : 'medium']
  const graticule = p.graticule === true
  const showLabels = p.showLabels !== false
  const showArcs = p.showArcs !== false
  const tone = TONES.includes(String(p.tone)) ? String(p.tone) : 'primary'
  const label = 'Escritórios da empresa (dados de exemplo)'
  const name = (id: string) => CITIES.find((c) => c.id === id)?.label ?? id
  const arcs = showArcs ? LINKS : []
  const description = `${label}. ${CITIES.length} locais${arcs.length ? `, ${arcs.length} conexões` : ''}. Arraste ou use as setas para girar; Home volta ao início.`
  return {
    html: `<div class="globe-demo">
  <div class="globe" tabindex="0" role="group" aria-roledescription="globo" aria-label="${escapeHtml(label)}" data-globe data-auto-rotate="${autoRotate}" data-density="${density}" data-view-lat="14" data-view-lon="-38"${graticule ? ' data-graticule' : ''}${showLabels ? ' data-labels' : ''}>
    <canvas class="globe__canvas" aria-hidden="true"></canvas>
    <p class="globe__hint" aria-hidden="true">Arraste para girar</p>
    <div class="globe__sr" data-globe-description>
      <p>${escapeHtml(description)}</p>
      <ul>
${CITIES.map((c) => `        <li data-globe-marker="${c.id}" data-lat="${c.lat}" data-lon="${c.lon}">${escapeHtml(c.label)}</li>`).join('\n')}
      </ul>${
        arcs.length
          ? `
      <ul>
${arcs.map(([a, b]) => `        <li data-globe-arc data-from="${a}" data-to="${b}">${escapeHtml(name(a!))} até ${escapeHtml(name(b!))}</li>`).join('\n')}
      </ul>`
          : ''
      }
    </div>
  </div>
</div>`,
    css: `.globe-demo { width: min(448px, 100%); margin: 0 auto; font-family: system-ui, sans-serif; }
.globe {
  /* As cores do desenho: o script lê estes valores, então o globo acompanha os temas claro e escuro. */
  --globe-fg: var(--color-fg);
  --globe-tone: var(--color-${tone});
  --globe-surface: var(--color-surface);
  --globe-overlay: var(--color-surface-overlay);
  --globe-rim: var(--color-border-strong);
  --globe-mono: ui-monospace, SFMono-Regular, Menlo, monospace;
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 999px;
  touch-action: pan-y;
  user-select: none;
  cursor: grab;
  outline-offset: 4px;
}
.globe:active { cursor: grabbing; }
.globe:focus-visible { outline: 2px solid var(--color-ring); }
.globe__canvas { display: block; width: 100%; height: 100%; }
.globe__hint {
  position: absolute;
  right: 0;
  bottom: 8px;
  left: 0;
  margin: 0;
  pointer-events: none;
  font-size: 10px;
  line-height: 14px;
  text-align: center;
  color: var(--color-fg-subtle);
  transition: opacity 300ms;
}
.globe[data-touched] .globe__hint { opacity: 0; }
${srOnlyCss('.globe__sr')}
@media (prefers-reduced-motion: reduce) {
  .globe__hint { transition: none; }
}`,
    js: `// Globo de pontos em canvas: gira sozinho, arrasta com impulso e responde às setas (sem biblioteca).
(() => {
  const options = {
    maxTilt: 60,
    keyStep: 15, // graus por seta (com Shift, o triplo)
    labelsUppercase: true,
  }
  // Terra: Natural Earth (domínio público), grade de 1°; as linhas vão de 90°N a 90°S e os trechos alternam mar e terra.
  const LAND = ${jsString(LAND)}
  const RUN = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'
  const RAD = Math.PI / 180
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let landGrid = null
  const dotCache = new Map()
  let uid = 0

  function land() {
    if (landGrid) return landGrid
    landGrid = new Uint8Array(360 * 180)
    LAND.split('.').forEach((row, r) => {
      let c = 0
      let value = 0
      for (const ch of row) {
        const n = RUN.indexOf(ch)
        if (value) landGrid.fill(1, r * 360 + c, r * 360 + c + n)
        c += n
        value ^= 1
      }
    })
    return landGrid
  }
  const isLand = (lat, lon) => land()[Math.min(179, Math.floor(90 - lat)) * 360 + (Math.floor(lon + 180) % 360)] === 1
  // Pontos espalhados por igual (esfera de Fibonacci), guardados onde há terra.
  function landDots(count) {
    if (dotCache.has(count)) return dotCache.get(count)
    const out = []
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < count; i++) {
      const y = 1 - (2 * (i + 0.5)) / count
      const r = Math.sqrt(1 - y * y)
      const x = r * Math.sin(golden * i)
      const z = r * Math.cos(golden * i)
      if (isLand(Math.asin(y) / RAD, Math.atan2(x, z) / RAD)) out.push(x, y, z)
    }
    const dots = new Float32Array(out)
    dotCache.set(count, dots)
    return dots
  }
  // Os tokens do tema chegam em hexadecimal ou rgb(); outra coisa vira cinza.
  function rgbOf(color, fallback) {
    const c = color.trim()
    if (!c) return fallback
    const hex = c.replace('#', '')
    if (/^[0-9a-f]{6}$/i.test(hex)) return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
    if (/^[0-9a-f]{3}$/i.test(hex)) return [...hex].map((h) => parseInt(h + h, 16))
    const n = c.match(/[\\d.]+/g)
    return n && n.length >= 3 ? [Number(n[0]), Number(n[1]), Number(n[2])] : fallback
  }
  const rgba = ([r, g, b], a = 1) => 'rgba(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ',' + a + ')'
  const mixRgb = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  const toVec = (lat, lon) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)]
  // Pontos pelo círculo máximo de a até b, levantados da superfície no meio (viagens longas voam mais alto).
  function arcPath(a, b, steps = 48) {
    const angle = Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])))
    const lift = 0.05 + 0.17 * (angle / Math.PI)
    const s = Math.sin(angle) || 1
    const pts = []
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const wa = Math.sin((1 - t) * angle) / s
      const wb = Math.sin(t * angle) / s
      const h = 1 + lift * Math.sin(Math.PI * t)
      pts.push([(wa * a[0] + wb * b[0]) * h, (wa * a[1] + wb * b[1]) * h, (wa * a[2] + wb * b[2]) * h])
    }
    return pts
  }

  function globe(root) {
    const canvas = root.querySelector('.globe__canvas')
    const ctx = canvas.getContext('2d')
    const desc = root.querySelector('[data-globe-description]')
    desc.id ||= 'globe-desc-' + ++uid
    root.setAttribute('aria-describedby', desc.id)
    const markers = [...root.querySelectorAll('[data-globe-marker]')].map((li) => ({ id: li.dataset.globeMarker, lat: Number(li.dataset.lat), lon: Number(li.dataset.lon), label: li.textContent.trim() }))
    const byId = new Map(markers.map((m) => [m.id, m]))
    const arcs = [...root.querySelectorAll('[data-globe-arc]')]
      .map((li) => [byId.get(li.dataset.from), byId.get(li.dataset.to)])
      .filter(([a, b]) => a && b)
      .map(([a, b]) => arcPath(toVec(a.lat, a.lon), toVec(b.lat, b.lon)))
    const autoRotate = Number(root.dataset.autoRotate) || 0
    const dots = landDots(Number(root.dataset.density) || 9000)
    const graticule = root.hasAttribute('data-graticule')
    const showLabels = root.hasAttribute('data-labels')
    const home = { yaw: -Number(root.dataset.viewLon || 0), tilt: Number(root.dataset.viewLat || 0) }
    const s = { yaw: home.yaw, tilt: home.tilt, vYaw: 0, dragging: null, lastInput: 0, target: null, visible: true, frame: 0, last: 0 }
    let size = 0
    let dpr = 1
    let colors = { fg: [246, 246, 240], tone: [255, 242, 26], surface: [33, 33, 33], overlay: [51, 51, 51], rim: [122, 122, 122] }
    let mono = 'ui-monospace, monospace'
    let colorsRead = -Infinity
    const still = () => reduced.matches

    // As cores vêm das variáveis --globe-* (tokens do tema), relidas a cada meio segundo e quando o tema muda.
    function readColors() {
      const css = getComputedStyle(root)
      const v = (name, fallback) => rgbOf(css.getPropertyValue(name), fallback)
      colors = { fg: v('--globe-fg', colors.fg), tone: v('--globe-tone', colors.tone), surface: v('--globe-surface', colors.surface), overlay: v('--globe-overlay', colors.overlay), rim: v('--globe-rim', colors.rim) }
      mono = css.getPropertyValue('--globe-mono').trim() || mono
    }
    function resize() {
      const w = root.clientWidth
      dpr = Math.min(2, window.devicePixelRatio || 1)
      size = w
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(w * dpr)
      draw(performance.now())
    }
    function draw(now) {
      if (!size) return
      if (now - colorsRead > 500) {
        readColors()
        colorsRead = now
      }
      const R = size * 0.4
      const c = size / 2
      const cy = Math.cos(s.yaw * RAD)
      const sy = Math.sin(s.yaw * RAD)
      const ct = Math.cos(s.tilt * RAD)
      const st = Math.sin(s.tilt * RAD)
      // Vista ortográfica: gira em volta dos polos (yaw) e inclina os polos (tilt). z > 0 está de frente.
      const project = (x, y, z) => {
        const x1 = x * cy + z * sy
        const z1 = -x * sy + z * cy
        return [c + x1 * R, c - (y * ct - z1 * st) * R, y * st + z1 * ct]
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)

      const halo = ctx.createRadialGradient(c, c, R * 0.98, c, c, R * 1.12)
      halo.addColorStop(0, rgba(colors.fg, 0.07))
      halo.addColorStop(1, rgba(colors.fg, 0))
      ctx.fillStyle = halo
      ctx.fillRect(0, 0, size, size)

      const glow = ctx.createRadialGradient(c - R * 0.35, c - R * 0.4, R * 0.1, c, c, R)
      glow.addColorStop(0, rgba(mixRgb(colors.surface, colors.fg, 0.07)))
      glow.addColorStop(1, rgba(colors.surface))
      ctx.beginPath()
      ctx.arc(c, c, R, 0, Math.PI * 2)
      ctx.fillStyle = glow
      ctx.fill()
      ctx.lineWidth = 1
      ctx.strokeStyle = rgba(colors.rim)
      ctx.stroke()

      if (graticule) {
        ctx.strokeStyle = rgba(colors.fg, 0.14)
        ctx.lineWidth = 0.75
        ctx.beginPath()
        const line = (pts) => {
          let pen = false
          for (const [lat, lon] of pts) {
            const [px, py, pz] = project(...toVec(lat, lon))
            if (pz > 0) {
              if (pen) ctx.lineTo(px, py)
              else ctx.moveTo(px, py)
              pen = true
            } else pen = false
          }
        }
        for (let lon = -180; lon < 180; lon += 30) line(Array.from({ length: 61 }, (_, i) => [-90 + i * 3, lon]))
        for (let lat = -60; lat <= 60; lat += 30) line(Array.from({ length: 121 }, (_, i) => [lat, -180 + i * 3]))
        ctx.stroke()
      }

      // Pontos de terra, mais claros e maiores de frente; agrupados por brilho para poucas chamadas de fill.
      const buckets = [[], [], [], [], [], []]
      for (let i = 0; i < dots.length; i += 3) {
        const [px, py, pz] = project(dots[i], dots[i + 1], dots[i + 2])
        if (pz <= 0.02) continue
        buckets[Math.min(5, Math.floor(pz * 6))].push(px, py, pz)
      }
      buckets.forEach((pts, b) => {
        if (!pts.length) return
        ctx.fillStyle = rgba(colors.fg, 0.28 + b * 0.12)
        ctx.beginPath()
        for (let i = 0; i < pts.length; i += 3) {
          const r = Math.max(0.55, size / 520) * (0.65 + 0.35 * pts[i + 2])
          ctx.rect(pts[i] - r, pts[i + 1] - r, r * 2, r * 2)
        }
        ctx.fill()
      })

      const t = now / 1000
      const moving = !still()
      arcs.forEach((pts, k) => {
        const screen = pts.map((p) => {
          const [px, py, pz] = project(p[0], p[1], p[2])
          return [px, py, pz < 0 && (px - c) ** 2 + (py - c) ** 2 < R * R ? 0 : 1]
        })
        ctx.strokeStyle = rgba(colors.tone, 0.7)
        ctx.lineWidth = 1.25
        ctx.beginPath()
        let pen = false
        for (const [px, py, on] of screen) {
          if (on) {
            if (pen) ctx.lineTo(px, py)
            else ctx.moveTo(px, py)
            pen = true
          } else pen = false
        }
        ctx.stroke()
        if (moving) {
          const [px, py, on] = screen[Math.round(((t * 0.35 + k * 0.27) % 1) * (screen.length - 1))]
          if (on) {
            ctx.beginPath()
            ctx.arc(px, py, 2.4, 0, Math.PI * 2)
            ctx.fillStyle = rgba(colors.tone)
            ctx.shadowColor = rgba(colors.tone)
            ctx.shadowBlur = 8
            ctx.fill()
            ctx.shadowBlur = 0
          }
        }
      })

      // Locais: um ponto e um anel que pulsa; os nomes também são desenhados aqui (nada no DOM a cada quadro).
      const labels = []
      markers.forEach((m, k) => {
        const [px, py, pz] = project(...toVec(m.lat, m.lon))
        if (showLabels && pz > 0.1) labels.push({ text: options.labelsUppercase ? m.label.toUpperCase() : m.label, x: px, y: py, alpha: Math.min(1, (pz - 0.1) * 4) })
        if (pz <= 0) return
        if (moving) {
          const phase = (t * 0.8 + k * 0.17) % 1
          ctx.beginPath()
          ctx.arc(px, py, 3 + phase * 11, 0, Math.PI * 2)
          ctx.strokeStyle = rgba(colors.tone, (1 - phase) * 0.7)
          ctx.lineWidth = 1.25
          ctx.stroke()
        }
        ctx.beginPath()
        ctx.arc(px, py, 3.2, 0, Math.PI * 2)
        ctx.fillStyle = rgba(colors.tone)
        ctx.fill()
        ctx.lineWidth = 1.5
        ctx.strokeStyle = rgba(colors.surface)
        ctx.stroke()
      })

      ctx.font = '500 11px ' + mono
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'center'
      if ('letterSpacing' in ctx) ctx.letterSpacing = '1.3px'
      for (const l of labels) {
        const w = ctx.measureText(l.text).width + 14
        const h = 19
        const x = Math.min(Math.max(l.x - w / 2, 2), size - w - 2)
        const y = l.y - 12 - h
        ctx.globalAlpha = l.alpha
        ctx.beginPath()
        if (ctx.roundRect) ctx.roundRect(x, y, w, h, 6)
        else ctx.rect(x, y, w, h)
        ctx.fillStyle = rgba(colors.overlay, 0.92)
        ctx.fill()
        ctx.lineWidth = 1
        ctx.strokeStyle = rgba(colors.rim)
        ctx.stroke()
        ctx.fillStyle = rgba(colors.fg)
        ctx.fillText(l.text, x + w / 2, y + h / 2 + 0.5)
      }
      ctx.globalAlpha = 1
    }
    const redraw = () => draw(performance.now())

    function loop(now) {
      const dt = Math.min(0.05, (now - s.last) / 1000 || 0)
      s.last = now
      if (s.target) {
        // As voltas pelo teclado chegam suaves ao destino.
        const k = 1 - Math.pow(0.0005, dt)
        s.yaw += (s.target.yaw - s.yaw) * k
        s.tilt += (s.target.tilt - s.tilt) * k
        if (Math.abs(s.target.yaw - s.yaw) < 0.05 && Math.abs(s.target.tilt - s.tilt) < 0.05) s.target = null
      } else if (!s.dragging) {
        // O impulso depois de soltar, e então o giro sozinho volta.
        s.yaw += s.vYaw * dt
        s.vYaw *= Math.pow(0.08, dt)
        if (Math.abs(s.vYaw) < 1 && now - s.lastInput > 1200) s.yaw += autoRotate * dt
      }
      draw(now)
      s.frame = requestAnimationFrame(loop)
    }
    // Fora da tela, com a aba escondida ou com movimento reduzido: um quadro parado, sem laço.
    function start() {
      cancelAnimationFrame(s.frame)
      if (still() || !s.visible || document.hidden) {
        s.frame = 0
        if (still()) s.target = null
        redraw()
        return
      }
      s.last = performance.now()
      s.frame = requestAnimationFrame(loop)
    }
    const touched = () => (root.dataset.touched = '')

    root.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      s.dragging = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }
      s.target = null
      s.vYaw = 0
      s.lastInput = performance.now()
      root.setPointerCapture?.(e.pointerId)
      touched()
    })
    root.addEventListener('pointermove', (e) => {
      const d = s.dragging
      if (!d || d.id !== e.pointerId) return
      const now = performance.now()
      const scale = 180 / Math.max(200, root.clientWidth || 400)
      const dYaw = (e.clientX - d.x) * scale
      s.yaw += dYaw
      // Mouse e caneta inclinam; no toque, arrastar na vertical rola a página.
      if (e.pointerType !== 'touch') s.tilt = Math.max(-options.maxTilt, Math.min(options.maxTilt, s.tilt + (e.clientY - d.y) * scale))
      s.vYaw = s.vYaw * 0.6 + (dYaw / (Math.max(1, now - d.t) / 1000)) * 0.4
      s.dragging = { id: d.id, x: e.clientX, y: e.clientY, t: now }
      s.lastInput = now
      if (still()) redraw()
    })
    const endDrag = (e) => {
      if (s.dragging?.id !== e.pointerId) return
      // Um ponteiro que parou antes de soltar não joga nada.
      if (performance.now() - s.dragging.t > 80 || still()) s.vYaw = 0
      s.dragging = null
      s.lastInput = performance.now()
    }
    root.addEventListener('pointerup', endDrag)
    root.addEventListener('pointercancel', endDrag)
    root.addEventListener('keydown', (e) => {
      const base = s.target ?? { yaw: s.yaw, tilt: s.tilt }
      const step = e.shiftKey ? options.keyStep * 3 : options.keyStep
      let next = null
      if (e.key === 'ArrowLeft') next = { yaw: base.yaw - step, tilt: base.tilt }
      else if (e.key === 'ArrowRight') next = { yaw: base.yaw + step, tilt: base.tilt }
      else if (e.key === 'ArrowUp') next = { yaw: base.yaw, tilt: Math.min(options.maxTilt, base.tilt + step) }
      else if (e.key === 'ArrowDown') next = { yaw: base.yaw, tilt: Math.max(-options.maxTilt, base.tilt - step) }
      else if (e.key === 'Home') next = { ...home }
      if (!next) return
      e.preventDefault()
      touched()
      s.vYaw = 0
      s.lastInput = performance.now()
      if (still()) {
        s.yaw = next.yaw
        s.tilt = next.tilt
        redraw()
      } else s.target = next
    })

    new ResizeObserver(resize).observe(root)
    // Troca de tema (no documento ou num ancestral com data-theme) repinta na hora.
    const mo = new MutationObserver(() => {
      colorsRead = -Infinity
      redraw()
    })
    new Set([document.documentElement, root.closest('[data-theme]')].filter(Boolean)).forEach((el) => mo.observe(el, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] }))
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
      colorsRead = -Infinity
      redraw()
    })
    new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting
      start()
    }).observe(root)
    document.addEventListener('visibilitychange', start)
    reduced.addEventListener('change', start)
    resize()
    start()
    document.fonts?.ready.then(redraw)
  }

  document.querySelectorAll('[data-globe]').forEach(globe)
})()
`,
  }
}

export default port
