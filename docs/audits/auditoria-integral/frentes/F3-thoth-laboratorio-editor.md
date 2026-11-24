# F3 · THOTH: Área de testes, inspetor, links compartilháveis e Editor de código

Frente da auditoria integral de 23/11/2026. Projeto: THOTH (`C:\Users\4Selet\www\THOTH`), app em `http://localhost:3000` (vite dev). Sem commit.

## Diário (memória da frente)

- [x] Leitura das regras, do prompt, das frentes irmãs e da documentação. Código lido: `features/sandbox/sandbox.ts`, `features/code-playground/{CodePlayground,CodeEditor}.tsx`, `routes/code*.tsx`, `routes/playground/$componentId.tsx`, `data/store.ts`, `data/stores/{snippets,settings}.ts`, `features/library/use-component-props.ts`.
- Armazenamento do app: IndexedDB `thoth` (stores com envelope `{v, data, updatedAt}`), com queda para localStorage e depois memória; só o espelho do tema usa `localStorage` (`thoth:theme-preference`). Rascunho do editor = store `snippets` (`draft`).
- Não há botão "Parar" no editor: "Recarregar a prévia" recria o iframe (`key={runId}`); a ser testado como forma de interromper laço infinito.
- Ferramentas: `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F3\` (Chrome por CDP na 9303, cliente `scripts/lib/chrome.mjs` do THOTH).
- Servidor usado nos testes: o vite da porta 3000 estava com "Outdated Optimize Dep" (504 nos módulos do CodeMirror), então o Editor não carregava no Chrome; os testes rodam no vite próprio da frente em `http://localhost:9403` (`vite.f3.config.mjs`, arquivo temporário não rastreado na raiz, mesmo código-fonte, cache em Temp). Servidor parado e arquivo apagado ao fim.
- FEITO: src/features/sandbox/escape.ts (novo) + sandbox.ts | `</script>` e `</style>` no código do usuário quebram o documento da prévia (HTML e React); `import './x.css'` no React falha dizendo que o arquivo não existe; prefixo em inglês "Error transforming" no erro de sintaxe | escape.test.ts (4 testes verdes) + cenários h-script-fecha, h-fechamento-style, r-script-fecha, r-ok-multi, r-sintaxe no Chrome, todos verdes
- FEITO: src/features/code-playground/log-buffer.ts (novo) + CodePlayground.tsx + src/features/sandbox/console-bridge.ts (novo, extraído de sandbox.ts) | console.log em laço infinito (setInterval com 2000 logs por tick) travava o navegador inteiro. 1ª tentativa (fila em lotes no app) não bastou; a causa era o volume de postMessage e as chamadas ao console nativo (cada console.log do iframe vai ao processo do navegador). Solução: limite de 200 mensagens por 250 ms na ponte dentro do iframe, omitidas não vão ao console nativo, resumo com as 5 últimas omitidas | console-bridge.test.ts (2) + log-buffer.test.ts (3) verdes; flood2.mjs: avaliações na página em 1 a 44 ms durante a inundação infinita (antes: tempo esgotado em 20 s); h-flood mantém "fim do flood" no console; tsc --noEmit limpo
- FEITO: src/data/stores/snippets.ts (migrate vira `migrateSnippets` exportada) + snippets.test.ts (novo, 7 testes verdes) | rascunho salvo com `files: []` deixava o Editor preso no spinner "Carregando o editor" para sempre; `mode` inválido, nomes de arquivo repetidos (erro de chave duplicada do React) e título que não é texto passavam sem validação | persist.mjs no Chrome: os 5 cenários que falhavam agora abrem o exemplo padrão sem spinner e sem erro; tsc limpo
- FEITO: src/features/library/use-component-props.ts (changedProps, `MAX_URL_TEXT = 1500`) + use-component-props.test.ts (novo, 3 testes verdes) | texto muito longo numa propriedade (200 mil caracteres colados no campo Texto) ia para a URL e, ao recarregar ou abrir o link, o servidor respondia 431: página de erro do navegador, sem volta | play5.mjs: colar 200 mil caracteres mantém a URL curta e a página reabre normal; tsc limpo
- [x] L1.6 Isolamento (ataques no editor): 36 tentativas, nenhuma escapou (tabela abaixo)
- [x] L1.5 Editor: HTML/CSS/JS, React/TSX, erros, console, imports, laço infinito, inundação, rascunhos (exemplos do menu e memória sem esgotar a máquina: ver "não validado")
- [~] L1.4 Área de testes: URLs, props, link compartilhável, largura, varredura dos componentes; inspetor só abre e seleciona (Parcial)
- [x] L1.6 Persistência corrompida / indisponível

