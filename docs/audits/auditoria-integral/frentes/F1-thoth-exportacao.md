# F1 · THOTH · exportações

Situação: **concluída** (23/11/2026). Sem commit. Evidências em [F1/](F1/).

## 1. Escopo e método

- Projeto: THOTH (`C:\Users\4Selet\www\THOTH`), app em http://localhost:3000 (vite dev). Node 24.16, npm 11.13, Chrome 157 headless (CDP 9301, perfil na pasta temporária da frente), servidor auxiliar na 9401. Temporários em `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F1\` (apagados no fim, sobraram só os scripts e logs, 0,8 MB).
- A máquina esteve sob pressão de memória (400 a 700 MB livres) e houve um reinício do Windows às 08:34. Builds e instalações rodaram um por vez, com checagem de memória antes de cada um (`retry.sh`). Os tempos medidos sofrem esse efeito.
- Ferramentas da frente (copiadas em [F1/](F1/)):
  - `dump.mjs`: carrega o catálogo pelo `vite.ssrLoadModule`, como o `check-exports`, e para todas as peças: (a) procura em todos os arquivos exibidos ou copiados (inclusive os `zip:false`, como “Como usar”) fotos que não existem em `public/`; (b) no HTML, procura caminhos absolutos, `fetch`/módulos (que quebram em file://) e URLs externas; (c) gera o Markdown para IA nos dois destinos e confere as 11 seções, o código de referência idêntico ao exportado, cercas ``` e textos `undefined`/`NaN`; (d) gera o .zip de uma amostra **como a interface gera** (`createZip` + fotos baixadas de `localhost:3000`).
  - `run-chrome.mjs`: abre cada projeto extraído (React a partir do `dist/`, HTML como está, **por http e por file://**). Antes de medir, rola a página e as áreas com rolagem interna para carregar as fotos com `loading="lazy"`. Registra console, requisições falhas, imagens quebradas, `Orthos.init` (marca `data-ac-init-*` em todo `[data-ac]`), mudança real de estado depois de clicar nos controles e rolagem lateral em 375 px.
  - `ui-check.mjs`: usa a interface real do THOTH com permissão de área de transferência: “Copiar para IA”, aba “Markdown para IA” → “Copiar Markdown” e “Baixar .md”, e depois “Baixar .zip”.
- Amostra extraída, instalada e executada: componentes `button`, `compare-slider`, `notification-center` (8 arquivos), `data-table` (6 arquivos) e `carousel` (fotos); Kit HTML `accordion`, `dialog`, `tabs`, `carousel`, `gallery` (31 fotos), `table`, `button`, `copyfield`, `form`, `logo-loader` e `tpl-dashboard`; Kit em React `accordion`, `dialog`, `tabs`, `carousel` e `gallery`; animações `fade-up` (Motion), `marquee` e `aurora` (React e HTML), `image-trail` (7 fotos) e `glare-hover`; modelos `auth-screens`, `profile-cards` (A-01), `dashboard-overview` e `photo-gallery`.

## 2. Avaliação do `check:exports`

O check é sólido. Para cada peça, monta um projeto Vite + React + TS (+ Tailwind 4) só com as dependências declaradas e confere arquivos, imports, dependências, classes geradas, `tsc` strict e `vite build`. Depois abre no Chrome: renderização, console, cliques, a11y e 375 px. O HTML é servido sem React e sem nada do THOTH, cada projeto na raiz de um domínio próprio (`<slug>.localhost`). Lacunas encontradas:

| Lacuna | Risco | O que a F1 fez |
|---|---|---|
| Um único `node_modules` compartilhado entre todos os projetos React | um pacote ausente do `package.json` de um projeto passa porque outro o instalou (a checagem estática só cobre imports em TS/JS; `@import` de CSS fica de fora) | Instalação **isolada** de 15 ZIPs extraídos: todos instalam e compilam sozinhos. Nenhum CSS exportado importa pacote (só `tailwindcss` e o tema local). |
| `createZip` (zip.ts) não era testado; o check grava os arquivos direto, sem passar pelo .zip | um .zip corrompido passaria | Teste novo `zip.test.ts`. 28 ZIPs extraídos com bsdtar e com Expand-Archive (.NET): contagens corretas. ZIP baixado pela UI idêntico, entrada por entrada, ao do harness. |
| HTML testado só por http, na raiz do domínio | caminho absoluto (`/fotos/…`) passa no check e quebra ao abrir o arquivo direto ou numa subpasta | Varredura estática de todas as implementações HTML + teste por file://. Achado F1-02. |
| Markdown para IA não era verificado | seção ou código faltando | 754 Markdowns conferidos (F1-03). |
| “Como usar” (`zip:false`) fica fora do check | trecho copiado com foto inexistente | Varredura de todas as peças (F1-01) + teste em `assets.test.ts`. |
| Cliques só conferem que não há erro, não que algo mudou | componente morto passaria | `run-chrome` mede a mudança de estado: o acordeão, as abas, o diálogo, o copyfield, a tabela e o carrossel respondem. Fica como sugestão (P4) levar isso ao check. |
| Fotos com `loading="lazy"` abaixo da dobra não são pedidas numa janela de 1280 × 800 | foto ausente fora da tela passa | `run-chrome` rola antes de medir: nenhuma foto quebrada na amostra. Sugestão P4 para o check. |

Não alterei o `scripts/check-exports.mjs`: as lacunas passaram a ser cobertas por testes unitários baratos (`npm test`) e pela varredura feita aqui. A rolagem e a medição de mudança de estado no check são melhorias P4. Ficam registradas, sem aplicar, porque aumentam o tempo de uma execução de 11 minutos que roda no CI.

## 3. Testes

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Arquivos de mídia citados em todas as implementações (533) e trechos “Como usar” | todos existem | só o compare-slider citava 2 fotos inexistentes (A-04); 0 depois da correção | Aprovado após correção | `dump.mjs` |
| HTML de todas as implementações: caminho absoluto, `fetch`, URL externa | relativo e isolado | 1 caminho absoluto (glare-hover, F1-02, corrigido); `fetch` só no logo-loader com `data-src=.svg` (a demo não usa); a “URL” do copyfield é texto de exemplo | Aprovado após correção | `dump.mjs` |
| 28 ZIPs extraídos com bsdtar e com Expand-Archive | arquivos + fotos esperados | iguais nos 28, nos dois extratores | Aprovado | — |
| `npm install` isolado + `npm run build` (tsc + vite) em 15 projetos React | sem erro | 15/15 (as falhas intermediárias foram falta de memória da máquina e um install abortado; refeitos do zero) | Aprovado | `install-build.log`, `retry.log` |
| React no Chrome (15 projetos, a partir do dist/) | renderiza, sem erro de console, sem foto quebrada, sem rolagem lateral em 375 px | 15/15 sem erro; profile-cards com 2 fotos e auth-screens sem 404 (A-01 confirmada); kit-react-* com `Orthos.init` em todos os `[data-ac]` | Aprovado | [chrome-resultados.json](F1/chrome-resultados.json), [layout-profile-cards.png](F1/layout-profile-cards.png) |
| HTML no Chrome por http e por file:// (16 projetos) | igual nos dois modos | 16/16 iguais e sem erro; gallery com 19 fotos carregadas pelos dois modos | Aprovado | [chrome-resultados.json](F1/chrome-resultados.json), [kit-accordion.png](F1/kit-accordion.png) |
| Comportamento real (`data-ac`) | clicar muda o estado | acordeão 3/3, abas 3/6, diálogo 2/2 (abre o `<dialog>`), copyfield 3/3, tabela 2/6, carrossel 1/6 (os demais são do próprio slide), logo-loader 4/6; o kit-button não muda, como esperado | Aprovado | idem |
| glare-hover HTML por file:// | foto de fundo carrega | antes: `net::ERR_FILE_NOT_FOUND file:///C:/fotos/premium/fone-escuro.webp`; depois: sem erro | Aprovado após correção | [antes](F1/glare-hover-file-antes.json), [depois](F1/glare-hover-file-depois.json) |
| `check-exports --only=animation:glass-icons,animation:glare-hover --no-write` | passa | glass-icons react `pass-deps`, glare-hover react e html `pass` | Aprovado | — |
| Markdown para IA (754: todas as peças × React e HTML) | 11 seções, código de referência idêntico ao exportado, sem `undefined` | 752 ok; o glass-icons saía sem código de referência (F1-03); 754/754 depois | Aprovado após correção | `dump.mjs` |
| Conteúdo do Markdown (amostra lida) | propriedades, estados, variantes, comportamento, a11y, dependências, instruções | presentes: tabela de propriedades com tipo e padrão, variações e estados com as props, requisitos por perfil, dependências com versão e comando de instalação, critérios de aceite | Aprovado | — |
| UI: “Copiar para IA” × “Copiar Markdown” × “Baixar .md” × `exportMarkdown` (button e profile-cards) | idênticos | os dois botões de cópia dão o mesmo texto; área de transferência = .md baixado (só o Windows troca LF por CRLF); .md = harness, exceto a linha “Configuração escolhida na página”, que vem das propriedades da página, como previsto | Aprovado | `ui-check.mjs` |
| UI: “Baixar .zip” × harness (button 9 entradas, profile-cards 38) | idênticos | 0 entradas diferentes | Aprovado | `ui-check.mjs` |
| Regressão: `npm run typecheck`, `npm test` (24), `check:snippets` (327 trechos + 82 App.tsx) | sem erro | tudo passou | Aprovado | — |

## 4. Achados

| Id | Projeto | Prioridade | Onde | Evidência | Situação |
|---|---|---|---|---|---|
| F1-01 (= A-04) | THOTH | P3 | `src/catalog/components/compare-slider/definition.tsx`, `usage` | “Como usar” e o Markdown citavam `/fotos/sem-tratamento.webp` e `/fotos/tratada.webp`, que não existem. A prévia e o .zip **não** quebravam: o App.tsx usa o sandbox com a foto real. | Corrigido (já incorporado ao commit 9aaa670) |
| F1-02 | THOTH | P2 | `src/features/export/build.ts`, `animationHtml` | HTML do `glare-hover`: o CSS apontava `url("/fotos/premium/fone-escuro.webp")`. Funcionava por http na raiz, mas dava 404 por file:// e numa subpasta. Além disso, o passo dizia “pasta public/”, e no .zip HTML as fotos ficam em `fotos/`. Única ocorrência entre as 533 implementações. | Corrigido |
| F1-03 | THOTH | P2 | `src/features/export/build.ts`, `animationCodeKind` | `glass-icons` é um arquivo de componente completo, mas não importa `react` nem `motion/react` (o efeito é só CSS). Caía em “trecho”: sem exportação React e Markdown sem nenhum código de referência. | Corrigido |
| F1-04 | THOTH | P4 | check-exports | Sem rolagem antes de medir (fotos lazy fora da tela) e cliques sem conferir a mudança de estado. Instalação compartilhada (validada aqui por instalação isolada da amostra). | Aberto (evolução) |
| F1-05 | THOTH | P4 | Markdown e .zip | Com `core.autocrlf=true`, os fontes saem com CRLF e o texto gerado com LF: o Markdown fica com finais de linha mistos. Inofensivo. | Aceito (depende do checkout, não do produto) |

## 5. Correções

1. **F1-01**: o `usage` do compare-slider usa a foto da própria demo (`photo.src`, em `public/fotos/viagens`, creditada em `CREDITOS.md`). O lado “sem tratamento” virou `<img>` com o mesmo filtro do sandbox. Teste novo em `assets.test.ts` (fotos citadas em `components/` e `animations/`): falha com a versão antiga e passa com a nova.
2. **F1-02**: em `animationHtml`, o CSS e a marcação exportados apontam as fotos com caminho relativo (`fotos/…`, ao lado da página). As fotos já iam nessa pasta. O texto do passo foi corrigido. Regressão: file:// sem erro, `check-exports` (html) `pass`, varredura com 0 caminhos absolutos.
3. **F1-03**: `animationCodeKind` aceita como módulo um componente exportado com import de qualquer pacote (não relativo). Só o glass-icons muda de classe: comparei as 154 animações antes e depois, e as outras 153 não mudam. Regressão: `check-exports` react `pass-deps` (instala, tsc, build e Chrome) e 754/754 Markdowns completos.
4. Testes novos: `src/features/export/zip.test.ts` e o teste a mais em `assets.test.ts` (já incorporados ao commit 9aaa670).
5. Regressão geral: `npm run typecheck`, `npm test` (24/24) e `check:snippets` passaram.

**Regeneração:** as correções F1-02 e F1-03 mudam a impressão digital de `animation:glare-hover` (html) e criam a exportação React de `animation:glass-icons`. Não gravei o `report.json`: segundo o commit 9aaa670, ele agora é gerado pelo GitHub Actions. Rodei o check dessas peças com `--no-write`, e o `--stale` do CI as revalida depois do push. Não rodei o `check:exports` completo porque o pipeline (o script) não mudou.

## 6. Não validado

- `npm run dev` dos projetos exportados: validei o build de produção servido estaticamente, que é o mesmo código.
- O `check:exports` completo (11 min) não foi rodado de novo. Motivos: a memória da máquina, o fato de o `report.json` agora ser do CI e o script não ter mudado. As peças afetadas foram validadas individualmente.
- Aparência comparada pixel a pixel com a prévia do THOTH: conferi só as capturas da amostra.
- Ao abrir a porta CDP, o `check-exports` escolhe uma porta aleatória entre 9300 e 9800, fora da 9301 da frente. Não houve conflito.

## 7. Medições

- Harness completo (377 peças, 533 implementações, 754 Markdowns): cerca de 15 s.
- `npm install` isolado: de 9 a 112 s por projeto (rede e memória); `vite build` de 0,2 a 2,6 s.
- Tamanho dos ZIPs: de 2 arquivos (animação HTML) a 38 entradas (profile-cards, com 15 fotos).
- Markdown: de 4,5 mil caracteres (fade-up) a 128 mil (profile-cards).
