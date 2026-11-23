# F6 · GLYPHOS: catálogo, busca, integridade dos desenhos e expansão

Status: **concluída** (23/11/2026, 05:50 a 09:20, com duas interrupções: a queda do vite da 3110 às 06:45 e o reinício do Windows às 08:34).

## Escopo e método

- Projeto: `C:\Users\4Selet\www\GLYPHOS` (main, base `e50bcc8`), app em `http://localhost:3110` (vite dev). Portas: CDP 9306. Temporários em `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F6\`; evidências leves em [F6/](F6/).
- Fora do escopo: playground, exportações, coleções, favoritos e backup (F7); responsividade e acessibilidade (F10); textos (F11); desempenho medido (F14).
- Comandos: `npm run catalog:validate`, `catalog:stats`, `catalog:index` (4 vezes, sou o dono), `catalog:sheet -- --html` (folhas fotografadas pelo meu Chrome na 9306), `npm test`, `npm run typecheck`, `npm run check:deps`, `npm run test:e2e -- http://localhost:3110` e `npm run build`.
- Roteiros próprios (Temp/F6): `search-bench.ts` (77 consultas com resultado esperado, sobre o índice real; cópia em [F6/search-bench.ts](F6/search-bench.ts)), `ui.mjs`, `ui2.mjs`, `ui4.mjs` (interface no Chrome headless), `ui3.mjs` (fragmentos carregados por vista), `integrity.ts` (métricas de desenho), `expansion.ts` e `shardload.ts` (dados sintéticos de 10 e 20 mil itens, sem tocar o catálogo), `validate-scale.ts` (validação com o conjunto dobrado).
- Ambiente: memória livre entre 300 e 1.080 MB (outros agentes rodavam `npm install` e varreduras); os tempos medidos sob pressão estão marcados.

## Diário resumido

- 05:50 `catalog:validate`: 6.394 ícones, 0 erros, 5 avisos. Bench de busca antes da correção: top1 68%, top3 81%, top10 90%.
- 06:20 correção F6-01 (motor de busca e dois metadados), teste novo, `catalog:index`; bench: top1 82%, top3 90%, top10 97%.
- 06:40 a 06:47 o vite dev da 3110 caiu durante o primeiro roteiro de interface (conexão recusada, causa não determinada; memória baixa). Encerrei pelo PID o Chrome e o node do roteiro e reiniciei o servidor na mesma porta (`npx vite dev --port 3110 --strictPort`).
- 06:51 roteiro de interface completo; achado F6-02 corrigido e confirmado.
- 08:34 o Windows reiniciou; o orquestrador religou a 3110 e rodou `catalog:index`. 08:42 retomada: alterações em disco intactas, bench repetido com os mesmos números.
- 08:45 a 09:20 expansão, folhas de contato, F6-03, regressão completa (`test`, `typecheck`, `check:deps`, `validate`, e2e 16/16, `build`).

## Testes