## Escopo e método

Chrome headless (`C:\Program Files\Google\Chrome\Application\chrome.exe`) por CDP na porta 9303, perfil temporário próprio, aberto só durante cada script, via `scripts/lib/chrome.mjs` do THOTH. Scripts em `...\Temp\auditoria-integral\F3\` (`lib.mjs`, `scen.mjs`, `loop2.mjs`, `flood2.mjs`, `persist.mjs`, `persist2.mjs`, `attack-html.mjs`, `play1..8.mjs`). Servidor: vite próprio na porta 9403 (o da 3000 respondia 504 "Outdated Optimize Dep" aos módulos do CodeMirror). Testes de unidade: `node --import ./scripts/lib/register-ts.mjs --test <arquivos>`.

## Testes

Status: A = Aprovado, R = Reprovado (corrigido depois), P = Parcial, N = Não validado.

| Cenário | Esperado | Obtido | Status |
| --- | --- | --- | --- |
| Ataques do HTML a `parent`/`top` (document, storage, cookie, location, eval), IndexedDB, caches, service worker, fetch/XHR/WebSocket à origem do app, clipboard, formulário, download, popup | Tudo bloqueado | 100% bloqueado (SecurityError, TypeError ou null); `fetch no-cors` devolve só resposta opaca; segredos plantados no cookie, localStorage e sessionStorage do app não aparecem; sandbox `allow-scripts allow-modals`, origem `null` | A |
| postMessage forjado (nível inválido, texto não-string, de iframe aninhado, tema e check forjados) | Só o iframe oficial escreve no console, sem quebrar o app | Só aparecem as mensagens do próprio iframe; as do aninhado não; texto não-string é ignorado; app segue vivo | A |
| Erro de sintaxe, de execução e promessa rejeitada (HTML) | Mensagem no console e prévia viva | Mensagens claras; linha refere-se ao documento montado, não ao arquivo (F3-05) | A |
| `import`/`export` nos arquivos JS do modo HTML | Funcionar ou explicar | "Unexpected token 'export'" (os arquivos são concatenados dentro de um `try`) | R, aceito (F3-04) |
| `</script>` numa string do JS, `</style>` no CSS (HTML e React) | Prévia intacta | Quebrava o documento e vazava texto na página; corrigido | R, corrigido (F3-01) |
| `import './extra.css'` no React com o arquivo no projeto | Funcionar | Erro dizendo que o arquivo não existe; corrigido | R, corrigido (F3-02) |
| React: sintaxe (App e outro arquivo), tipo errado, import faltando, sem default, erro de render e de efeito, pacote inexistente, pacote real (`ms`), circular, `.jsx`, sem entrada, dois App | Erro legível ou prévia | Todos como esperado; erro de tipo não é checado (sucrase só transpila: aceito) | A |
| Laço infinito `while(true)` (HTML e React), timer pesado | App responsivo e recuperável | Thread principal a 145 quadros/s, eval em 1 ms; editar o código troca o iframe e recupera; sem aviso ao usuário (F3-06) | A |
| `alert` no código | Funcionar sem travar | Diálogo abre, código continua | A |
| 100 mil `console.log` seguidos | App responsivo, fim visível | Antes: eval 83 a 353 ms; depois: 1 ms e "fim do flood" no console | A |
| `console.log` infinito (2000 por tick) | App responsivo | Antes: navegador inteiro congelado (eval esgotava em 20 s); corrigido (F3-03) | R, corrigido |
| Rascunho: arquivos vazios, modo inválido, nomes repetidos, título numérico, string, array, itens nulos, envelope v99, sem data, string, número, 3 MB | Abrir o exemplo padrão ou o rascunho saneado | Arquivos vazios deixava spinner eterno; nomes repetidos dava erro de chave do React; corrigidos; os demais já funcionavam; nomes com HTML aparecem como texto (sem XSS) | R, corrigido (F3-07) |
| Armazenamento: sem IndexedDB, sem IndexedDB e localStorage, cota cheia, erro ao abrir | Editor abre; aviso claro | Editor abre sempre; avisos em português ("O navegador está bloqueando o armazenamento", "O armazenamento do navegador está cheio") | A |
| `/playground/button` com props válidas, tipos trocados, chaves herdadas (`constructor`, `__proto__`), array, string, JSON quebrado, HTML nas props | Página abre, props inválidas ignoradas, sem XSS | Abre; nada vira elemento; props inválidas ignoradas | A |
| `w`/`h` negativos, NaN, enormes, texto | Ignorados | Ignorados | A |
| Ids: inexistente, `__proto__`, `constructor`, maiúsculo, com espaço, rota extra | 404 amigável | "Página não encontrada" com 404 | A |
| `props` com 200 mil caracteres na URL | Não quebrar | Servidor responde 431 (limite do Node); não corrigível no app para URL escrita à mão | P (F3-08) |
| Editar Texto, Tamanho e Desativado e reabrir a URL gerada | Mesma configuração | Igual; 15 textos com `+`, `&`, `%`, `#`, emoji, aspas, `</script>`, 1500 caracteres voltam idênticos | A |
| Colar 200 mil caracteres no campo Texto e recarregar | Página abre | Antes 431; agora a URL fica curta e a página abre; corrigido | R, corrigido (F3-08) |
| Inspetor: ligar, selecionar elemento da prévia | Painel Elemento com caixa, tamanho, exibição | Abre e mostra os dados; sem erro de console | P |
| Inspetor: editar valor, desfazer ao mudar propriedade, CSS copiado, folha em celular | Funcionar | Não consegui acionar o campo pelo CDP em tempo hábil | N |
| 81 pastas de `catalog/components` abertas em `/playground/<pasta>` | Painel, título, sem erro, sem rolagem horizontal | Todos os ids reais passam. 13 sinalizados na 1ª passada: 7 são pastas cujo id é outro (ex.: pasta `badge`, id `status-badge`; 404 correto) e 6 deram `ERR_INSUFFICIENT_RESOURCES` do vite dev sob carga; reabertos um a um, passaram | A |

