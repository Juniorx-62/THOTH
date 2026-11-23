# F2 · THOTH: catálogo, controles, Kit HTML no app, busca e atalhos

Frente da auditoria integral de 23/11/2026. Projeto: THOTH (`C:\Users\4Selet\www\THOTH`), app em `http://localhost:3000` (vite dev já no ar). Sem commit.

## Diário (memória da frente)

- [x] Leitura das regras, do prompt e do RELATORIO.md.
- [x] Inventário pelos índices: `node scripts/check-catalog.mjs` → 82 componentes, 85 itens do Kit HTML, 66 animações, 56 telas, 6 exemplos; 3 guias (`src/catalog/guides.ts`). Ids sem duplicatas.
- [x] Vitrines: contagem exibida x índice (ver Testes). Tudo bate.
- [ ] Varredura de todas as páginas (1440, 768, 390): `scan.mjs` (retomável com `node scan.mjs "" resume`, saída `scan.jsonl`). 1440 com carga completa (pega hidratação), 768 e 390 por navegação no app (pushState + popstate) para caber na memória. Primeira tentativa travou com a máquina em ~330 MB livres (ERR_INSUFFICIENT_RESOURCES); retomada às 06:55 com tempo-limite por página.
- Scripts prontos na pasta temporária: `controls.mjs` (componentes na Área de testes; `MODE=anim` para animações), `interact.mjs` (busca, atalhos, favoritos, URLs, 404), `peek.mjs`.
- Processos meus: Chrome só durante os scripts (porta 9302). O vite da 9402 foi dispensado.
- Observado no log do vite: outro agente edita `src/styles/app.css` (HMR às 06:35-06:41).
- [ ] Controles e propriedades.
- [ ] Fidelidade do código.
- [ ] Kit HTML nas prévias (temas, movimento reduzido).
- [ ] Busca e atalhos, URLs diretas, voltar, 404.
- [ ] Favoritos.
- [ ] Acessibilidade interna (amostra).

## Escopo e método

**Bloqueio de ambiente (06:30):** o servidor da porta 3000 (pid 11156) entrega o HTML, mas o JavaScript do cliente não carrega: `/node_modules/.vite/deps/react.js?v=c877173c` e as demais dependências otimizadas respondem **504 (Outdated Optimize Dep)**, e `default-entry/client.tsx` falha ("Failed to fetch dynamically imported module"). Sem hidratação, nada interativo funciona num navegador novo. Causa provável: `node_modules/.vite/deps/_metadata.json` foi reescrito às 01:17 com `"optimized": {}` (outro processo vite no mesmo projeto, possivelmente o `npm run build` da execução noturna), e o servidor da 3000 ficou com a versão antiga em memória. Não é defeito do produto; o orquestrador precisa reiniciar o servidor da 3000 (as outras frentes de navegador do THOTH serão afetadas). Para não reiniciar o servidor de ninguém, a F2 subiu um vite próprio na porta auxiliar **9402**, com a mesma configuração e cache de dependências separado (`vite.f2.config.mjs` na pasta temporária, `cacheDir` em `...\F2\vite-cache`). **Resolvido às 08:34:** depois do reinício do Windows, o orquestrador religou o servidor da 3000 com um vite novo, que hidrata sem erros. O vite auxiliar da 9402 morreu no reboot e não foi recriado. As 135 primeiras páginas da varredura em 1440 px foram medidas na 9402 (mesmo código); todo o resto usa `http://localhost:3000`.