| Cenário | Esperado | Obtido | Status | Evidência |
| --- | --- | --- | --- | --- |
| `catalog:validate` | 0 erros | 6.394 ícones, 0 erros, 5 avisos (wifi-low pequeno, coins-3d longo, "Enviar arquivo" repetido, 2 sobreposições) | Aprovado | saída do comando |
| Bench de busca, 77 consultas (pt, en, sinônimos, plural, sem acento, erro de digitação, relacionados, prefixo) | intenção no topo | antes: top1 68%, top3 81%, top10 90%; depois: top1 82%, top3 90%, top10 97% | Aprovado (com pendências F6-05 e F6-06) | [bench-antes](F6/bench-antes.txt), [bench-depois](F6/bench-depois.txt) |
| Por grupo, depois | | pt 20/20 top1; en 10/12; sinônimos 8/10; plural 4/8 top1 e 6/8 top3; sem acento 5/6 e 6/6 top3; erro de digitação 7/8; relacionados 7/10; prefixo 3/3 top3 | Parcial | bench-depois |
| Buscas sem resultado (zzzxq, qwertyuiop, xilofonezz) | 0 resultados, palavra listada como sem correspondência | 0, `unmatched` correto | Aprovado | bench |
| Interface: /icons carrega | grade desenhada, abas com totais | 6.394; abas Todos, Ícones 2.096, Animados 927, 3D 116, Marcas 3.255 | Aprovado | ui.log, shots/icons.png |
| Digitar "notificação" no campo | `?q=` na URL, Sino em 1º | `/icons?q=notifica%C3%A7%C3%A3o`, bell, bell-animated, bell-dot | Aprovado | ui.log |
| URLs `?q=` (lixeira, trash, carrinho de compras, home, excluir, segurança, calendr, configuracoes, bike, favorito) | intenção em 1º e campo preenchido | 10/10 (trash, trash, shopping-cart, house, trash, shield, calendar, settings, bicycle, heart) | Aprovado | ui.log |
| Ctrl K com "notificação" | Sino em 1º | Sino, Sino animado, Nova notificação | Aprovado | ui2.log |
| Estado vazio (zzzxq) | mensagem e saída | "Nenhum ícone para…", dica e "Ver todos os ícones" | Aprovado | shots/vazio.png |
| Busca parcial (casa zzzxq) | aviso de parcial | aviso exibido, house em 1º | Aprovado | ui.log |
| Combinação vazia (sino + Animais) | estado vazio de filtros com chips | vazio, chips "sino" / Animais / Limpar filtros | Aprovado | ui.log |
| Categoria, Animados + Duotone, Marcas + `style=solid` | filtro aplicado; estilo ignorado em Marcas | 113; 764 animados em Duotone; Marcas sem seletor de estilo e sem chip de estilo | Aprovado | ui.log |
| URL completa `?q=casa&category=home&style=solid&sort=name` | estado restaurado | campo, 3 chips, Sólido selecionado, 72 resultados | Aprovado | ui.log |
| URL com `?style=solid` desenha em Sólido | desenhos preenchidos | antes: 1 de 12 (desenhados em Contorno); depois: 16/16 em Sólido e 16/16 em Duotone | Reprovado → corrigido (F6-02) | [antes](F6/estilo-solido-antes.png), [depois](F6/estilo-solido-depois.png) |
| Animados + Sólido | estado vazio que explique | antes: dica genérica de "silhueta fechada"; depois: "Os ícones animados existem só em Contorno e Duotone." | Reprovado → corrigido (F6-03) | ui4.log |
| Parâmetros inválidos (`category`, `style`, `sort`, `kind` inexistentes, `page=999`) | ignorados sem erro | ignorados, última página mostrada | Aprovado | ui.log |
| Páginas /categories/brands, /categories/animals, /icons/bell, bell-animated, house-3d, github-logo | h1 e desenhos sem erro no console | todas sem erro (github-logo teve ERR_INSUFFICIENT_RESOURCES do Chrome na 1ª rodada sob pressão; 0 erros na repetição) | Aprovado | ui.log, ui2.log |
| /icons/nao-existe | 404 | "Página não encontrada" | Aprovado | ui.log |
| Integridade: animados contra a base | mesmo desenho | 927/927 com base e sobreposição ≥ 0,85 | Aprovado | integrity.txt |
| Integridade: métricas de grid, centro, pontos, cantos | regras de ADDING_ICONS | desvios conferidos na folha: todos intencionais (chevrons e setas pequenos, sinais alinhados embaixo, alto-falante à esquerda) | Aprovado | [integrity.txt](F6/integrity.txt), [folha-geometria](F6/folha-geometria.png) |
| Sólido e Duotone mantêm a identidade (30 populares + 20 de risco) | silhueta reconhecível | todos reconhecíveis; recortes visíveis em teclado, calculadora, filme, prédio | Aprovado | [folha-solido-derivado](F6/folha-solido-derivado.png) |
| Regressão | tudo passa | `npm test` 122/122 (3 novos), `typecheck` ok, `check:deps` ok, `catalog:validate` 0 erros, `test:e2e` 16/16 na 3110, `build` ok (41 s) | Aprovado | test.txt, e2e.txt, build.txt |

## Achados

