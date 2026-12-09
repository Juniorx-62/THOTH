# SEO do THOTH

Auditoria e otimização de SEO técnico, on-page, conteúdo, dados estruturados, performance (Core Web Vitals), GEO (mecanismos de resposta com IA) e concorrência do site público [thoth-lab.vercel.app](https://thoth-lab.vercel.app), feita em 16/11/2026, com as correções implementadas no próprio código.

Convenções deste documento: **medido** é o que foi observado com ferramenta (Lighthouse, verificador do projeto, medições no navegador); **hipótese** é o que depende de dados que não temos acesso (volume de busca, posição atual no Google) e precisa ser validado no Google Search Console e no Planejador de palavras-chave.

---

## 1. Diagnóstico inicial

### O produto

O THOTH é um laboratório de design de interfaces com a interface toda em português do Brasil: componentes React (Tailwind CSS), componentes em HTML, CSS e JavaScript puro (Orthos UI), animações, modelos de tela, guias de padrões, um editor de código no navegador e um editor de tokens de design. Cada peça tem prévia ao vivo, código pronto para copiar e explicações de uso e acessibilidade. Não há cadastro: favoritos, histórico e projetos ficam no navegador de quem usa.

**Público:** pessoas que desenvolvem e desenham interfaces e leem em português, de iniciantes (a interface explica os termos) a profissionais que querem copiar uma peça pronta e acessível.

**Proposta de valor para busca:** quase todas as bibliotecas de componentes copiáveis estão em inglês e quase todo o conteúdo em português sobre o tema são artigos (listas de bibliotecas, tutoriais). O THOTH junta as duas coisas: a peça pronta e a explicação em português.

### Arquitetura e renderização

| Item | Situação |
| --- | --- |
| Stack | TanStack Start 1.169 (React 19, SSR com streaming), TanStack Router com rotas por arquivo, Vite 8, Tailwind CSS 4, Nitro |
| Hospedagem | Vercel (função serverless para o HTML, CDN para arquivos estáticos), domínio `thoth-lab.vercel.app` |
| Renderização | SSR em todas as rotas: título, H1, descrições e listas chegam no HTML do servidor. Exceções: o Editor de código (`/code`) só desenha no navegador; a documentação das 85 páginas do Orthos UI só carregava no navegador (corrigido, ver P1-7) |
| Links internos | `<a href>` reais (barra lateral, cartões, trilha, Anterior/Próximo, itens relacionados): rastreáveis sem JavaScript |
| Erros | Rotas inexistentes respondem **404 de verdade** (não há "soft 404") |
| Hidratação | Sem erros de hidratação no console nas páginas testadas |

### Páginas

| Tipo | Rotas | Quantidade | Indexar? |
| --- | --- | --- | --- |
| Início | `/` | 1 | Sim |
| Seções | `/components`, `/kit`, `/animations`, `/layouts`, `/guides` | 5 | Sim |
| Ferramentas | `/code`, `/design-system` | 2 | Sim |
| Itens do catálogo | `/components/:id`, `/kit/:id`, `/animations/:id`, `/layouts/:id`, `/guides/:id` | 249 | Sim |
| Dados do navegador | `/favorites`, `/settings`, `/inspiration` | 3 | Não: vazias para robôs, úteis só para quem usa |
| Área de testes | `/playground/:id` (e `/playground`, que redireciona) | 73 | Não: é uma visão de ferramenta de páginas já indexadas em `/components/:id` |

Total: **257 páginas indexáveis**, todas conferidas (ver seção 8).

---

## 2. Situação encontrada

Medido no site publicado antes das mudanças (HTML servido, cabeçalhos HTTP e Lighthouse no celular).

| # | Problema | Impacto | Prioridade | Status |
| --- | --- | --- | --- | --- |
| 1 | `/sitemap.xml` não existia (404) | 257 páginas dependiam só dos links internos para serem descobertas | P0 | Corrigido |
| 2 | `/robots.txt` não existia (404) | Sem indicação do sitemap; registros de erro a cada visita de robô | P0 | Corrigido |
| 3 | A **mesma meta description** nas 257 páginas | O Google ignora ou reescreve descrições duplicadas; nenhum resultado explicava o que a página tem | P0 | Corrigido |
| 4 | Nenhuma tag canonical; `/Components` (maiúsculas) responde 200, `?category=…` e `?group=…` geram variações, `/components/` redireciona com 307 | Conteúdo duplicado e sinais divididos entre URLs | P1 | Corrigido |
| 5 | Títulos genéricos ("Botão · Componentes · THOTH") sem a tecnologia que as pessoas digitam (React, HTML, CSS, JS) | Pouca relevância para "botão react", "modal html css" etc. | P1 | Corrigido |
| 6 | Sem Open Graph nem cartão do Twitter | Links colados no WhatsApp, LinkedIn e Slack sem imagem nem descrição | P1 | Corrigido |
| 7 | Documentação das páginas do Orthos UI (quando usar, API, acessibilidade) só no navegador | Robôs que não executam JavaScript (a maioria dos de IA) não liam o conteúdo principal de 85 páginas | P1 | Corrigido |
| 8 | Nenhum dado estruturado (JSON-LD) | Mecanismos de busca e de IA sem a identidade do site, a hierarquia e as listas | P1 | Corrigido |
| 9 | Favoritos, Configurações, Inspirações e Área de testes indexáveis | Páginas vazias para robôs e 73 quase duplicatas dos componentes | P1 | Corrigido |
| 10 | **CLS 0,747** em `/kit/video` e **0,579** em `/layouts` (bom: até 0,1) | Core Web Vitals reprovado; a página "pula" ao carregar | P1 | Corrigido |
| 11 | HTML sem cache na CDN (`max-age=0`, `X-Vercel-Cache: MISS`): cada visita renderiza no servidor; partida a frio de ~1,5 s no primeiro byte da home | TTFB e LCP piores, rastreamento mais lento | P1 | Corrigido |
| 12 | `/layouts` com 951 KB de HTML e 25 H1 vindos das telas de exemplo | HTML pesado e títulos de exemplo ("Faturas", "Entrar") lidos como títulos da página | P2 | Corrigido |
| 13 | `/favicon.ico` 404 e nenhum favicon em múltiplo de 48 px (exigência do Google para aparecer nos resultados) | Ícone pode não aparecer na busca | P2 | Corrigido |
| 14 | Manifest do app em inglês | Identidade inconsistente | P2 | Corrigido |
| 15 | Fontes só descobertas depois do CSS; a troca tardia da Geist Mono deslocava `/kit` (CLS 0,144 no desktop) | Texto que muda de linha depois de aparecer | P2 | Corrigido |
| 16 | JavaScript pesado nas páginas (catálogo 327 KB, realce de código 175 KB comprimidos, 770 KB de JS na home); TBT de 1,2 s em `/components` | Performance simulada no celular (Lighthouse 31 a 85); é o que segura o LCP simulado | P2 | Pendente (ver seção 9) |
| 17 | `/code` sem H1 no HTML do servidor (o editor só desenha no navegador) | Página de ferramenta com pouco conteúdo para robôs | P2 | Pendente |
| 18 | Sem mapa do site para IA (`llms.txt`) | Menos clareza para assistentes que leem texto puro | P3 | Corrigido |
| 19 | Sem página "Sobre" com autoria e propósito | E-E-A-T: quem faz e por quê não está dito no site | P3 | Pendente (depende de informação do dono) |
| 20 | Domínio compartilhado `*.vercel.app` | Marca e confiança; impossível de configurar e-mail ou outros serviços no domínio | P3 | Recomendação |

**Problemas encontrados: 20. Corrigidos: 16. Pendentes: 4** (16, 17, 19 e 20).

---

## 3. Principais problemas

1. **Descoberta e duplicação.** Sem sitemap, sem robots.txt e sem canonical, o Google precisava descobrir 257 páginas sozinho, e várias URLs diferentes levavam ao mesmo conteúdo.
2. **Todas as páginas diziam a mesma coisa.** A descrição era uma só para o site inteiro, e os títulos não tinham as palavras que as pessoas usam ("react", "html css js", "animação", "modelo de tela").
3. **Conteúdo importante fora do HTML.** A parte mais rica das páginas do Orthos UI (quando usar, quando evitar, boas práticas, API e acessibilidade) só existia depois do JavaScript.
4. **Core Web Vitals.** Duas páginas com CLS muito acima do limite e LCP acima de 2,5 s no celular em todas as páginas medidas.

---

## 4. Estratégia adotada

- **O catálogo é a fonte da verdade.** Título, descrição, canonical, dados estruturados, sitemap e `llms.txt` são gerados dos próprios registros do catálogo (`src/features/seo`). Uma peça nova já entra no sitemap com título e descrição próprios; nada fica desatualizado e as contagens ("N componentes") são calculadas.
- **Uma intenção por página, sem canibalização.** As seções miram termos amplos ("componentes react", "componentes html css js", "animações", "modelos de tela"); cada item mira "nome da peça + tecnologia". React (`/components`) e HTML puro (`/kit`) se separam pelo modificador de tecnologia, e a Área de testes sai do índice para não competir com a página do componente.
- **Técnico primeiro.** Descoberta e canonicalização (P0/P1), depois Core Web Vitals, depois conteúdo e GEO.
- **Nada inventado.** Os dados estruturados só descrevem o que está visível na página. Sem avaliações, preços, autoria ou volumes de busca inventados.
- **Sem mexer na identidade.** Nenhuma mudança visual além de evitar que a página "pule" ao carregar.

---

## 5. Palavras-chave mapeadas

Hipóteses construídas a partir do conteúdo real de cada página e da observação dos resultados de busca (seção 10). **Não há volumes nem dificuldades aqui**: valide no Search Console (consultas que já trazem impressões), no Planejador de palavras-chave do Google Ads e no Google Trends (Brasil) antes de priorizar conteúdo novo.

| Página | Palavra-chave principal | Secundárias | Intenção | Oportunidade | Prioridade |
| --- | --- | --- | --- | --- | --- |
| `/` | biblioteca de componentes React | componentes de UI em português; componentes prontos para copiar; laboratório de design de interfaces; ui kit react | Navegacional / investigação comercial | Quase não há catálogo copiável explicado em português | P1 |
| `/components` | componentes React com Tailwind CSS | componentes react prontos; biblioteca de componentes tailwind; componentes de interface react acessíveis | Investigação comercial / transacional (copiar código) | Termo amplo dominado por bibliotecas em inglês; o diferencial é o português | P1 |
| `/components/:id` | [peça] react (ex.: botão react, modal react, tabela react com ordenação, date picker react, combobox react) | [peça] tailwind; [peça] acessível; como fazer [peça] em react | Transacional / informacional | Cauda longa: 73 páginas, cada uma com intenção bem específica | P1 |
| `/kit` | componentes HTML, CSS e JavaScript | componentes em html puro; ui kit html css; snippets html css js prontos | Transacional | Resultados em português são tutoriais, não peças prontas | P1 |
| `/kit/:id` | [peça] em html css e javascript (ex.: player de vídeo html css js, menu dropdown html css, modal html css js, carrossel html css js) | [peça] sem framework; [peça] código pronto | Transacional | Cauda longa: 85 páginas; agora com a documentação no HTML | P1 |
| `/animations` | animações para interface / animações css prontas | microinterações; efeito hover css; animação de texto; animação ao rolar a página | Informacional / transacional | Concorrência em português é de artigos (DreamHost, Alura, DIO) | P2 |
| `/animations/:id` | [efeito] css/react (ex.: fundo aurora css, cartão holográfico, carrossel 3d, texto revelado pela rolagem) | efeito [nome] com código | Transacional | Cauda longa: 66 páginas | P2 |
| `/layouts` | modelos de tela em React | template dashboard react; tela de login react; página de checkout react; página de preços react | Investigação comercial | Templates gratuitos são inteiros e em inglês; aqui são telas avulsas, explicadas | P2 |
| `/layouts/:id` | [tela] em react (ex.: tela de login react tailwind, kanban react, calendário mensal react, caixa de entrada react) | modelo de [tela]; exemplo de [tela] responsiva | Transacional | Cauda longa: 25 páginas | P2 |
| `/guides/:id` | estados de carregamento, vazio e erro; hierarquia de mensagens na interface | boas práticas de feedback ux; como usar componente no projeto | Informacional | Base para um cluster de conteúdo (seção 10) | P3 |
| `/code` | editor de código html css js online | editor react online; playground html css js | Transacional (ferramenta) | Concorrência forte (CodePen, JSFiddle, StackBlitz): mirar o diferencial em português | P2 |
| `/design-system` | tokens de design | gerador de design tokens; verificar contraste de cores wcag | Informacional / ferramenta | Ferramenta rara em português | P3 |

**Termos de marca:** THOTH, "thoth design", "thoth componentes": a home e o WebSite em JSON-LD cobrem.

---

## 6. Melhorias implementadas

### P0, crítico

**P0-1. `robots.txt`.** *Problema:* 404. *Solução:* rota de servidor que libera todo o site e aponta o sitemap. Páginas privadas não são bloqueadas no robots (bloquear impediria o robô de ler o `noindex`); elas usam `noindex`. *Arquivos:* `src/routes/robots[.]txt.ts`, `src/features/seo/sitemap.ts`. *Benefício:* robôs acham o sitemap. *Validação:* 200 `text/plain`, conferido pelo `check:seo`.

**P0-2. `sitemap.xml`.** *Problema:* 404. *Solução:* gerado do catálogo a cada deploy, com as 257 páginas indexáveis e nenhuma `noindex`. Sem `lastmod`: o catálogo só guarda a data de criação, e uma data que não reflete a última alteração é ignorada pelo Google. *Arquivos:* `src/routes/sitemap[.]xml.ts`, `src/features/seo/sitemap.ts`. *Benefício:* descoberta de todas as páginas, inclusive as novas, sem depender dos links. *Validação:* 257 URLs, XML válido, sem repetidas.

**P0-3. Descrição única por página.** *Problema:* uma descrição para 257 páginas. *Solução:* cada página monta a sua do catálogo (descrição da peça + o que a página oferece), cortada em até 160 caracteres numa palavra inteira. *Arquivos:* `src/features/seo/page-heads.ts`, `src/lib/seo.ts`, as 17 rotas. *Benefício:* snippets que explicam a página e mais cliques. *Validação:* `check:seo` confirma zero descrições repetidas.

### P1, alta prioridade

**P1-1. Canonical absoluto em todas as páginas indexáveis.** Aponta para a URL limpa (sem parâmetros, minúsculas, sem barra final). Fica só nas páginas folha, porque o TanStack concatena os links de todas as rotas (um canonical na raiz geraria dois). *Arquivos:* `src/lib/seo.ts`. *Validação:* `check:seo` confere que existe exatamente um canonical igual à URL do sitemap.

**P1-2. Títulos descritivos (até ~60 caracteres).** Ex.: "Botão (Button) em React · THOTH", "Player de vídeo em HTML, CSS e JS · Orthos UI · THOTH", "Fundo aurora: animação com código pronto · THOTH", "Checkout: modelo de tela em React · THOTH". Quando o nome é longo, a função `fitTitle` escolhe a forma mais rica que ainda cabe. Sem travessão, como manda o guia de textos. *Arquivo:* `src/features/seo/page-heads.ts`.

**P1-3. Open Graph e cartão do Twitter em todas as páginas,** com imagem de compartilhamento 1200 × 630 (JPEG, 96 KB) gerada por `scripts/og-image.mjs` (`public/og/thoth.jpg`). *Benefício:* links compartilhados com título, descrição e imagem.

**P1-4. `noindex, follow`** em Favoritos, Configurações, Inspirações e Área de testes, que também ficam fora do sitemap e sem canonical. Os links dessas páginas continuam sendo seguidos.

**P1-5. Dados estruturados (JSON-LD)**, só com o que está visível:
- `WebSite` na home (nome, descrição, idioma);
- `CollectionPage` + `ItemList` nas seções (a lista de peças que a página mostra);
- `BreadcrumbList` em todos os itens e seções (igual à trilha no topo da página);
- `WebApplication` no Editor de código (ferramenta gratuita no navegador; sem preço nem avaliação).
*Arquivos:* `src/lib/seo.ts`, `src/features/seo/page-heads.ts`. *Validação:* JSON válido com `@context` e `@type` em todas as páginas (`check:seo`).

**P1-6. Cache do HTML na CDN da Vercel.** Como o HTML é igual para todos (os dados pessoais ficam no navegador e o servidor não lê cookies), as respostas 200 de página recebem `Cache-Control: public, max-age=0, s-maxage=86400, stale-while-revalidate=604800`: a CDN guarda a página por um dia e o navegador sempre revalida. Cada deploy começa com o cache vazio, então ninguém vê versão antiga. 404 e erros não entram no cache. O middleware de CSRF das funções de servidor foi mantido de forma explícita, porque declarar `src/start.ts` substitui a proteção padrão. *Arquivo:* `src/start.ts`. *Benefício:* primeiro byte vindo da borda mais próxima, sem partida a frio da função.

**P1-7. Documentação do Orthos UI no HTML do servidor.** O loader da rota carrega a parte leve (quando usar, quando evitar, boas práticas, API, acessibilidade, referência: de 1 a 3 KB) e a página a desenha já no servidor. Demonstração e código continuam carregando no navegador. Se o carregamento falhar, a página volta ao comportamento anterior. *Arquivo:* `src/routes/kit/$kitId.tsx`. *Benefício:* conteúdo completo para o Google na primeira leitura e para robôs de IA que não executam JavaScript.

**P1-8. CLS de `/kit/video` e das demonstrações do Kit.** Três causas, três correções:
- o `<video>` não tinha tamanho até o `orthos.js` iniciar o player: a caixa da demo passou a vir com a classe `ac-video` e `aspect-ratio: 16/9` no próprio HTML;
- o iframe de cada demonstração (montado com `srcdoc`) chegava a pintar antes de o `orthos.css` carregar e depois "pulava" para o lugar com os estilos: agora o conteúdo fica invisível até a folha de estilos carregar (ou falhar), sem o piscar sem estilo, nas 85 peças;
- o botão "Copiar para IA" aparecia depois e empurrava os outros botões: agora está lá desde o início.
*Arquivos:* `src/catalog/kit/data/video.json`, `scripts/import-orthos.mjs`, `src/features/kit/KitFrame.tsx`, `src/routes/kit/$kitId.tsx`. *Validação:* com rede lenta (150 ms, 1,6 Mbit/s) e CPU 4×, o deslocamento dentro da demo caiu de 0,0745 para 0; o verificador de páginas passou nas 86 páginas do Kit (172 verificações).

**P1-9. CLS de `/layouts`.** A galeria decidia entre a prévia de celular e a de computador com `useMediaQuery`, que no servidor sempre responde "computador": no celular, a caixa crescia 270 px depois de carregar. Agora o servidor manda uma caixa vazia já no tamanho certo para cada largura (CSS) e a tela é desenhada dentro dela no navegador. De quebra, o HTML da página caiu de 951 KB para 138 KB e os 25 H1 das telas de exemplo saíram do HTML inicial. *Arquivo:* `src/routes/layouts/index.tsx`.

### P2, média prioridade

- **Favicon 48 × 48** em `/favicon.ico` (o Google pede múltiplos de 48 px), declarado no `<head>`. *Arquivos:* `public/favicon.ico`, `src/routes/__root.tsx`.
- **Manifest em português**, com `lang`, `id` e categorias. *Arquivo:* `public/manifest.webmanifest`.
- **Pré-carregamento das fontes Geist e Geist Mono (latin)**, usadas em todo o texto, nos rótulos e no código: chegam antes da primeira pintura e não fazem o texto quebrar de novo depois. *Arquivo:* `src/routes/__root.tsx`.
- **Verificador de SEO no projeto:** `node scripts/check-seo.mjs [origem]` lê o robots e o sitemap e confere, no HTML do servidor de cada página, status, título, descrição, canonical, robots, Open Graph, JSON-LD, idioma, H1 e imagens sem alt, além das páginas `noindex` e das 404. Rode antes de cada deploy.

### P3, estratégico

- **`/llms.txt`**: mapa do site em texto para assistentes de IA (convenção proposta em llmstxt.org): o que é o THOTH e uma linha por página do catálogo, gerado do catálogo. Não garante citação por nenhum mecanismo. *Arquivos:* `src/routes/llms[.]txt.ts`, `src/features/seo/llms.ts`.
- **Identidade consistente:** o mesmo nome, slogan e descrição no `<head>`, no JSON-LD, no manifest, na imagem de compartilhamento e no `llms.txt` (`src/lib/site.ts`).
- **Endereço configurável:** `VITE_SITE_URL` troca o domínio de canonical, sitemap, robots e Open Graph de uma vez, para quando houver domínio próprio.

---

## 7. Arquivos alterados

Novos:

- `src/lib/site.ts`: identidade e endereço do site.
- `src/lib/seo.ts`: montagem do `<head>` (título, descrição, canonical, robots, Open Graph, Twitter, JSON-LD) e helpers de JSON-LD.
- `src/features/seo/page-heads.ts`: título, descrição e dados estruturados de cada página, lidos do catálogo.
- `src/features/seo/sitemap.ts`: páginas indexáveis, sitemap e robots.
- `src/features/seo/llms.ts`: conteúdo do `llms.txt`.
- `src/routes/sitemap[.]xml.ts`, `src/routes/robots[.]txt.ts`, `src/routes/llms[.]txt.ts`: rotas de servidor.
- `src/start.ts`: cache do HTML na CDN e proteção CSRF das funções de servidor.
- `scripts/check-seo.mjs`: verificador de SEO.
- `scripts/og-image.mjs` e `public/og/thoth.jpg`: imagem de compartilhamento.
- `public/favicon.ico`.
- `docs/SEO.md`: este documento.

Alterados:

- `src/routes/__root.tsx`: padrões do `<head>`, favicon 48 px e pré-carregamento da fonte.
- As 17 rotas de página (`index`, `components`, `kit`, `animations`, `layouts`, `guides`, `playground`, `code`, `design-system`, `favorites`, `settings`, `inspiration`): `head()` passa a usar `page-heads`.
- `src/routes/kit/$kitId.tsx`: documentação no HTML do servidor e botão "Copiar para IA" sempre presente.
- `src/routes/layouts/index.tsx`: caixa reservada para as prévias.
- `src/catalog/kit/data/video.json` e `scripts/import-orthos.mjs`: classe `ac-video` na demonstração.
- `public/manifest.webmanifest`.

---

## 8. Resultados dos testes

### Verificações automáticas (medido)

| Verificação | Resultado |
| --- | --- |
| `tsc --noEmit` | Sem erros |
| `vite build` | Sem erros |
| `node scripts/check-seo.mjs` (dev, build de produção e **site publicado**) | **257 páginas, 0 erros.** Títulos e descrições únicos, um canonical por página igual à URL do sitemap, Open Graph completo, JSON-LD válido, `lang="pt-BR"`, nenhuma imagem sem `alt`; `noindex` nas 4 páginas privadas; 404 nas rotas inexistentes. Avisos que ficaram: `/code` sem H1 no HTML do servidor e `/design-system` sem JSON-LD |
| Cabeçalhos no site publicado | Páginas 200 com cache na CDN (`X-Vercel-Cache: MISS` na primeira visita, `HIT` na seguinte, com resposta em ~0,15 s); 404 sem cache; robots, sitemap e llms.txt com cache de 1 h no navegador; vídeo servido com `206 Partial Content` (busca no vídeo funciona) |
| [Schema Markup Validator](https://validator.schema.org/) no site publicado | `/`: WebSite, `/components`: CollectionPage + BreadcrumbList, `/code`: WebApplication, `/kit/video`: BreadcrumbList. **0 erros e 0 avisos** em todos |
| [Teste de pesquisa aprimorada do Google](https://search.google.com/test/rich-results) em `/kit/video` | **1 item válido** (indicadores de localização, a trilha de navegação); rastreamento sem problemas |

### Deslocamento de layout (CLS), medido

"Antes": Lighthouse no site publicado (celular). "Depois": build de produção local com todas as mudanças (inclusive as das revisões de UX e de tamanhos de fonte), Chrome sem janela com CPU 4× mais lenta, sem interação, soma de todas as mudanças de layout da carga (inclusive dentro do iframe da demonstração).

| Página | Antes | Depois, celular (412 px) | Depois, desktop (1440 px) |
| --- | --- | --- | --- |
| `/kit/video` | 0,747 | 0 | 0 |
| `/layouts` | 0,579 | 0 | 0 |
| `/layouts/checkout` | não medido | 0,001 (era 0,385 no celular) | 0 |
| `/` | 0 | 0 | 0 |
| `/components` | 0 | 0 | 0 |
| `/components/button` | 0,009 | 0,009 | 0,007 |
| `/kit` | não medido | 0 | 0 (era 0,144: a Geist Mono chegava depois da primeira pintura e o passo 2 de "Como usar" quebrava em mais uma linha; ela passou a ser pré-carregada) |
| `/animations` | não medido | 0 | 0,001 |
| `/guides/data-states` | não medido | 0 | 0 |

Verificador de páginas do projeto (`node scripts/check-pages.mjs`) no mesmo build: **261 páginas × 2 larguras (1366 px e 375 px), 522 verificações, nenhum problema** (sem erro no console, sem falha de carregamento, sem conteúdo passando da largura da tela).

### Lighthouse (celular, configuração padrão), medido

Lighthouse 12.8 no site publicado, antes (16/11/2026, às 19 h) e depois do deploy (16/11/2026, às 21 h, com a CDN já aquecida). Depois: mediana de 3 execuções na home, as 2 execuções de `/kit/video` e 1 execução nas demais. "LCP observado" é o tempo real medido na carga, sem simulação; os outros tempos são a simulação de celular com 4G lento que o Lighthouse faz.

| Página | Performance | Acessibilidade | SEO | FCP (simulado) | LCP (simulado) | TBT | CLS | LCP observado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 85 → 69 (72, 68, 69) | 92 → **97** | 100 → 100 | 1,67 s → **1,25 s** | 3,92 s → 5,61 s | 84 → 427 ms | 0 → 0 | 2,19 s → **0,68 s** |
| `/components` | 57 → **60** | 94 → 94 | 100 → 100 | 1,83 s → **1,53 s** | 4,83 s → 4,83 s | 1.246 → **971 ms** | 0 → 0 | 0,89 s → **0,50 s** |
| `/components/button` | 78 → 75 | 88 → **93** | 100 → 100 | 1,41 s → **1,26 s** | 5,46 s → 5,61 s | 133 → 217 ms | 0,009 → 0,009 | 0,66 s → **0,54 s** |
| `/kit/video` | 36 → **60 e 69** | 95 → **100** | 100 → 100 | 1,24 s → **1,09 s** | 5,14 s → 5,42 s | 920 → **446 a 869 ms** | 0,747 → **0** | 0,55 s → **0,51 s** |
| `/layouts` | 31 → **62** | 100 → 100 | 100 → 100 | 1,86 s → **1,22 s** | 4,93 s → **4,51 s** | 1.689 → **1.039 ms** | 0,579 → **0** | 1,02 s → **0,43 s** |

Boas práticas: 100 antes e depois em todas.

**Leitura dos números.**
- **CLS** saiu de "ruim" para zero nas duas páginas que reprovavam; **FCP** e **LCP observado** melhoraram em todas as páginas (na home, o LCP real caiu de 2,19 s para 0,68 s: cache na CDN e fontes pré-carregadas).
- **A nota de performance da home caiu (85 → 69)** por causa do **LCP simulado** (3,9 s → 5,6 s) e do TBT. O LCP simulado do Lighthouse refaz a carga em 4G lento contando tudo o que aconteceu antes do LCP observado. Com a página vindo da CDN, o navegador agora executa o JavaScript (770 KB comprimidos) antes da primeira pintura, e o simulador passa a somar todo esse JavaScript ao tempo do LCP. Na carga real, o LCP ficou 3,2 vezes mais rápido. A correção de fundo é a mesma de `/components/button`: menos JavaScript na página (pendência da seção 9).
- O **SEO do Lighthouse** já dava 100 antes: ele só confere o básico (título, descrição, links rastreáveis, robots válido). Ele não verifica canonical ausente, descrições repetidas entre páginas, sitemap ou dados estruturados, que eram os problemas reais.

---

## 9. Problemas pendentes

| Pendência | Por que ficou | Próximo passo |
| --- | --- | --- |
| JavaScript pesado (chunk do catálogo com 327 KB e realce de código com 175 KB, comprimidos; 770 KB de JS na home) | Separar o catálogo por página e carregar o realce de código só quando o código aparece mexe na estrutura de todas as prévias; precisa de um ciclo próprio de testes | Dividir o registro do catálogo por seção, importar o `highlighter` sob demanda e medir de novo TBT, INP e o LCP simulado da home (85 → 69 no Lighthouse, apesar do LCP real 3,2× mais rápido) |
| `/code` sem H1 e sem texto no HTML do servidor | O editor (CodeMirror) só roda no navegador | Renderizar no servidor um cabeçalho curto (H1 e uma frase) fora do editor |
| Página "Sobre" (quem mantém, propósito, contato) | Depende de informações que só o dono do projeto tem | Criar `/sobre` e ligar no rodapé; depois, `Organization`/`Person` no JSON-LD com dados reais |
| Domínio próprio | Decisão e custo do dono | Registrar o domínio, apontar na Vercel, definir `VITE_SITE_URL` e redirecionar `thoth-lab.vercel.app` com 308 |
| Search Console e Bing Webmaster Tools | Exigem acesso à conta do dono | Ver a seção 11 |

---

## 10. Concorrência e próximas oportunidades

### Quem aparece hoje (observado em buscas em português, novembro de 2026)

Observação: a ferramenta de busca usada nesta auditoria não reflete exatamente o Google Brasil; valide as posições no Search Console.

| Tipo | Exemplos | O que fazem bem | Onde o THOTH pode ganhar |
| --- | --- | --- | --- |
| Bibliotecas copiáveis (inglês) | shadcn/ui, Magic UI, Aceternity UI, 21st.dev, HyperUI, Flowbite, daisyUI | Muitas peças, comunidade, documentação técnica | Português, explicação de quando usar e de acessibilidade, prévia com tema e largura |
| Peças em HTML/CSS (inglês) | Uiverse, CodyHouse, W3Schools How To, coleções de snippets | Volume de exemplos | Peças completas e acessíveis em português, com API e boas práticas |
| Animações | Animista, Animate.css, guias como o da Prismic | Efeitos prontos | Controles ao vivo, movimento reduzido, explicação em português |
| Templates | ThemeWagon, TailAdmin, Creative Tim | Painéis completos | Telas avulsas explicadas, com anatomia e peças usadas |
| Conteúdo em português | Alura, DIO, DreamHost, Kinsta, Hashtag Treinamentos, freeCodeCamp em português | Autoridade e artigos | Peça pronta junto com a explicação; os artigos citam bibliotecas em inglês, não um catálogo em português |

### Oportunidades de conteúdo

- **Cluster de guias** (informacional → leva aos componentes): "Como fazer um modal acessível", "Estados vazios que ajudam", "Formulários: validação e mensagens de erro", "Tabelas de dados no celular", "Quando usar aba, acordeão ou passo a passo". Cada guia liga às peças que usa (o padrão já existe nos guias atuais).
- **Páginas de categoria com texto** (ex.: "Componentes de formulário em React"): as categorias já existem como filtro (`?category=`); transformar as principais em páginas próprias com um parágrafo de introdução e lista, sem duplicar a seção.
- **Comparativos honestos** só se houver o que dizer (ex.: "Orthos UI ou componentes React: qual usar"), dentro dos guias.
- **Perguntas frequentes visíveis** na home (é grátis? preciso instalar algo? posso usar em projeto comercial?) **somente depois de definir a licença** do código; só então marcar como `FAQPage`.

### GEO (mecanismos de resposta com IA)

O que já ajuda: conteúdo no HTML do servidor (inclusive o do Orthos UI), descrições factuais por página, seções com títulos claros ("Quando usar", "Quando evitar", "Teclado e leitores de tela"), identidade consistente e o `llms.txt`. Próximos passos: página "Sobre" com autoria, licença explícita, e menções em fontes que esses mecanismos citam (GitHub, comunidades em português). Não há como garantir citação por Google AI Overviews, ChatGPT Search, Perplexity ou Copilot.

### SEO local

Não se aplica: o THOTH não é um negócio local nem atende uma região. Não foram criadas páginas por cidade.

### Off-page (autoridade)

- Link do site no README e na descrição do repositório no GitHub.
- Publicar guias e peças em comunidades de desenvolvimento em português (TabNews, DEV em português, LinkedIn), sempre com o link da peça.
- Pedir inclusão em listas "awesome" de recursos de front-end em português.

---

## 11. Plano de evolução: 30, 60 e 90 dias

**Até 30 dias**

1. Verificar a propriedade no **Google Search Console** (registro TXT no DNS ou arquivo HTML) e no **Bing Webmaster Tools**; enviar `https://thoth-lab.vercel.app/sitemap.xml` nos dois.
2. Inspecionar 5 URLs (home, `/components`, um componente, um item do kit, um modelo) com a Inspeção de URL e pedir indexação.
3. Revalidar o JSON-LD no [Teste de pesquisa aprimorada](https://search.google.com/test/rich-results) e no [Schema Markup Validator](https://validator.schema.org/) sempre que mudar `src/lib/seo.ts` (validado em 16/11/2026: 0 erros, trilha de navegação elegível).
4. Rodar `node scripts/check-seo.mjs https://thoth-lab.vercel.app` depois de cada deploy.
5. Decidir domínio próprio e licença do código.

**Até 60 dias**

1. Ler no Search Console as consultas com impressões e ajustar títulos e descrições das páginas com muita impressão e pouco clique.
2. Separar o JavaScript do catálogo por seção e carregar o realce de código sob demanda (meta: LCP até 2,5 s e INP até 200 ms no relatório de Core Web Vitals do Search Console).
3. Criar a página "Sobre" e o H1 do servidor no Editor de código.
4. Escrever os dois primeiros guias do cluster, escolhidos pelas consultas reais.

**Até 90 dias**

1. Páginas de categoria com texto próprio para as 5 categorias com mais impressões.
2. Mais guias do cluster (meta: um por mês), cada um ligado às peças que usa.
3. Revisar o desempenho por seção (componentes, kit, animações, modelos) e redistribuir o esforço para a que mais cresce.
4. Se houver domínio próprio: migração com redirecionamento 308 de todas as URLs e novo envio do sitemap.

---

## Como manter

- **Página nova no catálogo:** nada a fazer; título, descrição, sitemap e `llms.txt` saem do registro. Escreva uma boa `description` na definição da peça: ela vira a meta description.
- **Rota nova:** chame uma função de `src/features/seo/page-heads.ts` no `head()` da rota (ou crie uma) e, se for indexável, inclua-a em `indexablePaths()` em `src/features/seo/sitemap.ts`.
- **Antes de cada deploy:** `node scripts/check-seo.mjs` com o servidor rodando.
- **Imagem de compartilhamento:** `node scripts/og-image.mjs` refaz `public/og/thoth.jpg`.
- **Imagem de cada peça:** `npm run og:pieces` (com o servidor rodando) gera `public/og/<tipo>/<id>.jpg` com a prévia, o nome e o tipo da peça, e a lista `src/features/seo/og-images.json`, que `page-heads.ts` usa no `og:image`. Peça sem imagem fica com a do site. O teste `og-images.test.ts` confere a lista contra os arquivos e o catálogo. A prévia fica sempre na mesma caixa do palco à direita, porque as Ideias e as Novidades recortam só esse trecho (`PiecePreview`); mudou a posição no template, mude o recorte também. Só cores da identidade, lidas de `brand/tokens/source.ts`.
- **Domínio próprio:** defina `VITE_SITE_URL` na Vercel e faça um novo deploy.