Ferramentas: Chrome headless (`C:\Program Files\Google\Chrome\Application\chrome.exe`) dirigido por CDP na porta 9302, com o cliente `scripts/lib/chrome.mjs` do THOTH e perfil temporário em `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F2\`. Scripts da frente na mesma pasta temporária.

## Testes

### Inventário e vitrines (1440 px, `inventory.mjs`)

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Índice do catálogo (`node scripts/check-catalog.mjs`) | em dia, sem erros | 82 componentes, 85 itens do Kit HTML, 66 animações, 56 telas, 6 exemplos; "Nenhum erro" | Aprovado | saída do comando |
| Guias (`src/catalog/guides.ts`) | 3 | 3, todos em `/guides` | Aprovado | inventory.json |
| Ids duplicados nos índices | nenhum | nenhum nas quatro áreas | Aprovado | contagem de `Set` |
| `/components`: links exibidos x índice | 82, sem faltas nem sobras | 82 links únicos, todos no índice; resumo "82 componentes"; soma das 28 categorias = 82 | Aprovado | inventory.json |
| `/kit` | 85 | 85 itens + 2 links de download (`orthos.css`, `orthos.js`); resumo "85 componentes"; 7 grupos somam 85 | Aprovado | inventory.json |
| `/animations` | 66 | 66; 11 categorias somam 66; motor: CSS 11 + Motion 55 = 66 | Aprovado | inventory.json |
| `/layouts` | 56 | 56 cartões, todos no índice | Aprovado | inventory.json |
| Contagens do menu lateral e do início | iguais aos índices | Componentes 82, Kit 85, Animações 66, Modelos 56; início: 82/85/66/56/3 guias | Aprovado | inventory.json |
| Console das listagens | sem erros | nenhum erro nem aviso relevante (só o aviso de preload de fonte do vite em dev) | Aprovado | inventory.json |

### Varredura de todas as páginas (`scan.mjs`, `scan.jsonl`)

299 páginas (7 listagens e páginas gerais, 82 componentes, 85 itens do Kit, 66 animações, 56 telas, 3 guias) × 3 larguras = 897 verificações. Em cada uma: erros e avisos do console, exceções, respostas HTTP ≥ 400, requisições com falha, overflow horizontal (`scrollWidth > clientWidth`, com o elemento culpado), página de "não encontrado" e prévia vazia (elementos com tamanho dentro de `[data-preview-frame]` ou do iframe do Kit). 1440 px com carga completa (SSR + hidratação); 768 e 390 px por navegação no app.

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Erros de console, exceções e hidratação (1440, carga completa) | nenhum | 0 em 299 páginas | Aprovado | scan.jsonl |
| Erros de console e exceções (768 e 390, navegação no app) | nenhum | 0 em 598 verificações | Aprovado | scan.jsonl |
| Respostas HTTP ≥ 400 | nenhuma | 0 | Aprovado | scan.jsonl |
| Requisições com falha | nenhuma real | só `net::ERR_ABORTED` de requisições em curso canceladas pela troca de página (169, sem URL) e 3 `ERR_INSUFFICIENT_RESOURCES` quando a máquina ficou sem memória (repetidas com sucesso) | Aprovado (ruído de ambiente) | scan.log |
| Avisos relevantes | nenhum | só o aviso de `icon.svg` do manifesto no servidor auxiliar 9402 com a máquina sem recursos; não se repetiu na 3000 | Aprovado | scan.jsonl |
| Overflow horizontal em 1440, 768 e 390 | nenhum | 0 páginas com `scrollWidth > clientWidth` | Aprovado | scan.jsonl |
| "Não encontrado" indevido | nenhum | 3 falsos positivos do detector (o texto da própria demo fala de 404: `/kit/result`, `/layouts/error-pages`, `/layouts/not-found-pages`) | Aprovado | h1 conferido |
| Prévia vazia (componentes, animações, Kit) | nenhuma | nenhuma prévia com 0 elementos visíveis; Kit e telas reconferidos em `kit.mjs` e `recheck.mjs` | Aprovado | scan.jsonl |

### Busca, atalhos, URLs e favoritos (`interact.mjs`, 1440 px, teclado real via CDP `Input.dispatchKeyEvent`)

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Ctrl+K abre a busca com foco no campo; Ctrl+K de novo fecha | abre / fecha | abre com foco em "Buscar"; fecha | Aprovado | interact.log |
| "/" abre; Esc fecha | abre / fecha | conforme | Aprovado | interact.log |
| Busca vazia | Recentes, Ir para, Ações | Ir para e Ações listados | Aprovado | interact.log |
| Sem acento, maiúsculas, nome em inglês ("botao", "BOTÃO", "Button") | Botão em 1º | Botão em 1º nos três | Aprovado | interact.json |
| Termo sem resultado ("xyzqwe") | mensagem de vazio | "Nada encontrado para …" com sugestão | Aprovado | interact.log |
| Relevância entre áreas ("configuracoes", "rodape", "entrada") | o nome exato aparece primeiro | antes da correção: a página Configurações e a tela Rodapés ficavam atrás de componentes que só citam o termo (grupos em ordem fixa: componentes antes de páginas e telas) | Reprovado → corrigido (F2-03) | interact.log |
| Comando sem acento ("referencia") | "Adicionar uma referência em Inspirações" | antes da correção: não aparecia (filtro dos comandos sem normalizar acento) | Reprovado → corrigido (F2-03) | interact.log |
| ↓ ↑ Enter na busca | muda o ativo e abre | "tabela": ↓ ativa o 2º, Enter abre `/components/data-table` | Aprovado | interact.log |
| Sequências g d/f/c/k/a/l/u/p/e/s/i/, | vão para a área | as 12 corretas (g p → `/playground/button`) | Aprovado | interact.log |
| j/k nas páginas de item (componentes, Kit, animações, telas) | próximo / anterior | conforme nas quatro áreas | Aprovado | interact.log |
| Digitar "gc tjkf/[?" no campo da listagem | texto entra, nada dispara | valor igual ao digitado, sem navegar, tema igual, busca fechada | Aprovado | interact.log |
| Digitar "tjk" no controle de texto da Área de testes | nada dispara | tema e URL iguais | Aprovado | interact.log |
| t alterna o tema; [ recolhe o menu | muda e volta | dark→light→dark; 248→60→248 px | Aprovado | interact.log |
| Atalhos do navegador (Ctrl+F/L/T/R/D/J, Ctrl+Shift+T, Alt+←, F5) | o app não chama preventDefault | nenhum bloqueado; Ctrl+Shift+K não abre a busca | Aprovado | interact.log |
| Busca da listagem na URL; URL direta `/components?q=tabela&category=tables`; atualizar | estado restaurado | `?q=` gravado; campo "tabela" e "2 de 82 componentes" antes e depois de recarregar | Aprovado | interact.log |
| Voltar e avançar a partir de listagem filtrada | filtro preservado | `/animations?category=text` → peça → voltar (9 de 66) → avançar | Aprovado | interact.log |
| Favorito com a tecla f, persistência e `/favorites` | marca, persiste, lista | false→true→true após recarregar; listado em /favorites | Aprovado | interact.log |
| Desmarcar pelo botão e recarregar | some | false após recarregar; some de /favorites | Aprovado | interact.log |
| Estrela no cartão do Kit | marca e persiste | true → true após recarregar; contador "Favoritos 1" | Aprovado | interact.log |
| Rotas inexistentes (`/components/nao-existe`, `/kit/…`, `/animations/…`, `/layouts/…`, `/guides/…`, `/playground/…`, `/rota/inexistente`) e por navegação interna | HTTP 404 e página "não encontrada" com saída | HTTP 404 e mensagem "Página não encontrada" com link para o Início, mas **sem h1** (título em h3) e com o título genérico da aba | Parcial → h1 corrigido (F2-01) | interact.log |

Reteste depois das correções (`interact2.mjs`): "configuracoes" → página Configurações em 1º; "rodape" → tela Rodapés em 1º; "referencia" → Inspirações em 1º e o comando "Adicionar uma referência em Inspirações" listado; "botao", "Button", "tabela", "grafico" inalterados. `?` abre "Atalhos de teclado" (é um `<dialog>` nativo; a falha do primeiro roteiro era do seletor) e Esc fecha. 404 direto, 404 por navegação interna, em 390 e 768 px: h1 "Página não encontrada", sem overflow, sem erros. **Aprovado.**

### Controles e propriedades dos componentes (`controls.mjs`, Área de testes, 1440 px)

Todos os 82 componentes. Para cada controle do painel Propriedades: muda o valor pela interface (clique real no interruptor, na lista, na aba ou no círculo de cor; texto digitado; deslizante movido meia faixa), espera 0,9 s, compara o HTML da prévia, o código e a URL com o estado anterior e volta ao padrão pelo botão "Voltar ao padrão".

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Controles encontrados e acionados | todos | 431 controles em 80 componentes; os 431 acionados. `banner-queue` e `guided-tour` não têm controles (só variações) | Aprovado | controls.jsonl |
| A prévia muda ao mudar o controle | muda | 350 de 431 mudam a prévia na hora | Aprovado | controls.jsonl |
| Os 81 que não mudam a prévia parada | justificados | triados um a um: (a) conteúdo de camada fechada — diálogo, painel lateral, balão, dica, menu, aviso rápido, calendário do seletor de data, central de notificações (38); (b) comportamento sem efeito visual parado — passo e máximo de campos numéricos, validação, atraso, intervalo, salvar ao sair, várias abertas, abrir ao passar o mouse (27); (c) controle condicional documentado na própria descrição — `max` só com "Grupo", "Só ícones" só no conteúdo Visualização, `preset`/`rows` só em "Modelos prontos", `minuteStep` só com horário, `separator` "auto" = "plus" fora do Mac, espessura 6 px = padrão do tamanho, barra de rolagem "ao rolar" = "mouse em cima" em repouso, cor inicial com texto inválido ignorada (12); (d) `globe`: os 5 controles mudam o desenho do `canvas` (o HTML não muda); conferido visualmente na prévia (4). Em todos eles a URL e, na maioria, o código acompanham | Aprovado | controls.log |
| Combobox: "Texto de exemplo" | efeito visível ou explicação | sem efeito visível no estado padrão (há uma opção escolhida, e o campo mostra o nome dela); sem descrição | Reprovado → corrigido (F2-04) | select/definition.tsx |
| "Voltar ao padrão" | restaura | restaurou em todos (cada controle partiu do padrão) | Aprovado | controls.jsonl |
| Console durante as 431 trocas | sem erros | 0 erros | Aprovado | controls.jsonl |

### Controles das animações (`MODE=anim controls.mjs`, painel Ajustes)

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Cada ajuste muda o código copiado (contrato de `AnimationDefinition.settings`) | todos | 66 animações, 275 ajustes acionados; 274 mudam o código exibido. O único que não muda o arquivo visível é `text-shimmer` → "Texto": a animação é CSS, e o texto vai para o HTML de exemplo (`html: (p) => <p class="text-shimmer">…`), não para o `.css` exibido | Aprovado | anim-controls.jsonl |
| A demonstração acompanha | muda | 143 mudanças visíveis no HTML; as demais mudam só tempo, curva ou atraso (o DOM parado é o mesmo); demos contínuas comparadas pela estrutura | Aprovado | anim.log |
| Console | sem erros | 0 | Aprovado | anim-controls.jsonl |

### Kit HTML no THOTH (`kit.mjs`; prévia isolada em iframe `srcdoc`)

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Os 85 itens renderizam e iniciam o Orthos | conteúdo visível, `window.Orthos` | 85 de 85 com conteúdo (o `button` falhou só na primeira carga do roteiro e foi conferido na varredura: 13 elementos nas três larguras); `Orthos` presente em todos | Aprovado | kit.jsonl, scan.jsonl |
| Tema claro e escuro (tecla t) | o iframe acompanha sem recarregar | `data-theme` dark→light e cor de fundo do corpo muda nos 84 medidos | Aprovado | kit.jsonl |
| Movimento reduzido (`prefers-reduced-motion: reduce` emulado) | animações infinitas param | 13 itens têm animação infinita; com movimento reduzido todos caem a 0 (`badge`, `dirty`, `progress`, `logo-loader`, `banners`, `orbit`, `wait-long`, `sync`, `text-shimmer`, `marquee`, `marquee3d`, `retro-grid`, `aurora`); a mídia é vista dentro do iframe nos 85 | Aprovado | kit.jsonl |
| Overflow dentro do iframe | nenhum | 0 | Aprovado | kit.jsonl |
| Erros e HTTP ≥ 400 | nenhum | 0 | Aprovado | kit.jsonl |

### Prévias dos modelos de tela e reconferências (`recheck.mjs`)

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| 56 modelos de tela: a tela aparece no `LayoutFrame` | conteúdo visível | 56 de 56 com conteúdo, sem erros e sem overflow | Aprovado | recheck.json |
| 8 páginas que tiveram carga incompleta na varredura (`switch`, `status-badge`, 6 do Kit) | conteúdo visível | 8 de 8 com prévia e sem erros | Aprovado | recheck.json |

### Fidelidade do código (`fidelity.mjs`)

Amostra de 28 componentes (botão, lista de opções, abas, diálogo, tabela de dados, seletor de data, deslizante, acordeão, aviso rápido, combobox, kanban, gráfico de linha, código de verificação, árvore, carrossel, paleta de comandos, etapas, etiquetas, seletor de cor, globo, avaliação, senha, roda, painel lateral, balão, anel de progresso, linha do tempo, área de soltar). Na aba React, abre o arquivo de entrada (`<NomeNoCódigo>.tsx`) e compara linha a linha com o arquivo em `src/catalog/components` (ignorando linhas de import, que a exportação reescreve); depois clica "Copiar arquivos" e lê a área de transferência.

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Arquivo exibido = arquivo-fonte que roda na prévia | idêntico fora dos imports | 28 de 28 com 0 linhas faltando; as "linhas a mais" são só os números da calha | Aprovado | fidelity.log |
| Texto copiado contém o arquivo-fonte inteiro | idêntico fora dos imports | 28 de 28 com 0 linhas faltando | Aprovado | fidelity.log |
| `files` existem e cobrem os imports | sim | validado por `check-catalog` (Nenhum erro) | Aprovado | saída do comando |
| Descrição x comportamento (amostra de afirmações numéricas) | coerentes | Botão: "seis estilos, cinco tamanhos" = 6 variantes e 5 tamanhos no código (o painel expõe 4 tamanhos: `icon-sm` fica de fora, P4); Interruptor 3 tamanhos; Selo de status 6 cores e 3 estilos; Cartão 5 estilos + duas camadas; Indicador de carregamento 4 estilos; Esqueleto 4 modelos: todos conferem | Aprovado | definições |