| Id | Projeto | Prioridade | Onde | Evidência | Situação |
| --- | --- | --- | --- | --- | --- |
| F6-01 | GLYPHOS | P2 | `src/catalog/search/engine.ts` (pontuação) | Variações com a palavra no nome venciam o desenho base que tem a palavra como sinônimo: "notificação" → Sino em 13º, "favorito" → Estrela em 13º, "home" → logos do Home Assistant antes da Casa, "excluir" → Lixeira em 12º, "segurança" → Escudo em 11º. Causa: nome 10 + bônus de prefixo 6 contra sinônimo 7; popularidade pesa só 0,4 | Corrigido |
| F6-02 | GLYPHOS | P2 | `src/features/exploration/Explorer.tsx` | Link compartilhado com `?style=solid` filtra os ícones que têm Sólido, mostra "Sólido" selecionado, mas desenha no estilo salvo de quem abre (Contorno). A grade usava só `settings.appearance` | Corrigido |
| F6-03 | GLYPHOS | P3 | `Explorer.tsx`, estado vazio | Na aba Animados, o Sólido sempre dá 0 (animados só têm Contorno e Duotone, docs/CATALOG.md), e a dica falava de "silhueta fechada" | Corrigido (mensagem); a opção Sólido continua no seletor |
| F6-04 | GLYPHOS | P3 | `Explorer.tsx`, `kindCounts` | Com `style=solid`, a aba Animados mostra 927 e a lista mostra 0: a contagem das abas ignora o estilo | Aberto: contar com o filtro de estilo ou esconder Sólido na aba Animados (decisão de interface) |
| F6-05 | GLYPHOS | P3 | metadados e léxico | "privacidade": 2 logos (Private Division, Private Internet Access) no topo pelo equivalente "private" do léxico; "animais": logo Animal Planet em 1º; "files": Bife ("filé" vira "file" sem acento) em 4º. Logos com palavras comuns aparecem em consultas genéricas (21 de 516 nomes populares têm uma marca no top 3, nenhuma em 1º) | Aberto: reduzir o peso das marcas quando a consulta não é o nome da marca, ou usar a aba Ícones por padrão (decisão de produto) |
| F6-06 | GLYPHOS | P4 | metadados | "dinheiro"/"money" trazem Carteira (sinônimo declarado) antes de Cédula; "pagamento" traz Sem contato antes de Cartão; "carinho" encontra Coração (palavra real, não erro de digitação) | Aceito: são escolhas editoriais plausíveis |
| F6-07 | GLYPHOS | P3 | `src/catalog/metadata/*.json` | 158 nomes em inglês são o slug cru ("Folder x", "Bell dot", "Check check"), fora do padrão "Shopping cart" de docs/CONVENTIONS.md; "Enviar arquivo" repete em `file-up` e `upload` (aviso do validador) | Aberto (texto: cabe à F11 ou a um lote editorial) |
| F6-08 | GLYPHOS | P3 | slugs | `share-2`, `globe-2`, `navigation-2`, `building-2` usam sufixo de versão, que docs/CATALOG.md proíbe ("nada de versão (-2)") | Aberto: renomear com `aliases` exige decisão (mudam URL e componente exportado) |
| F6-09 | GLYPHOS | P3 | `sports/chess-board` e `shapes/checkerboard` | Dois tabuleiros 4×4 quase iguais em categorias diferentes, sem `family`; o detector não pega porque a fase dos quadrados é invertida | Aberto: diferenciar ou relacionar (decisão editorial) |
| F6-10 | GLYPHOS | P3 | carregamento (fragmentos por categoria) | A 1ª página de /icons pede 21 fragmentos (1,5 MB, 247 KB gzip) para desenhar 48 células; "seta" pede `brands-s` (600 KB) por um logo; a 10 mil itens os fragmentos de categoria dobram (~250 KB cada) | Aberto: ver Medições e a recomendação de expansão |
| F6-11 | GLYPHOS | P4 | índice e manifesto | No primeiro uso da busca o navegador baixa o índice inteiro (1,26 MB) e o manifesto (1,37 MB) | Aberto: evolução (ver recomendação) |
| F6-12 | GLYPHOS | Observação | servidor 3110 | O vite dev caiu às 06:45 sob pressão de memória, sem log de erro | Registrado; reiniciado na mesma porta |

## Correções

| Id | Arquivos | Causa | Regressão |
| --- | --- | --- | --- |
| F6-01 | `src/catalog/search/engine.ts`: campo opcional `synonyms` no índice (sinônimos normalizados por `phraseKey`: sem acento, no singular, mantendo palavras vazias para "money in" não virar "money") e bônus de **sinônimo inteiro** (+10), aplicado como o maior entre ele e o bônus de prefixo do nome. Índices antigos, sem o campo, continuam funcionando. `src/catalog/metadata/interface.json` (`trash`, `trash-3d`, `trash-animated`: "excluir" de tag para sinônimo) e `security.json` (`shield`: "segurança"/"security" de tag para sinônimo; a contagem de palavras de busca não mudou). `tests/unit/search.test.ts`: suíte "sinônimo inteiro" (3 testes; o primeiro falha sem a correção). `docs/ARCHITECTURE.md`: fórmula da pontuação atualizada | Um sinônimo é outro nome do mesmo objeto (docs/CATALOG.md), mas pesava menos que a palavra no nome de uma variação | bench 68/81/90% → 82/90/97% (top1/top3/top10); `npm test` 122/122, incluindo "todo ícone é encontrado pelo próprio nome"; índice +55 KB (1.214 → 1.269 KB, gzip 360 KB); consulta média 0,15 a 0,29 ms |
| F6-02 | `src/features/exploration/Explorer.tsx`: quando a URL tem estilo (e o tipo tem estilos), a grade desenha nesse estilo; sem estilo na URL, vale a aparência salva, como antes | A grade lia só a aparência salva, e o filtro lia a URL | ui2: 16/16 preenchidos em `?style=solid` e `?style=duotone`; `/icons` sem estilo segue em Contorno; e2e 16/16 |
| F6-03 | `Explorer.tsx`: estado vazio com mensagem própria para Animados + Sólido | Dica genérica não explicava o caso | ui4 confirma o texto; `typecheck` ok |

