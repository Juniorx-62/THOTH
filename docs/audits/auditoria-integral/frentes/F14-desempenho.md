# F14: desempenho (lote L4.2)

## Diário

- FEITO: `src/routes/layouts/index.tsx` (+ teste novo `src/routes/layouts/lazy-gallery.test.ts`) | F14-03: galeria de Modelos de tela monta só as telas perto da viewport (`LazyMount`) | teste 2/2, `npm run typecheck` limpo, `npm test` 59/59, Lighthouse e Playwright antes e depois

## Escopo e método

- Máquina com 7,7 GB e 450 a 700 MB livres: uma medição por vez, um Chrome por vez (Chrome do sistema, headless, perfil temporário), nada em paralelo. Portas 3100 e 3200 e `.claude\worktrees` intocados; nenhum commit, push, stash, reset ou checkout.
- Lighthouse 13.6.0 (instalado só em `Temp\auditoria-integral\pw`, fora dos projetos), categorias `performance`, `accessibility`, `best-practices` e `seo`, mobile (simulação padrão) e desktop, uma rodada por URL. Dev: portas 3000, 3110 e 8124. Produção: `npx vite build` e `npx vite preview` em 4173 (THOTH) e 4174 (GLYPHOS), encerrados ao fim. O build do THOTH sai em `.output/` (o `dist/` do repositório é antigo, de 14/11). O `vite preview` não comprime: os números de peso e de FCP são piores que numa hospedagem com gzip.
- Memória e rolagem: Playwright (`channel: 'chrome'`, `--expose-gc`, `performance.memory`, GC forçado antes de cada leitura). Resultados brutos em `frentes/F14/` (`prod-summary.json`, `dev-summary.json`, `after-summary.json`, `bench-search.ts`).

## Lighthouse (produção; mobile/desktop; dev para comparação)

| Rota | Desempenho prod m/d | A11y / BP / SEO (m) | LCP ms / TBT ms (m) | Desempenho dev m/d |
| --- | --- | --- | --- | --- |
| THOTH `/` | 75/94 | 100/100/100 | 1922 / 1105 | 46/59 |
| THOTH `/components` | 63/99 | 96/100/100 | 3172 / 1184 | 34/58 |
| THOTH `/components/button` | 80/99 | 100/100/100 | 1479 / 838 | 58/51 |
| THOTH `/kit` | 73/99 | 96/100/100 | 5356 / 160 | 29/59 |
| THOTH `/animations` | 43/94 | 96/100/100 | 6439 / 737 | 26/51 |
| THOTH `/layouts` (antes) | 63/78 | 100/100/100 | 2420 / 4024 | 40/59 |
| THOTH `/layouts` (depois) | **74/100** | 100/100/100 | 2314 / 975 | não medido |
| THOTH `/playground/button` | 77/97 | 100/100/63 | 1375 / 1079 | 58/70 |
| THOTH `/code` | 50/90 | 97/100/100 | 8886 / 1284 | 43/59 |
| GLYPHOS `/` | 57/98 | 95/100/100 | 4232 / 744 | 35/60 |
| GLYPHOS `/library` | 85/100 | 100/100/63 | 922 / 316 | 52/65 |
| GLYPHOS `/playground` | 91/100 | 100/100/100 | 1123 / 389 | 69/85 |
| Orthos UI `/` (só dev, estático) | não medido | 100/88/100 | 6412 (LCP) / 559 | 52/93 |

Dev é pessimista como esperado (30 a 48 MB transferidos, módulos sem empacotar). SEO 63 em `/playground/button` e `/library` é `noindex` de propósito (ferramenta, não página indexável).

## Pacotes de produção