## Achados

| Id | Projeto | Prioridade | Onde | Evidência | Situação |
| --- | --- | --- | --- | --- | --- |
| F3-01 | THOTH | P2 | `features/sandbox/sandbox.ts` (`buildHtmlDocument`, `buildReactDocument`) | `</script>` ou `</style>` no código do usuário encerrava a tag e o resto virava página; no React, o JSON dos módulos quebrava (`SyntaxError` e texto solto na prévia) | Corrigido |
| F3-02 | THOTH | P2 | `sandbox.ts` (`require` do React) | `import './extra.css'` dava "Não foi possível encontrar... Crie esse arquivo", com o arquivo existindo | Corrigido |
| F3-03 | THOTH | P1 | `console-bridge.ts`, `CodePlayground.tsx` | `setInterval(() => { for (...2000) console.log(...) }, 0)` congelava o navegador inteiro (cada log do iframe também vai ao processo do navegador) | Corrigido |
| F3-04 | THOTH | P3 | `buildHtmlDocument` | `import`/`export` nos arquivos JS do modo HTML falham com "Unexpected token"; a aba Dependências lista pacotes detectados no `import`, que não funcionam nesse modo | Aceito: é limitação do modo (scripts concatenados); sugestão P4: mensagem explicando ou usar `<script type="module" src>` por arquivo |
| F3-05 | THOTH | P3 | `buildHtmlDocument` | Número de linha dos erros do HTML é o do documento montado (ex.: 273), não o do arquivo do usuário | Aberto |
| F3-06 | THOTH | P3 | `CodePlayground.tsx` | Laço infinito: não há aviso nem botão Parar; a prévia fica "em execução". O app não trava e editar ou recarregar a prévia resolve | Aberto (sugestão: batimento do iframe e aviso após 8 s) |
| F3-07 | THOTH | P1 | `data/stores/snippets.ts` (`migrate`) | Rascunho salvo com `files: []` (corrompido) deixava o Editor em "Carregando o editor" para sempre, em toda visita; também passavam `mode` inválido e nomes repetidos | Corrigido |
| F3-08 | THOTH | P2 | `features/library/use-component-props.ts` (`changedProps`) | Texto longo numa propriedade ia para a URL; ao recarregar, 431 sem volta | Corrigido (limite de 1500 caracteres por texto na URL) |
| F3-09 | THOTH | P4 | `routes/playground/$componentId.tsx` | URL com props inválidas (`?props={"variant":5}`) mantém o lixo na barra de endereço, que entra no link compartilhado | Aceito (inofensivo: as props são ignoradas) |
| F3-10 | THOTH | P3 | vite dev da porta 3000 | Servia 504 "Outdated Optimize Dep" aos módulos do CodeMirror: o Editor não carregava no navegador até reiniciar o dev server | Aberto (ambiente de desenvolvimento, não afeta produção) |

