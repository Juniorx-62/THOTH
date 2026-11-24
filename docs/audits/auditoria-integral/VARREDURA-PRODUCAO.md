# Varredura de produção (somente leitura) - 24/11/2026

Método: curl com -L (status, tamanho, tempo), no máximo 6 requisições em paralelo; Chrome headless próprio via CDP (porta 9500) em 1280 px e 375 px para uma amostra. Nada foi alterado nos repositórios.

## THOTH - https://thoth-lab.vercel.app

Total verificado: 423 requisições (398 URLs do sitemap, mais extras: páginas fora do sitemap, estáticos e 9 rotas que devem dar 404). 414 deram 200; os 9 esperados deram 404 (corretos). Zero 5xx, zero falhas inesperadas. Todas as rotas de componentes (84), animações (155), kit (86), layouts (57), sites (9) e guias (4) do sitemap deram 200.

| Grupo de rotas | Qtde | Status | Observação |
|---|---|---|---|
| / , /code, /design-system, /favorites, /inspiration, /settings | 6 | 200 | /code 46 KB, tempo 0,3 s |
| /components e /components/:id | 85 | 200 | média 0,44 s |
| /animations e /animations/:id | 156 | 200 | média 0,58 s; mais lentas: animated-beam 1,85 s, antigravity 1,82 s, gradient-text 1,03 s (HTML de ~100 KB) |
| /kit e /kit/:id | 87 | 200 | média 0,42 s |
| /layouts e /layouts/:id | 58 | 200 | média 0,41 s |
| /sites e /sites/:id | 10 | 200 | até 285 KB |
| /guides e /guides/:id | 5 | 200 | |
| /playground, /playground/button | 2 | 200 | /playground redireciona para /playground/button (mesmo tamanho) |
| /robots.txt, /sitemap.xml, /llms.txt, /manifest.webmanifest, favicon.ico/svg, ícones, /og/thoth.jpg, /kit/orthos.css e .js | 13 | 200 | sem problema |
| /nao-existe, /components/nao-existe, /animations/xx, /layouts/xx, /kit/xx, /sites/xx, /guides/xx, /playground/xx, /code/x | 9 | 404 | corretos (HTML de ~45 KB, página própria "Página não encontrada") |

Amostra no Chrome (21 páginas, 1280 e 375 px): todas hidrataram, títulos corretos em português, zero erros de console, zero requisições 4xx/5xx (exceto o 404 esperado de /nao-existe), zero imagens quebradas, zero rolagem horizontal.

Linhas com problema: nenhuma de funcionamento. Só observações em "Problemas encontrados".

---

## GLYPHOS - https://glyphos-icons.vercel.app

Total verificado: 138 requisições. O sitemap tem 6.453 URLs (6.395 de ícones); foram verificadas todas as não-ícone (58) e 1 ícone a cada 100 (64), mais extras (estáticos, 4 rotas de 404 esperado). 134 deram 200 e 4 deram 404 (esperados). Zero 5xx.

