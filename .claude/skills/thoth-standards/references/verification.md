# Verificação: comandos, navegador e armadilhas

Como provar que uma peça funciona. As skills criadoras usam isto para conferir o próprio trabalho; a `element-auditor` usa para juntar evidências.

## Comandos

| O quê | Comando | Observação |
| --- | --- | --- |
| Portão antes do push | `npm run verify` | Tipos, testes, regras de dependência, marca e catálogo, em menos de um minuto |
| Tipos | `npm run typecheck` | O `npx tsc` falha nesta máquina; o script usa o `tsc` do projeto |
| Testes | `npm test` | `src/**/*.test.ts` no `node:test` |
| Build de produção | `npm run build` | Não confere tipos |
| Servir o build | `npm run start` | `PORT` define a porta; outra sessão pode estar na 3000 |
| Servidor de desenvolvimento | `npm run dev` (porta 3000) | Ou a configuração `thoth-node` de `.claude/launch.json` |
| Varredura de páginas | `npm run check:pages -- <origem> --only=/components/<id>` | No build de produção |
| Exportações | `npm run check:exports -- --only=<tipo>:<id> --no-write` | Localmente só confere: o GitHub Actions valida o que mudou depois do push e grava o `report.json` (`--stale` faz o mesmo aqui) |
| Catálogo e índice leve | `npm run check:catalog` · `npm run catalog:index` | O índice precisa ser gerado de novo ao incluir ou renomear peças |
| Miniaturas do Kit | `npm run kit:thumbs -- <id>` | |
| Tokens e marca (grava arquivos) | `npm run brand` | `npm run check:brand` confere sem gravar |
| Contratos de uma peça | `node .claude/skills/thoth-standards/scripts/inspect-element.mjs <tipo>:<id> [mais alvos]` | Carrega o catálogo inteiro: de 35 s a mais de 4 min, conforme a carga da máquina; sai com código 1 quando há `[ERRO]` |

Instalar dependências: `bun install` (o lockfile do projeto é o `bun.lock`); sem Bun, `npm install` também funciona. Os scripts `check:*`, `kit:*` e `og` usam o Chrome ou o Edge instalado (`CHROME_PATH` se estiver em outro lugar).

## Servidor de desenvolvimento

- Use a ferramenta de prévia (`preview_start` com a configuração de `.claude/launch.json`), não um terminal solto.
- Outra sessão costuma ocupar a porta 3000 (e outras). Um servidor que já está rodando serve **esta** pasta? Peça um arquivo que só existe aqui (um arquivo novo ou não commitado): `curl -s -o /dev/null -w "%{http_code}" "http://[::1]:<porta>/<caminho do arquivo>"`. Com 200, use esse servidor só para leitura. Senão, suba o seu numa porta livre com `--strictPort` (configuração temporária no `launch.json`, removida no fim) e abra `http://localhost:<porta>`. O Vite escuta em `[::1]`; o Chromium resolve `localhost` para `[::1]`.
- Dois servidores dividem `node_modules/.vite`: um "Failed to fetch dynamically imported module …/.vite/deps/x.js" pede reiniciar o seu servidor.
- A primeira abertura de uma página que carrega a camada de exportação leva uns 10 s no modo de desenvolvimento.
- Varredura de muitas páginas (`check-pages.mjs` sem `--only`, ou 100+ visitas) contra o servidor de desenvolvimento falha com `net::ERR_INSUFFICIENT_RESOURCES`: rode contra um build de produção. Uma ou poucas páginas no modo de desenvolvimento funcionam.
- Servidor de outra sessão quebrado (por exemplo `504 Outdated Optimize Dep` ao abrir `/code`) e você não pode reiniciá-lo: suba o seu numa porta livre ou, só para peças sem mudanças locais, use o site publicado (`https://thoth-lab.vercel.app`). Condição para o site publicado valer como evidência: `git status --porcelain -- <arquivos da peça>` vazio e `git rev-parse HEAD` igual a `git rev-parse origin/main` (sem `fetch`, isso compara com a última busca; diga isso no laudo).
- No Git Bash, argumentos que começam com `/` viram caminhos do Windows: prefixe com `MSYS_NO_PATHCONV=1` (por exemplo, `--only=/kit`).

## Navegador automatizado

