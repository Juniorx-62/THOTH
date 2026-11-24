# F12 · Segurança e dependências (THOTH, Orthos UI, GLYPHOS)

Status: **Parcial** (L1.7 e L1.8 executados em 23/11/2026, só leitura; nenhum arquivo de código alterado).

## Escopo e método

- Repositórios: THOTH, Orthos UI e GLYPHOS (todos na `main`). Método: varredura estática com grep/leitura (innerHTML, outerHTML, insertAdjacentHTML, dangerouslySetInnerHTML, srcdoc, postMessage, eval, new Function, href/src dinâmicos, window.open, JSON.parse, createObjectURL, DOMParser/SVG), `bun audit`, leitura de `src/start.ts` (cabeçalhos), `.github/workflows`, busca de segredos por padrões e por arquivos rastreados.
- Já corrigidos por outras frentes e não repetidos: F9-01 (references com `javascript:`), F7-10 e F7-11.
- Sem editar código: nenhum achado P1/P2 claro, então não houve diário EM VOO.

## Diário

- Leitura de plano, regras e F9. Varredura dos três repositórios. Auditoria de dependências. Revisão de workflows, cabeçalhos e segredos. FEITO (somente leitura).

## Testes

| Cenário | Esperado | Obtido | Status | Evidência |
| --- | --- | --- | --- | --- |
| `npm audit` THOTH, GLYPHOS, Orthos UI | relatório | impossível: só há `bun.lock` (ENOLOCK); Orthos UI não tem `package.json` (sem dependências) | Não validado via npm | saída do npm |
| `bun audit` (lockfile real, o mesmo que a Vercel instala) | 0 vulnerabilidades | THOTH: 228 pacotes, 0; GLYPHOS: 211 pacotes, 0 | Aprovado | `bun audit` |
| Orthos: sanitização de SVG do logo-loader (`sanitizeSvg`) | sem script/imagem/uso externo | lista branca de tags, atributos validados por regex, nós criados por DOM (sem innerHTML) | Aprovado | orthos.js:1339-1395 |
| Orthos: `esc()` em interpolações de innerHTML; `safeUrl` em links (vídeo) | texto do usuário escapado | `esc` escapa & < > " '; `safeUrl` bloqueia javascript/data/vbscript; `img.src` só carrega imagem | Aprovado | orthos.js:15-18, 2124 |
| THOTH: ouvintes de `message` (preferences, CodePlayground, check.ts, sandbox.ts) | validam `e.source` | todos comparam `e.source` com a janela esperada; mensagens do iframe só viram texto/log (limitado a 20 mil caracteres) | Aprovado | arquivos citados |
| THOTH: iframes com `sandbox` | sem `allow-same-origin` | playground `allow-scripts allow-modals`, validação `allow-scripts`; origem opaca | Aprovado | sandbox.ts:12-14 |
| THOTH: `dangerouslySetInnerHTML` (source.tsx:170, build.ts:344) | só conteúdo do catálogo | HTML vem de funções do catálogo/Kit estático, não de entrada do usuário | Aprovado | leitura |
| THOTH/GLYPHOS: cabeçalhos de produção | nosniff, referrer, frame | `x-content-type-options`, `referrer-policy`, `x-frame-options: SAMEORIGIN` em páginas HTML; sem CSP por decisão documentada (srcdoc herda CSP; sandbox precisa de esm.sh/jsDelivr) | Aprovado com ressalva (F12-02) | start.ts |
| GLYPHOS: SVG de criações e backups | não vira HTML | renderizado por React ou via `<img src=data:>`; sem dangerouslySetInnerHTML nem innerHTML em src | Aprovado | grep |
| Segredos (padrões de chaves/tokens/PEM, arquivos .env/.key rastreados) | nenhum | nenhum achado real (só `autoComplete="new-password"`) | Aprovado | grep |
| Workflows | permissões mínimas, sem injeção | checks.yml: `contents: read`; exports.yml: `contents: write` (necessário para gravar report.json); entradas via `env`, sem `github.event` em `run`; ações em tags de versão | Aprovado com ressalva (F12-04) | .github |

## Achados

| Id | Projeto | Prioridade | Onde | Evidência | Situação |
| --- | --- | --- | --- | --- | --- |
| F12-01 | THOTH, GLYPHOS, Orthos UI | P3 | `.gitignore` | só `*.local` (THOTH, GLYPHOS) e nada sobre `.env` em nenhum dos três; um `.env` criado por engano seria rastreado | Aberto (sugestão: adicionar `.env` e `.env.*`) |
| F12-02 | THOTH, GLYPHOS | P3 | `src/start.ts` | sem Content-Security-Policy, sem `Permissions-Policy` e sem HSTS no app (HSTS costuma vir da Vercel) | Aceito: CSP omitida por decisão documentada; `Permissions-Policy` fica como evolução |
| F12-03 | GLYPHOS | P4 | `src/start.ts:11` | comentário aponta `docs/audits/SECURITY.md`, que não existe | Aberto (documentação) |
| F12-04 | THOTH | P3 | `.github/workflows/*.yml` | ações por tag móvel (`@v4`, `@v2`), não por SHA; `exports.yml` interpola `${{ steps.*.outcome }}` em `run` (valores controlados, sem risco real) | Aceito/Aberto (fixar SHAs é endurecimento opcional) |
| F12-05 | THOTH, GLYPHOS | P4 | raiz | `npm audit` inviável sem `package-lock.json`; auditoria feita com `bun audit` | Aceito (o `bun.lock` é a fonte da instalação) |
| F12-06 | GLYPHOS | P4 | `IconDetail.tsx:296,379,384`, `about.tsx:212` | `href` vindo do catálogo (licença, marca); `import-brands.ts` filtra só `https:`, mas o catálogo manual não tem validação de esquema | Aberto (sugestão: regra do `verify` exigindo `https:`) |

## Correções

Nenhuma (sem P1/P2). Nenhum arquivo de código alterado.

## Observação para o agente B (F3)

Editor/sandbox lidos só para auditoria, sem edição: `src/features/sandbox/sandbox.ts` e `CodePlayground.tsx` validam `e.source` e não usam `allow-same-origin`. O `postMessage(..., '*')` para o iframe é aceitável porque o destino é a própria janela do iframe de origem opaca; não há dado sensível na mensagem (só tema).

## Não validado

- `npm audit` (sem lockfile do npm); cabeçalhos reais de produção (só o código que os define foi lido, sem requisição ao domínio publicado); varredura de segredos no histórico do git; Orthos UI sem manifesto de dependências.