| Projeto | Total JS+CSS | Maiores | Primeira rota |
| --- | --- | --- | --- |
| THOTH (`.output/public/assets`, 446 arquivos) | 11,2 MB bruto, 3,4 MB gzip | `catalog` 2.429 KB (661 KB gz), `highlighter` 484 KB, `index` 376 KB, `app.css` 264 KB, `report` 259 KB, `utils` 244 KB, `esm` 195 KB | `/`: 3,9 MB de JS bruto; `/components`, `/layouts`, `/animations`: 3,3 a 3,4 MB; `/code`: 4,6 MB (traz o CodeMirror) |
| GLYPHOS (`.output/public/assets`, 92 arquivos) | 12,2 MB bruto, 3,2 MB gzip | `manifest` 1.337 KB, `search-index` 1.230 KB, 6 fatias `brands-*` de 330 a 590 KB (sob demanda) | `/`: 0,5 MB de JS (HTML de 707 KB com 600 SVGs e o estado do roteador, de propósito); `/icons`: 3,3 MB (manifest) |

## Memória e vazamento (THOTH, produção, Chrome headless, GC forçado)

| Cenário | Heap inicial | Heap final | Veredito |
| --- | --- | --- | --- |
| Abrir e fechar a paleta (Ctrl+K, digitar, Esc) 30 vezes | 12,7 MB | 15,3 MB (10x: 15,0; 20x: 15,2; 30x: 15,3) | Sem vazamento: aquece nas 10 primeiras e estabiliza (+0,3 MB em 20 ciclos); DOM constante (1.093 nós) |
| 40 rotas diferentes do sitemap (388 rotas) | 15,3 MB | 22,6 MB | Crescimento é código de rotas carregado sob demanda, não retenção |
| 80 navegações entre 4 rotas fixas | 15,3 MB | 24,0 MB (20x: 24,0; 40x: 23,7; 80x: 24,0) | Platô: sem vazamento. 0 erros de página |

## GLYPHOS com 6.394 ícones (o catálogo hoje; não chega a 10 mil)

| Cenário | Resultado |
| --- | --- |
| Motor de busca (Node, 20 repetições, índice de 6.394 ícones) | 0,01 a 2,7 ms por consulta ("c": 2,7 ms; "carrinho": 0,12 ms; "calendar": 0,30 ms) |
| `/icons` rolando 40 vezes (desktop 1280 e celular 390) | 102 e 122 fps; p95 do quadro 14 e 19 ms; pior quadro 181 ms (hidratação inicial) |
| Digitando "carrinho" e "calendar" na `/icons` | 0 tarefas longas durante a digitação; resultado "24 ícones para carrinho" |
| `/library` rolando (11 SVGs) | 136 e 142 fps, pior quadro 42 ms |
| Estrutura | A `/icons` pagina de 120 em 120 e a grade usa `useWindowVirtualizer`; busca em `useDeferredValue` (não trava a digitação) |

## Achados