| Grupo de rotas | Qtde | Status | Observação |
|---|---|---|---|
| / , /about, /create, /playground, /library, /brand-exploration | 6 | 200 | /brand-exploration 293 KB, 1,35 s (a mais lenta) |
| /icons e /icons/:slug (amostra) | 66 | 200 | até 0,92 s; páginas de logos ~230-300 KB |
| /categories e /categories/:id | 36 | 200 | /categories/brands 937 KB e 1,31 s |
| /collections e /collections/:id | 20 | 200 | |
| /robots.txt, /sitemap.xml (680 KB), manifest, favicons, ícones, /images/og-glyphos.png, /svg/outline/*.svg e /svg/solid/*.svg | 10+ | 200 | ok |
| /nao-existe, /icons/nao-existe, /categories/xx, /collections/xx | 4 | 404 | corretos |
| /svg/solid/1001tracklists-logo.svg e /svg/duotone/... | 2 | 404 | prováveis: logos de marca só existem em outline (confirmado que solid/3d-printer.svg dá 200) |

Chrome (14 páginas, 1280 e 375 px): todas hidratam, títulos corretos, zero erros de console, zero 4xx/5xx exceto o 404 esperado, zero imagens quebradas, zero rolagem horizontal. Na primeira passada /create, /playground e /about falharam por ERR_INSUFFICIENT_RESOURCES (falta de RAM local); repetidas com RAM livre, passaram.

Linhas com problema: nenhuma de funcionamento.

## Orthos UI - https://orthos-ui.vercel.app

Total verificado: 25 requisições (site estático sem rotas; hash-router em `#/`). 14 deram 200 e 11 deram 404. Todos os arquivos referenciados pelo index.html (brand/*, src/*, site/*.js, manifest) existem.

| Rota | Status | Observação |
|---|---|---|
| / , /index.html, /manifest.webmanifest | 200 | / 4,6 KB |
| /src/orthos.css, /src/orthos.js, /dist/orthos.css, /dist/orthos.js, /dist/orthos-ui.html (830 KB, 0,65 s), /site/*.js e site.css, /tests/componentes.html | 200 | /src e /dist idênticos em tamanho |
| /robots.txt | 404 | não existe |
| /sitemap.xml | 404 | não existe |
| /favicon.ico | 404 | gera erro de console em qualquer 404 do site (a home usa brand/orthos-mark.svg, então não afeta a home) |
| /orthos.css, /orthos.js, /orthos-ui.html, /README.md, /docs/README.md, /assets, /brand, /nao-existe | 404 | esperados (não publicados) ; página 404 é a padrão da Vercel (79 bytes) |

Chrome (4 páginas): / e /tests/componentes.html carregam sem erro nem rolagem horizontal (site sem React, "hidratação" por JS puro). /dist/orthos-ui.html (830 KB) não pôde ser avaliada: o Chrome falhou com ERR_INSUFFICIENT_RESOURCES por falta de RAM local; verificar manualmente. /nao-existe: 404 esperado e erro de favicon.

## Cabeçalhos de segurança (curl -I na home)

| Site | HSTS | X-Content-Type-Options | X-Frame-Options | Referrer-Policy | Permissions-Policy | CSP |
|---|---|---|---|---|---|---|
| THOTH | sim | sim | SAMEORIGIN | sim | não | não |
| GLYPHOS | sim | sim | SAMEORIGIN | sim | sim | não |
| Orthos UI | sim | não | não | não | não | não |

## Problemas encontrados

| Prioridade | Site | Problema | Causa provável |
|---|---|---|---|
| P2 | Orthos UI | Sem X-Content-Type-Options, X-Frame-Options e Referrer-Policy | Sem vercel.json com `headers`; só o HSTS padrão da Vercel |
| P3 | Orthos UI | /robots.txt, /sitemap.xml e /favicon.ico dão 404 (favicon gera erro de console nas páginas 404) | Arquivos não existem na raiz publicada; favicon só via `<link>` para brand/ |
| P3 | Orthos UI | /tests/componentes.html e /src/* publicados em produção | Raiz do repositório servida inteira, sem pasta de saída |
| P3 | Todos | Sem Content-Security-Policy; THOTH e Orthos sem Permissions-Policy | Configuração de cabeçalhos ausente |
| P3 | THOTH | /animations/animated-beam, /antigravity, /gradient-text levam 1,0-1,85 s no curl (HTML ~100 KB com SSR) | Demos pesadas renderizadas no servidor; sem cache (max-age=0, must-revalidate) |
| P4 | GLYPHOS | /categories/brands: 937 KB de HTML, 1,3 s; /icons/*-logo ~230-300 KB | Lista inteira de ícones embutida no HTML do SSR |
| P4 | GLYPHOS | sitemap.xml com 680 KB e 6.453 URLs | Um item por ícone (aceitável, abaixo do limite de 50 mil/50 MB) |
| P4 | THOTH | Sitemap omite /favorites, /inspiration, /settings, /playground, /sites e /guides (índices) | Provavelmente intencional; confirmar |
| P4 | Orthos UI | /dist/orthos-ui.html não avaliada no Chrome | RAM local insuficiente; refazer com mais memória livre |

Não há P0 nem P1: nenhuma rota real com 5xx, quebrada ou com erro de console.

Observação de método: sem 'Total de rotas' separado de estáticos nas contagens acima; THOTH 423, GLYPHOS 138 (amostra de ícones), Orthos 25. Chrome: 36 páginas avaliadas (21 THOTH + 14 GLYPHOS + 4 Orthos, com 3 do GLYPHOS e 1 do Orthos repetidas/inconclusivas).
