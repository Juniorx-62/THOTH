/** Texto vindo dos controles da página, seguro dentro do HTML de um porte (conteúdo e atributos). */
export const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Texto vindo dos controles da página como literal de string no JavaScript de um porte. */
export const jsString = (s: string) => JSON.stringify(s)

/** Estilo das cópias só para leitores de tela (o texto inteiro, quando as letras são divididas). */
export const srOnlyCss = (selector: string) => `${selector} {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}`