| Id | Projeto | Prio. | Onde | Evidência | Situação |
| --- | --- | --- | --- | --- | --- |
| F14-01 | THOTH | P2 | `src/catalog/index.ts` (registries) | Um único chunk `catalog` de 2,4 MB (661 KB gz, o dobro dos 327 KB gz registrados em `SEO.md`) carrega em `/`, `/components`, `/layouts`, `/animations` e `/code`. TBT de 0,8 a 1,2 s no celular. Pendência já listada em ARCHITECTURE seção 9 | Aberto: separar por seção exige ciclo próprio de testes e mexe em todas as prévias |
| F14-02 | THOTH | P3 | `features/code-playground/CodePlayground.tsx` linha 22 | `/code` importa `~/catalog` inteiro (sem prévias), contrariando "páginas sem prévias não baixam o catálogo". Arquivo com edição pendente de outra sessão: não toquei | Aberto |
| F14-03 | THOTH | P2 | `routes/layouts/index.tsx` | Os 56 modelos eram montados ao vivo na hidratação: TBT 4.024 ms (celular) e 503 ms (desktop), 10.730 nós, tarefa única de 9 s com CPU 4x | **Corrigido** (abaixo) |
| F14-04 | THOTH | P3 | `/animations` | 9 fotos reais de 1600 px (176 a 438 KB) nas primeiras demos: 2,1 MB de imagens, LCP 6,4 s no celular. Reduzir exige variantes de foto e mexe nas demos de tela cheia | Aberto |
| F14-05 | THOTH | P3 | `/code` (ambiente dev) | No dev em 3000, 5 módulos `@codemirror_*` respondem 504 "Outdated Optimize Dep" (otimizador do Vite desatualizado) e o Lighthouse registrou erro de hidratação. Na produção, 0 erros | Aberto, só ambiente; reiniciar o dev resolve (não reiniciei, por regra) |
| F14-06 | THOTH | P3 | `/components`, `/kit`, `/animations` | A11y 96: contraste de `font-mono text-2xs text-fg-subtle` (Lighthouse `color-contrast`). Também `valid-source-maps` | Aberto (domínio da F10) |
| F14-07 | GLYPHOS | P2 | `features/showcase/Showcase.tsx:256` | No celular (< 640 px) os botões da navegação do exemplo da home ficam sem nome acessível (o rótulo é `hidden sm:inline`). A11y 95 no mobile. Correção de uma linha: `aria-label={n.label}` | Aberto (domínio da F10; fora do escopo de desempenho) |
| F14-08 | Orthos | P3 | `/` | Melhores práticas 88: campo OTP bloqueia colar (`paste-preventing-inputs`) e `label-content-name-mismatch` no botão de tema e na marca (aria-label difere do texto visível) | Aberto |
| F14-09 | THOTH | P3 | `/code` | LCP 8,9 s no celular (simulado): cadeia HTML, entrada, `code.lazy`, CodeMirror (1,3 MB). Sem correção simples | Aberto |

## Correções

**F14-03.** `src/routes/layouts/index.tsx`: cada tela da galeria passa a ficar dentro de `LazyMount` (o mesmo componente da lista de Componentes), com `eager` nas 4 primeiras e a caixa com o mesmo `aspect-ratio` e `max-height` da moldura, então a altura é reservada. Causa: `LayoutFrame` rendia as 56 telas de uma vez. `git log -1` do arquivo: `c38f4a8`, sem edição pendente. Padrão de qualidade preservado (nenhuma animação nova, logo e fotos intactos, telas continuam ao vivo ao chegar perto).
Teste: `src/routes/layouts/lazy-gallery.test.ts` (2/2). Regressões: `npm run typecheck` limpo, `npm test` 59/59.

| Métrica | Antes | Depois |
| --- | --- | --- |
| Lighthouse `/layouts` mobile (desempenho / TBT / FCP) | 63 / 4.024 ms / 2.420 ms | 74 / 975 ms / 2.314 ms |
| Lighthouse `/layouts` desktop (desempenho / TBT) | 78 / 503 ms | 100 / 24 ms |
| Playwright, CPU 4x, mobile: TBT, maior tarefa, nós do DOM, telas montadas | 9.570 a 9.995 ms, 8,9 a 9,3 s, 10.730, 56 | 1.218 a 1.363 ms, 0,65 a 0,84 s, 1.620, 4 |
| Playwright, CPU 4x, desktop: TBT, DOM, telas montadas | 9.624 a 10.176 ms, 10.734, 56 | 1.437 a 2.064 ms, 1.624 a 1.945, 4 a 8 |
| Rolando a página inteira: CLS | não medido | 0,0000; as telas montam ao chegar (56 no desktop) |

Observação: o arquivo estava em CRLF no disco e foi regravado com LF (o Git normaliza).

## Não validado

- Lighthouse é uma rodada por URL (variação de alguns pontos); mobile é simulado.
- GLYPHOS com 10 mil ícones: o catálogo tem 6.394; não gerei um catálogo sintético.
- Orthos UI só em dev (servidor estático, sem build de produção separado).
- Rolagem em quadros por segundo de `/kit`, `/animations` e `/components`; só o GLYPHOS foi medido.
- Memória do GLYPHOS e do Orthos UI.
