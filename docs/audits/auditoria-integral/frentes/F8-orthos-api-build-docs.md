# F8 · Orthos UI · API JavaScript, independência, build/dist, documentação e suíte

Frente da auditoria integral de 23/11/2026. Projeto: `C:\Users\4Selet\www\orthos-ui` (servido em `http://localhost:8124`). Sem commits. Situação: **concluída** (suíte final 301/301 em 56 s; `python build.py --check`: "dist/ em dia"). Servidor 9408 encerrado, sem Chrome órfão; temporários e scripts mantidos em `...\Temp\auditoria-integral\F8\`. Observação: `dist/orthos-ui.html` aberto por `file://` registra no console um erro de CORS ao tentar ler `src/` (o site cai no código embutido; já documentado em `docs/arquitetura.md`).

## Diário (memória da frente)

- Início: lidas as regras, o prompt (princípios, 4.2, seções 8, 9, 11) e os arquivos da F4 e da F5 (src/ alterado por elas, `dist/` sem regenerar). Temporários em `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F8\` (CDP 9308; servidor 9408 = `python -m http.server` na pasta F8; `clean/` = cópia só do `dist/` mais as páginas de teste).
- `node --check src/orthos.js` ok; suíte em Chrome headless sem estrangulamento: 290/290 (48 s, console limpo). `python build.py --check` ANTES do build: "dist/ desatualizado: orthos-ui.html, orthos.css, orthos.js" (esperado: F4 e F5 só mexeram em `src/`). `python build.py` rodado; `--check` depois: "dist/ em dia". `dist/orthos.js` e `dist/orthos.css` idênticos byte a byte a `src/` (`cmp`).
- Independência: HTML estático do README (http e `file://`), estilos computados de 45 elementos crus com e sem a biblioteca, conflito com CSS externo (85 itens × 4 folhas × antes/depois), script no `<head>`, carga dupla, React 18 (StrictMode) e Vue 3 por CDN.
- API: toast (13), confirm/alert (10), command (8), tour (7), lightbox (5), skeleton/loading/open/close/icon/place/reveal/transition/dirty/logo/init/dados (19), todos por entrada real via CDP, no `dist/` copiado para fora do repositório, por http e por `file://`.
- Documentação: `docs/componentes.md` contra o código (grupos, ids, `data-ac`, eventos, atributos), Markdown e aba Código dos 85 itens (repo, `dist/` por http, `dist/` por `file://`).
- Build: hook e workflow com `dist/` desatualizado em clones temporários (3 casos de bloqueio, 1 de aceite), clone com fins de linha LF (CI) e `dist/` apagado.
- Correções em `src/orthos.js` (F8-01 a F8-03), `build.py` (F8-06), documentação e 11 testes novos. Suíte final: ver Testes.

## Método e ambiente