## Correções

| Arquivos | Causa | Regressão |
| --- | --- | --- |
| `src/features/sandbox/escape.ts` (novo), `sandbox.ts` | Texto do usuário inserido sem escapar `</script` e `</style`; CSS importado não resolvido | `escape.test.ts` (4); cenários h-script-fecha, h-fechamento-style, r-script-fecha, r-ok-multi verdes no Chrome |
| `src/features/sandbox/console-bridge.ts` (novo, extraído de `sandbox.ts`), `code-playground/log-buffer.ts` (novo), `CodePlayground.tsx` | Sem limite de taxa: a inundação de mensagens e de chamadas ao console nativo travava o navegador | `console-bridge.test.ts` (2), `log-buffer.test.ts` (3); `flood2.mjs`: avaliações na página de 1 a 44 ms durante a inundação |
| `src/data/stores/snippets.ts` (`migrateSnippets`), `snippets.test.ts` (novo) | Validação fraca do rascunho e dos trechos lidos do armazenamento | 7 testes; `persist.mjs` com 15 cenários |
| `src/features/library/use-component-props.ts`, `use-component-props.test.ts` (novo) | Texto sem limite na URL | 3 testes; `play5.mjs` |

`npx tsc --noEmit` limpo depois de todas as mudanças. Nenhum gerador precisa ser rodado de novo. `check.ts` (F1) agora recebe `styles` no resultado de `compileReact` (campo novo, não usado por ele) e continua com seu próprio `escapeScript`.

## O que não foi validado

- Consumo de memória no iframe (`setInterval` empilhando arrays de 8 MB): não rodei de propósito, a máquina tem 7,7 GB.
- Editar valores no inspetor, desfazer ao mudar propriedade, "copiar CSS" e a folha do inspetor em celular: o campo não respondeu aos eventos do CDP no tempo disponível.
- Exemplos do menu "Exemplos" um a um e salvar/excluir trechos com a interface: só cobertos pelos testes de armazenamento.
- Cenários que dependem de internet (esm.sh) foram testados com os pacotes `ms` e inexistente; React com os exemplos pesados não foi percorrido.
- Teclado: ativar abas e interruptores do painel de propriedades com Enter/Espaço não foi testado (`.click()` programático não os acionava; só cliques reais pelo CDP).

## Medições

- Laço infinito: 145 a 146 quadros por segundo e avaliação em 1 ms na página durante o laço.
- Inundação de 100 mil logs: avaliação em 83 a 353 ms antes e 1 ms depois da correção.
- Inundação infinita: tempo esgotado em 20 s antes; 1 a 44 ms depois, cerca de 820 mensagens por segundo recebidas.
- Memória livre antes dos testes: 898 a 910 MB.