- Prefira as ferramentas do Playwright. O painel de navegador embutido costuma ficar escondido, e página escondida não recebe `ResizeObserver`: gráficos, `FitStage` e `KitFrame` parecem quebrados sem estar.
- O Playwright usa um perfil só: se outra sessão estiver com ele, as chamadas falham com "Browser is already in use". Alternativa: o cliente CDP do próprio repositório (`scripts/lib/chrome.mjs`: `launch()` → `newPage()` → `goto`, `eval`, `screenshot`, `resize`, `errors()`) num script no scratchpad. Para interação real (não `element.click()`), `page.call(método, parâmetros)` envia comandos do DevTools: `Input.dispatchMouseEvent` (`mousePressed`/`mouseReleased` nas coordenadas de `getBoundingClientRect`) e `Input.dispatchKeyEvent` (`keyDown`/`keyUp`).
- `.playwright-mcp/` (onde o Playwright grava arquivos) não está no `.gitignore`: o que fica lá aparece no `git status`. Apague só os arquivos que você criou.
- Capturas de tela e saídas de verificação ficam no scratchpad da sessão, nunca no repositório.
- O Playwright grava um instantâneo da página e um log do console em `.playwright-mcp/` a cada navegação: anote o que existia antes e apague só o que apareceu.
- Muitas interações seguidas (mudar cada controle e medir) cabem num único `browser_run_code_unsafe` com `page.click`, `page.keyboard` e medidas; uma chamada por clique é lenta demais.
- Elemento com `aria-disabled="true"` (o THOTH usa de propósito em `Button` com `disabledReason` e no botão travado do `confirm`): o `click()` do Playwright espera ele ficar "habilitado" e estoura o tempo. Use `click({ force: true })`, que continua sendo um clique de mouse.
- Logo depois de carregar ou recarregar, o primeiro clique pode chegar antes da hidratação e se perder. Espere um sinal de que o React assumiu a página: nas páginas de peça, o painel de código sai de `[role="status"][aria-label="Montando o código para exportação"]`; em geral, repita a ação até o efeito aparecer (um `dialog[open]`, uma mudança de `aria-*`).

## Rotas para verificar

| Peça | Páginas |
| --- | --- |
| Componente | `/components/<id>`, `/playground/<id>`, `/code?component=<id>`, cartão em `/components?category=<categoria>` |
| Item do Kit | `/kit/<id>`, `/code?kit=<id>`, cartão em `/kit` |
| Animação | `/animations/<id>`, cartão em `/animations?category=<categoria>` |
| Tela | `/layouts/<id>`, cartão em `/layouts` |
| Guia (consumidor de componentes) | `/guides/<id>` (ids em `src/catalog/guides.ts`; as páginas ficam em `src/features/guides/`) |

## Receitas de checagem no navegador

**Console**: recarregue a página e leia as mensagens de erro e aviso do console (hidratação, chaves repetidas, imports que falharam).

**Rolagem lateral** em 375 px (largura do celular):

```js
// devolve a sobra em px (0 é o esperado)
document.documentElement.scrollWidth - window.innerWidth
```

**Rolagem lateral com janelas e flutuantes**: um `<dialog>` modal ou uma camada flutuante aberta a partir da prévia "Celular · 375 px" sai da moldura (camada superior, posição fixa na janela do navegador). Para essas peças, confira também numa janela real de 375 px de largura.

**Tema**: o padrão do app é escuro (`localStorage['thoth:theme-preference']`, padrão `'dark'`). Troque pelo botão de tema do cabeçalho, pelo seletor de tema da própria prévia, ou com `document.documentElement.dataset.theme = 'light'` para uma checagem rápida.

**Contraste** de um texto sobre o fundo que ele realmente tem (cores de token saem em `oklch` e muitas têm transparência, como `bg-error/12`): componha as camadas num canvas e calcule a razão WCAG. Aproximação: ignora imagens de fundo, gradientes e `opacity` de ancestrais.

```js
function contrast(el) {
  const c = document.createElement('canvas'); c.width = c.height = 1
  const x = c.getContext('2d', { willReadFrequently: true })
  const paint = (css) => { x.fillStyle = '#000'; x.fillStyle = css; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data] }
  x.fillStyle = '#fff'; x.fillRect(0, 0, 1, 1)
  const chain = []; for (let n = el; n; n = n.parentElement) chain.unshift(getComputedStyle(n).backgroundColor)
  let bg; for (const layer of chain) bg = paint(layer)
  const fg = paint(getComputedStyle(el).color)
  const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
  const [a, b] = [lum(fg), lum(bg)].sort((p, q) => q - p)
  return Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100   // AA: 4,5 (texto normal) e 3 (texto grande)
}
```

**Movimento reduzido**: a preferência padrão de movimento segue o sistema, então emule `prefers-reduced-motion: reduce` (Playwright: `page.emulateMedia({ reducedMotion: 'reduce' })`) e recarregue. Confira `document.documentElement.dataset.motion === 'reduce'`.

**Verificação de acessibilidade em qualquer parte da página** (só no servidor de desenvolvimento, que serve os módulos do projeto):

```js
const { auditElement } = await import('/src/features/library/a11y-check.ts')
auditElement(document.querySelector('main')).map((i) => `${i.severity} · ${i.rule} · ${i.element}`)
```

Para componentes, a própria página mostra o resultado: "Acessibilidade: nenhum problema nas verificações automáticas." ou "N pontos para revisar.".

**Controles do painel**: na Área de testes, mude cada controle e confirme que a prévia muda (texto, atributo ou medida do elemento). A URL guarda o estado em `?props=` (JSON com valores primitivos), útil para abrir uma configuração direto.

**Teclado**: percorra a peça com Tab, Shift+Tab, setas, Home, End, Enter, Espaço e Esc, conferindo `document.activeElement` e os atributos `aria-*` a cada passo.

## O que não fazer durante uma verificação

- Não rode `check:exports` completo junto com um build de produção ou com muita navegação automatizada: as checagens no Chrome usam esperas fixas e ficam instáveis com a CPU ocupada.
- Não grave `report.json` numa verificação que não deve alterar arquivos (use `--no-write`).
- Não deixe configuração temporária, servidor ou arquivo de captura para trás.
