import type { VanillaPort } from '../../types'

const ITEMS = [
  { who: 'Ana Duarte', what: 'aprovou o orçamento de novembro', when: 'agora', photo: '/fotos/pessoas/ana.webp', tag: 'Aprovado' },
  { who: 'Rafael Lima', what: 'enviou 3 arquivos para o cliente', when: 'há 2 min', photo: '/fotos/pessoas/rafael.webp', tag: 'Enviado' },
  { who: 'Beatriz Alves', what: 'comentou no protótipo da home', when: 'há 5 min', photo: '/fotos/pessoas/beatriz.webp', tag: 'Comentário' },
  { who: 'Diego Prado', what: 'fechou a revisão de acessibilidade', when: 'há 9 min', photo: '/fotos/pessoas/diego.webp', tag: 'Concluído' },
  { who: 'Camila Rocha', what: 'agendou a entrega para sexta, 9h', when: 'há 14 min', photo: '/fotos/pessoas/camila.webp', tag: 'Agendado' },
  { who: 'Lucas Matos', what: 'atualizou o estoque de 12 produtos', when: 'há 21 min', photo: '/fotos/pessoas/lucas.webp', tag: 'Estoque' },
  { who: 'Carla Nunes', what: 'abriu uma nova proposta comercial', when: 'há 32 min', photo: '/fotos/pessoas/carla.webp', tag: 'Novo' },
  { who: 'Marcos Reis', what: 'publicou a versão 2.4 do aplicativo', when: 'há 1 h', photo: '/fotos/pessoas/marcos.webp', tag: 'Publicado' },
]

const list = (hidden: boolean) => `      <ul class="infinite-scroll__list"${hidden ? ' aria-hidden="true"' : ''}>
${ITEMS.map(
  (it) => `        <li class="infinite-scroll__item">
          <img src="${it.photo}" alt="" draggable="false" decoding="async">
          <span class="infinite-scroll__text">
            <span class="infinite-scroll__line"><b>${it.who}</b> <span>${it.what}</span></span>
            <span class="infinite-scroll__when">${it.when}</span>
          </span>
          <span class="infinite-scroll__tag">${it.tag}</span>
        </li>`,
).join('\n')}
      </ul>`

/**
 * Rolagem infinita em HTML, CSS e JavaScript puro (porte de InfiniteScroll.tsx): a lista é desenhada duas vezes e
 * desliza exatamente metade da própria altura pela Web Animations API, então o laço não tem emenda; a cópia fica
 * escondida dos leitores de tela. Desacelera com o mouse em cima e pausa fora da tela. Com movimento reduzido, a
 * lista fica parada e se lê como uma lista comum.
 */
export const infiniteScrollPort: VanillaPort = (p, t) => ({
  html: `<div class="infinite-scroll" role="group" aria-label="Atividade da equipe" data-infinite-scroll>
  <div class="infinite-scroll__head">
    <span class="infinite-scroll__title">Atividade da equipe</span>
    <span class="infinite-scroll__live"><span></span> ao vivo</span>
  </div>
  <div class="infinite-scroll__window">
    <div class="infinite-scroll__track">
${list(false)}
${list(true)}
    </div>
  </div>
</div>`,
  css: `.infinite-scroll {
  width: min(440px, 100%);
  max-width: 100%;
  overflow: hidden;
  border: 1px solid #3a3a3a;
  border-radius: 16px;
  background: #1f1f1f;
  font-family: system-ui, sans-serif;
}
.infinite-scroll__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #3a3a3a;
}
.infinite-scroll__title {
  font-size: 14px;
  font-weight: 600;
  color: #f6f6f0;
}
.infinite-scroll__live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #9a9a94;
}
.infinite-scroll__live span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #5cc48f;
}
.infinite-scroll__window {
  height: 256px;
  box-sizing: border-box;
  padding: 12px;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent);
  mask-image: linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent);
}
.infinite-scroll__track {
  will-change: transform;
}
.infinite-scroll__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0 0 8px;
  list-style: none;
}
.infinite-scroll__item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #3a3a3a;
  border-radius: 12px;
  background: #2a2a2a;
}
.infinite-scroll__item img {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 50%;
  object-fit: cover;
  outline: 1px solid rgb(246 246 240 / 0.1);
  outline-offset: -1px;
}
.infinite-scroll__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}
.infinite-scroll__line {
  overflow: hidden;
  font-size: 14px;
  color: #f6f6f0;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.infinite-scroll__line span {
  color: #bdbdb6;
}
.infinite-scroll__when {
  font-size: 12px;
  color: #9a9a94;
}
.infinite-scroll__tag {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgb(255 242 26 / 0.12);
  color: #fff21a;
  font-size: 10px;
  font-weight: 500;
}`,
  js: `// Rolagem infinita: a lista dupla desliza metade da própria altura, sem fim (Web Animations API, sem biblioteca).
const options = {
  duration: ${t.duration}, // ms para a lista percorrer a própria altura uma vez
  direction: '${p.direction === 'down' ? 'down' : 'up'}', // 'up' sobe, 'down' desce
  slowOnHover: ${p.slowOnHover !== false}, // desacelera com o mouse em cima
}

function infiniteScroll(root, opts = options) {
  const track = root.querySelector('.infinite-scroll__track')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let anim = null

  function start() {
    anim?.cancel()
    anim = null
    if (reduce.matches) return // parada, uma lista comum
    anim = track.animate(
      { transform: opts.direction === 'up' ? ['translateY(0)', 'translateY(-50%)'] : ['translateY(-50%)', 'translateY(0)'] },
      { duration: opts.duration, iterations: Infinity, easing: 'linear' },
    )
  }
  start()
  reduce.addEventListener('change', start)
  // Fora da tela, a lista não vale a animação.
  new IntersectionObserver(([entry]) => {
    if (!anim) return
    if (entry.isIntersecting) anim.play()
    else anim.pause()
  }).observe(root)
  root.addEventListener('pointerenter', () => opts.slowOnHover && anim?.updatePlaybackRate(0.25))
  root.addEventListener('pointerleave', () => anim?.updatePlaybackRate(1))
}

document.querySelectorAll('[data-infinite-scroll]').forEach((root) => infiniteScroll(root))
`,
})
