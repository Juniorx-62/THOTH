/**
 * O cartão de exemplo dos portes (a marca THOTH e duas linhas de texto), igual ao SampleCard dos componentes
 * em React (FadeOut, SwipeDismiss, ScrollReveal). Só monta texto: cada porte o põe no próprio HTML e CSS.
 */
export function sampleCardHtml(indent = '', extraClass = ''): string {
  return [
    `<div class="sample-card${extraClass ? ` ${extraClass}` : ''}">`,
    `  <span class="sample-card__mark">`,
    `    <svg viewBox="0 0 28 28" aria-hidden="true">`,
    `      <path d="M19.6 4L24 8.4L19.6 12.8L15.2 8.4Z" fill="#e6d800" />`,
    `      <path fill-rule="evenodd" d="M11.92 1.67A12.5 12.5 0 1 0 26.33 16.08A10.2 10.2 0 0 1 11.92 1.67Z" fill="#fafafa" />`,
    `    </svg>`,
    `  </span>`,
    `  <span class="sample-card__text">`,
    `    <span class="sample-card__line"></span>`,
    `    <span class="sample-card__line sample-card__line--short"></span>`,
    `  </span>`,
    `</div>`,
  ]
    .map((line) => indent + line)
    .join('\n')
}

export const sampleCardCss = `.sample-card {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 224px;
  max-width: 100%;
  box-sizing: border-box;
  padding: 14px;
  border: 1px solid #3a3a3a;
  border-radius: 12px;
  background: #1c1c1c;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.3), 0 2px 4px -2px rgb(0 0 0 / 0.3);
}
.sample-card__mark {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 8px;
  background: rgb(230 216 0 / 0.14);
}
.sample-card__mark svg {
  width: 20px;
  height: 20px;
}
.sample-card__text {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}
.sample-card__line {
  width: 80%;
  height: 8px;
  border-radius: 999px;
  background: rgb(250 250 250 / 0.8);
}
.sample-card__line--short {
  width: 50%;
  height: 6px;
  background: rgb(163 163 163 / 0.6);
}`