- Chrome headless (`--headless=new`, sem estrangulamento), perfil próprio, CDP 9308, cache desligado, entrada confiável (`Input.dispatchKeyEvent`, `dispatchMouseEvent`), nomes e papéis lidos da árvore de acessibilidade quando preciso. Cada cenário abre uma página nova.
- Páginas de teste (em `...\F8\clean\`, só com cópia do `dist/`): `static.html` (exemplo do README, sem alteração), `head.html` (script no `<head>` sem defer), `double.html` (duas cargas), `api.html` (alvos para as chamadas), `plain.html` e `host-bg.html` (hospedeiro cru), `react.html` (React 18.3.1 UMD, StrictMode), `vue.html` (Vue 3.5.13 global), `conf.html` (as 85 demos com folhas externas: preflight do Tailwind 3.4.17, Bootstrap 5.3.3, Pico 2.0.6 e um reset hostil próprio, antes e depois de `orthos.css`).
- Scripts: `indep1-3.mjs`, `leak.mjs`, `dark.mjs`, `conf.mjs`, `conf2.mjs`, `api1-3.mjs`, `fw.mjs`, `md.mjs`, `doccheck.mjs`, `suite.mjs` (e `rb.sh`: build mais cópia para `clean/`). Resultados em `res-*.json`.
- Máquina sob pressão (memória livre entre 270 e 1800 MB), sem reinício. Tempos servem só de referência.
- Não validado por ambiente: leitura visual de capturas (a leitura de imagem foi bloqueada no ambiente; a comparação com folhas externas foi numérica, por geometria e estilo computado).

## Contagem oficial dos itens do catálogo

**85 itens = 81 componentes + 4 modelos de tela.** Conferido em `DEMOS` (grupo, quantidade): Fundamentos 7, Formulários 21, Navegação 10, Feedback 16, Dados 14, Movimento 13 (soma 81) e Modelos 4 (`tpl-dashboard`, `tpl-login`, `tpl-checkout`, `tpl-pricing`). `docs/componentes.md` tem os mesmos números nos títulos (7, 21, 10, 16, 14, 13 e 4) e as mesmas linhas por grupo, sem id faltando ou sobrando. A página de testes dizia "85 componentes"; passou a dizer "85 itens do catálogo (81 componentes e 4 modelos de tela)". Comportamentos registrados em `Orthos.components`: 69 (68 usados pelas demos mais `copy`, que não tem página própria).

Suíte `tests/componentes.html`: 85 testes `monta:` + 85 `código copiado:` + testes de comportamento (120 antes desta frente e 131 agora).

## Testes

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| `node --check src/orthos.js` e suíte antes do build | íntegro, todos passam | ok; 290/290, 48 s, console limpo | Aprovado | `suite-base.json` |
| `python build.py --check` com `dist/` velho (F4 e F5 só alteraram `src/`) | falha e diz o que está velho | "desatualizado: orthos-ui.html, orthos.css, orthos.js" (exit 1) | Aprovado | terminal |
| `python build.py` e `--check` depois | "dist/ em dia" | "dist/ em dia" (exit 0); `dist/orthos.*` == `src/orthos.*` | Aprovado | `cmp` |
| `dist/` fora do repositório: HTML estático do README por http e por `file://` | abrir o diálogo, Esc, confirmar, aviso, foco volta | idêntico nos dois; nenhuma global além de `Orthos`, `Seleta`, `Acervo`; sem erro de console | Aprovado | `indep1.mjs` |
| Estilo computado de 45 elementos crus (h1, p, a, button, input, tabela, img, dialog…) com e sem `orthos.css`, e com `orthos.js` | sem mudança fora da biblioteca | só `color-scheme: light dark` (D04) e `text-size-adjust: 100%` na raiz; o JS só acrescenta 2 regiões `.ac-toaster` ao `<body>` | Aprovado com ressalva (F8-05) | `leak.mjs`, `res-leak.json` |
| Hospedeiro com fundo claro fixo e sem `color`, sistema em tema escuro | texto legível | texto branco sobre branco com `orthos.css`; resolvido com `color` próprio ou `data-theme="light"` | Reprovado, documentado (F8-05) | `dark.mjs`, `dark2.mjs` |
| 85 itens × Tailwind preflight, Bootstrap 5, reset hostil (antes e depois de `orthos.css`) | sem quebra, sem transbordo | 0 erro de console, 0 transbordo; mudam tipografia herdada, margem de `p.ac-hint` e `legend` (Bootstrap) | Aprovado | `conf.mjs`, `conf2.mjs` |
| Mesmos 85 itens × Pico 2 (estiliza `button`, `input`, `section` por elemento) | n/a | muda tamanhos e espaços em 50 a 55 itens; sem erro | Aceito (fora do uso previsto) | `res-conf2.json` |
| Script no `<head>` sem `defer` | carrega e ativa no DOMContentLoaded | ativa; `Orthos.toast()` antes do `<body>` lança TypeError | Aprovado com ressalva (F8-04, documentado) | `indep2.mjs` |
| Duas cargas de `orthos.js` | uma só instância | antes: 2 dicas ao mesmo tempo e ids repetidos; depois: 1 dica, ids únicos | Reprovado, corrigido (F8-01) | `indep2.mjs`, `indep3.mjs` |
| React 18.3.1 (StrictMode) e Vue 3.5.13: ativar depois da montagem, re-renderizar o pai, remover e recolocar o campo, `Orthos.confirm` no manipulador, diálogo declarativo | funcionam | 5 de 5 (React) e 4 de 4 (Vue), sem erro de console | Aprovado | `fw.mjs` |
| `Orthos.toast` (tipos, ação, `update`, `duration`, topo, cápsula, amostra, máximo de 5, HTML escapado, Alt+T, dentro de modal) e `toast.promise` | conforme a doc | 13 cenários conformes; `toast()` sem argumento lança TypeError | Aprovado | `api1.mjs` |
| `Orthos.confirm` e `alert` (papéis, foco em Cancelar, Esc, fundo, `onConfirm` com promessa, rejeição, exceção, dois ao mesmo tempo, HTML escapado) | conforme a doc | 10 cenários conformes | Aprovado | `api1.mjs` |
| `Orthos.command` (filtro sem acento, alias, palavra-chave, relevância, `limit`, teclado, foco volta, XSS) | conforme a doc | 8 cenários conformes; `command()` e `command({})` lançam TypeError; `run` que lança vira erro não tratado | Aprovado | `api2.mjs` |
| `Orthos.tour` (foco, setas, Esc, `once`, passos sem alvo, API programática, XSS, dois tours) | conforme a doc | 7 cenários; devolve `null` também sem alvo visível; `next()` no último passo não conclui; `close()` duas vezes chama `onClose` duas vezes | Aprovado com divergência de doc (corrigida) | `api2.mjs` |
| `Orthos.lightbox` (setas, Home/End, Esc, foco volta, um item, `start` fora da faixa, vazio, dois) | conforme a doc | `alt="undefined"` em item sem `alt` (F8-02); devolve `{ show, close, el }`, não "—" | Reprovado, corrigido | `api2.mjs` |
| `skeleton`, `loading`, `open`/`close`, `icon`, `reveal`, `transition`, `dirty`, `logo.*`, `init`, dados (`results`, `countries`, `components`) | conforme a doc | conformes; `place` com lado `left`/`right` quebrado (F8-03); `transition` engole erro da atualização com View Transition e o lança sem ela (P4) | Aprovado com achados | `api3.mjs` |
| Mesma bateria de API por `file://` | igual ao http | 23 + 19 + 19 testes ok | Aprovado | `api1-3.mjs` |
| Hook de pre-commit em clone temporário: `src/` alterado sem rebuild | bloqueia | "Commit bloqueado: rode python build.py…" | Aprovado | clone temporário |
| Hook: `dist/` regenerado mas fora do commit | bloqueia | "dist/ foi regenerado mas não está no commit" | Aprovado | clone temporário |
| Hook: `src/` e `dist/` juntos | aceita | commit criado | Aprovado | clone temporário |
| Workflow `checks.yml` com `--no-verify` e `dist/` velho; `dist/orthos.css` apagado | `python build.py --check` falha (é o passo do workflow) | exit 1 nos dois; "dist/ em dia" depois de gerar | Aprovado (só o passo; o GitHub Actions em si não rodou) | clone temporário |
| Clone com fins de linha LF (como no Linux do workflow) | "dist/ em dia" | "dist/ em dia" (exit 0) | Aprovado | clone temporário |
| Markdown e aba Código dos 85 itens: repo (src por http), `dist/` por http e `dist/` por `file://` | idênticos e completos | 0 diferença; todos trazem nome, linhas da API, HTML e recorte de JS de cada `data-ac` | Aprovado | `md.mjs` |
| `dist/orthos-ui.html` fora do repositório: pedidos com erro | nenhum | `manifest.webmanifest` 404 (F8-06); depois de corrigir, nenhum | Reprovado, corrigido | `fail404.mjs` |
| `docs/componentes.md` x código: grupos, ids, `data-ac`, eventos, atributos | sem divergência | contagens e ids iguais; 4 funções exportadas sem linha (`logo.*`); 11 divergências de texto (F8-07), corrigidas | Reprovado, corrigido | `doccheck.mjs` |
| Testes novos (11) contra o código antigo | falham onde há defeito | falham 6 (carga dupla, dica, place, lightbox, botão carregando, seletor de data); os outros 5 passam (cobrem comportamento já correto) | Aprovado | `mut/` |
| Suíte completa com os 11 testes novos | passar | 300 de 301 na 1ª rodada (dica com botão fora da tela: teste corrigido); depois 301/301 | Aprovado | `suite-novos.json`, `suite-final.json` |

## Achados

| Id | Projeto | Prioridade | Onde | Evidência | Situação |
|---|---|---|---|---|---|
| F8-01 | Orthos UI | P3 | `src/orthos.js`, início da IIFE | Segunda inclusão do script: ouvintes globais em dobro (2 dicas `.ac-tip` ao mesmo tempo, com o mesmo id) e contadores de id recomeçando em 1 (`tab-2`, `panel-1` repetidos ao iniciar conteúdo novo). Turbo, htmx e HMR reexecutam scripts | Corrigido (guarda: a 2ª cópia é ignorada) |
| F8-02 | Orthos UI | P3 | `lightbox`, `show()` (src/orthos.js, linha do `img.alt`) | Item sem `alt`: `img.alt = undefined` vira `alt="undefined"` (o leitor de tela lê "undefined") | Corrigido (`it.alt \|\| ''`) |
| F8-03 | Orthos UI | P2 | `Orthos.place`, lados `left` e `right`; `data-side="right"`/`"left"` do balão e `data-tip-side="right"`/`"left"` da dica | `left` ficava `NaN`: o balão aparecia em x=28 com o botão em x=400, a dica em x=0. Os atributos são documentados | Corrigido (posiciona ao lado da âncora, centrado na vertical, e inverte sem espaço) |
| F8-04 | Orthos UI | P4 | `toast`, `confirm`, `command`, `tour`, `lightbox`, `loading` | Sem `<body>` (script no `<head>`) ou sem argumento: `TypeError` (`toast()`, `command()`, `tour()`). Erro de uso | Aceito; documentado em `docs/componentes.md` e no README |
| F8-05 | Orthos UI | P3 | `orthos.css:72` (`:root { color-scheme: light dark }`, decisão D04) | Hospedeiro com fundo claro e sem `color`, sistema em tema escuro: texto branco sobre branco (medido: `rgb(255,255,255)` sobre `rgb(255,255,255)`) | Corrigido na documentação (README e Restrições): defina `color` ou `data-theme="light"` (ambos verificados) |
| F8-06 | Orthos UI | P3 | `build.py` / `dist/orthos-ui.html` | O arquivo único referencia `manifest.webmanifest` e ícones PNG que não existem em `dist/`: 404 e erro de CORS no console | Corrigido (`build.py` tira os três `<link>`; `dist/` regenerado) |
| F8-07 | Orthos UI | P3 | `docs/componentes.md` | Divergências doc x comportamento: esqueleto cita `.ac-skel--pulse/--static` (o JS usa `.ac-bones--*`) e não cita `data-skeleton-*`; `tour` também devolve `null` sem alvo visível e `close()` não grava `once`; `lightbox` devolve `{ show, close, el }` e só `src` é obrigatório; `logo.*` sem retorno nem `screen`; `init` não aceita seletor; `place` sem a lista de lados; `toast` (`loading` não fecha, máximo de 5, `TypeError`); `command` (`items` obrigatório, `run` 120 ms depois); `data-side` sem valores; Restrições dizia que a carga dupla duplica | Corrigido (11 trechos) |
| F8-08 | Orthos UI | P3 | `tests/componentes.html` | 15 itens sem nenhum teste de comportamento (a F4 não deixou regressões na suíte): botão carregando, seletor de data, dica, controle deslizante, acordeão, envio de arquivos e o contrato da API (`place`, `tour`, `lightbox`, carga dupla, registro dos `data-ac`) | Corrigido em parte (11 testes novos); lacunas em "O que ficou de fora" |
| F8-09 | Orthos UI | P4 | `transition()` | Com View Transition, erro lançado na atualização é engolido (`.catch`); sem suporte ou com movimento reduzido, é lançado. Inconsistente | Aberto (decisão de contrato; não alterado) |
| F8-10 | Orthos UI | P4 | `tour()` | `close()` duas vezes chama `onClose` duas vezes; `next()` no último passo não conclui | Aberto (documentado; não alterado) |
| F8-11 | Orthos UI | P4 | `orthos.css:1362-1363` | `::view-transition-*(root)` globais: `Orthos.transition` muda a duração do fade da raiz e, com movimento reduzido, desliga qualquer View Transition da página hospedeira | Aceito (é o comportamento de movimento reduzido) |
| F8-12 | Orthos UI | P4 | `.ac-hint` em `<p>` | Usa a margem padrão do `<p>` (14 px), ao contrário de `.ac-error` (`margin: 0`): o espaçamento muda com ou sem reset | Aberto (decisão de design; não alterado) |
| F8-13 | Orthos UI | P4 | Bootstrap 5 | `legend.ac-label` vira `float:left; width:100%` (reboot) e `choice-cards` cresce 28 px | Aceito (visual idêntico em uso; só medida) |

## Correções

Arquivos: `C:\Users\4Selet\www\orthos-ui\src\orthos.js`, `build.py`, `tests\componentes.html` (11 testes e o texto da contagem), `README.md`, `docs\componentes.md`, `docs\arquitetura.md`, `docs\pendencias.md` (saiu o item "sem proteção contra carga dupla"). `dist/` regenerado com `python build.py` e conferido com `--check` ("dist/ em dia"). Sem commit.

- F8-01: `if (global.Orthos && global.Orthos.components) return;` no começo da IIFE. Regressão: teste "carga dupla de orthos.js é ignorada", reproduzido falhando no código antigo e passando no novo; suíte completa.
- F8-02: `img.alt = it.alt || ''`. Regressão: teste do lightbox (falha no código antigo, com `alt="undefined"`).
- F8-03: ramo de `left`/`right` em `place` (posição ao lado da âncora, inversão sem espaço, `--origin` coerente). Regressão: teste `Orthos.place` e teste da dica com os quatro lados (falham no código antigo).
- F8-06: `build.py` remove `<link rel="manifest">`, `apple-touch-icon` e o ícone PNG do HTML único.
- F8-07 e F8-05: texto de `docs/componentes.md` e do README.

## O que ficou de fora

- Sem teste de comportamento próprio na suíte (só montagem e código copiado): avatar, selo, alerta, painel lateral, estado vazio, progresso, linha do tempo, marquee, retro-grid, aurora, texto animado e brilho de texto (são CSS puro ou animação sem estado); botão magnético. As correções da F4 de validação com blur, dinheiro (Ctrl+A), editor com IA (Esc) e alça do menu lateral dependem de ponteiro e seleção reais e foram verificadas pela F4 por CDP, mas não entraram na suíte.
- Leitores de tela reais, Firefox, Safari, toque real.
- GitHub Actions executando o workflow de verdade (só o passo `python build.py --check` e a sintaxe do arquivo; PyYAML ausente, o YAML foi lido).
- Revisão visual de capturas com folhas externas (a leitura de imagem foi bloqueada no ambiente): comparação numérica de geometria e estilo.
- Tailwind v4 e Bootstrap 4; Pico não é um caso de uso previsto.

## THOTH: o que depende do Orthos novo

O THOTH **não usa `dist/`**: `scripts/import-orthos.mjs` (`npm run kit:import <pasta do orthos-ui>`) lê `src/orthos.css`, `src/orthos.js`, `site/` e `index.html` do Orthos (o `dist/` é idêntico a `src/orthos.*`). Arquivos que mudam no `kit:import`: `public/kit/orthos.css` e `public/kit/orthos.js` (hoje diferentes da fonte), os 85 `src/catalog/kit/data/*.json` (Markdown e código recortado de cada item, que incluem trechos de `orthos.js` como `place`), `src/catalog/kit/items.json`; depois `kit:thumbs` (`scripts/kit-thumbs.mjs`, que carrega `public/kit/orthos.*`) para `thumb-frames.json` e as miniaturas. Quem consome em tempo de execução: `src/features/kit/KitFrame.tsx` (`/kit/orthos.css` e `/kit/orthos.js` em iframes: a guarda de carga dupla não interfere) e `src/features/kit/KitParts.tsx` (links de download). A guarda `quietFocus` do importador segue satisfeita. Tudo isso é do orquestrador.

## Medições

- Suíte: 290 testes em 48 s antes; 301 testes depois (ver Testes para o tempo).
- Independência: 85 itens × 9 variantes (sem folha, 4 folhas × antes e depois) em cerca de 3 min.
- API: 61 cenários (23 + 19 + 19) por http e por `file://`; 9 de integração React e Vue; 85 Markdown × 3 contextos.
- Contraste do hospedeiro sem `color` em tema escuro: 1:1 (branco sobre branco).