`catalog:index` foi regenerado pela F6 depois das mudanças e o `build` passou. Nada no THOTH ou no Orthos UI foi alterado pela F6. Nenhuma regeneração pendente.

## Não validado

- Busca e grade no build de produção pelo navegador: os fluxos rodaram no vite dev (3110); o build foi gerado e medido pelos tamanhos dos chunks, mas não servido.
- Revisão visual das 2.096 folhas completas: revisei 70 ícones (30 populares, 20 de risco geométrico e 20 de risco no Sólido) e as métricas automáticas de todos. Animados, 3D e marcas só por métricas.
- Leitura com leitor de tela, teclado e larguras móveis (F10).
- Tempo de primeira carga e Lighthouse (F14). Os tempos de busca no Node foram medidos com a máquina sob pressão.

## Medições

**Busca (índice real, 6.394 itens):** 0,15 a 0,29 ms por consulta em média (77 consultas).

**Expansão com dados sintéticos** ([expansion.txt](F6/expansion.txt); cópias dos documentos reais com sufixo, então o vocabulário cresce menos que num catálogo real):

| Itens | Termos | Índice (gzip) | Manifesto (gzip) | Montar o índice | JSON.parse + createSearcher | Consulta média / pior | Digitação (por tecla) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 6.394 | 13.221 | 1.214 KB (354) | 1.335 KB (161) | 275 ms | 13 + 42 ms | 1,9 / 12,4 ms ("casa", 1ª consulta) | 0,36 ms |
| 10.000 | 14.676 | 2.101 KB (601) | 2.122 KB (261) | 237 ms | 8 + 46 ms | 1,0 / 4,6 ms ("ca") | 0,55 ms |
| 20.000 | 16.455 | 4.020 KB (1.112) | 4.276 KB (542) | 505 ms | 15 + 51 ms | 1,1 / 6,1 ms ("ca") | 0,72 ms |

**Validação:** `loadCatalog` 6,2 s; detector de duplicatas (O(n²) com pré-filtro por tamanho) 0,76 s para 3.023 desenhos e 1,94 s para 6.046 (a meta de linha + animados é 6.200). `catalog:index` 32 a 52 s com a máquina sob pressão, grava 10.650 arquivos em `public/svg` (~16,6 mil a 10 mil itens).

**Carregamento por vista** (navegador na 3110, tamanhos dos arquivos gerados):

| Vista | Fragmentos | Bytes (gzip) |
| --- | --- | --- |
| /icons, 1ª página | 21 categorias | 1.527 KB (247) + manifesto |
| /icons?kind=brand | 2 (`brands-0`, `brands-a`) | 388 KB (117) |
| /icons?q=home | 13 | 1.011 KB (169) + índice + manifesto |
| /icons?q=seta | 7 (inclui `brands-s`, 600 KB, por um logo) | 1.059 KB (253) |

Build de produção: `manifest` 1,37 MB e `search-index` 1,26 MB, em chunks separados.

**Conclusão sobre a meta de 10.000 itens.** O formato de dados e o motor de busca aguentam a meta com folga (menos de 1 ms por tecla a 20 mil itens; validação e índice lineares ou quase). O gargalo é de **transferência**, não de processamento:

1. Fragmentos por categoria (F6-10): a grade desenha cerca de 48 células, mas baixa o registro completo (metadados e desenho) de cada categoria tocada. A 10 mil itens, a 1ª página de /icons passaria de 3 MB brutos (~530 KB gzip). Recomendação, sem mudar contratos: um fragmento só de desenho (`slug → nós`) separado dos metadados, ou baldes de tamanho fixo (~100 ícones) em vez de categoria inteira. As marcas já são divididas por inicial, mas uma letra chega a 600 KB: dividir por duas letras ou por tamanho.
2. Índice e manifesto inteiros no primeiro uso (F6-11): cerca de 860 KB gzip a 10 mil itens. Recomendação: tirar do índice os documentos dos animados e dos 3D, que repetem os textos da base (hoje 1.043 de 6.394 entradas), e expandir o resultado para as variações na consulta; depois, se preciso, rodar o motor num Web Worker, como já previsto em DECISIONS/0004.
3. Estrutura editorial: as categorias maiores chegariam a 250 a 360 ícones (interface 359, setas 322), abaixo da paginação de 400 da página de categoria. A regra de dividir acima de "algumas centenas" (docs/CATALOG.md) deve ser revista na Fase 3 da expansão.
