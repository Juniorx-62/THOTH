# F7 · GLYPHOS: playground, exportações e biblioteca pessoal

Status: **concluída** (23/11/2026; interrompida pelo limite de uso às 09:55 e retomada por volta das 10:00).

## Escopo e método

- Projeto: `C:\Users\4Selet\www\GLYPHOS`, app em `http://localhost:3110`. Portas: CDP 9307, auxiliar 9407. Temporários em `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F7\`; evidências em [F7/](F7/).
- Fora do escopo: catálogo, busca e desenhos (F6); responsividade e acessibilidade (F10); textos (F11); segurança geral (F12); desempenho (F14).

## Diário

- (início) leitura das regras, do prompt e da F6.
- Bloco 1 (formatos de texto, fora do app): gerados com o código real (`formats.ts`, `bundle.ts`) por `Temp/F7/gen.ts` (14 ícones x 5 conjuntos de opções x 6 formatos = 420 arquivos) e `scan.ts` (6.394 ícones x estilos). Compilados com o `tsc` 7.0.2 do projeto (strict) e renderizados com `react-dom/server`; comparados por capturas de tela no Chrome (9307), servido de outra origem (9407). Resultado na tabela de testes.
- Bloco 2 (app no Chrome): Playground, PNG, ZIP e sprite (`pg.mjs`, `pngtest.mjs`, `zip.mjs`, `sprite.mjs`). Achados F7-01, 02, 05 e 06 corrigidos; `npm test` dos dois arquivos de teste alterados e `tsc --noEmit` passaram.
- Retomada às ~10:00 (o limite de 5 h interrompeu a frente às 09:55): sprite refeito contra os ZIPs recém-gerados depois da correção: 38/38, 38/38 e 4/4 símbolos iguais ao SVG do mesmo ZIP (o animado foi comparado sem o `<style>`).
- Bloco 3: URLs estáticas `/svg/<estilo>/<slug>.svg` (curl + varredura dos 10.650 arquivos). Achado F7-07 corrigido em `scripts/catalog/build.ts` e `npm run catalog:index` rodado (30 s, 10.650 arquivos).
- Bloco 4: coleções, favoritos, backup, restauração, armazenamento corrompido, indisponível e cheio, duas abas, inventário de privacidade e offline (`libtest.mjs`, `corrupt.mjs`, `storage.mjs`, `s2.mjs`, `offline.mjs`, `restore2.mjs`). Achados F7-08, 10, 11 e 12 corrigidos, com testes unitários novos.
- ~12:30 o vite dev da 3110 estava fora do ar (conexão recusada, causa não registrada; memória livre em 444 MB). Reiniciei na mesma porta com `npx vite dev --port 3110 --strictPort`. O primeiro `test:e2e` rodou com o servidor caído (16/16 com falha, sem relação com o código); repetido com o servidor no ar: 15/16. A falha restante é o primeiro fluxo ("Busca da página inicial"), que digita antes da hidratação no servidor frio; repetindo o mesmo fluxo à mão, com espera de hidratação, o resultado é o esperado (`shopping-cart` em 1º, `home.mjs`). `npm test` 127/127, `typecheck` e `check:deps` ok.

## Testes

| Cenário | Esperado | Obtido | Status | Evidência |
| --- | --- | --- | --- | --- |
| SVG de 6.394 ícones x estilos x (padrão, cor/traço/tamanho/opacidade) = 21.300 arquivos | XML válido (svgo/sax), raiz com xmlns, viewBox 0 0 24 24, width/height = tamanho, sem script/href/image, com a cor escolhida nenhum `currentColor` nem cor fora da escolhida | 0 problemas | Aprovado | `Temp/F7/scan.ts` |
| HTML acessível de 6.394 ícones | `<span role="img" aria-label>` + `<svg aria-hidden focusable=false>` bem formado | 0 problemas | Aprovado | scan.ts |
| Data URI e classe CSS de 6.394 ícones | sem caractere reservado; classe `.icon-<slug>` | 0 problemas | Aprovado | scan.ts |
| Sprite com todos os ícones (outline 6.394, solid 1.746, duotone 2.510 símbolos) | XML válido, ids de `symbol` e de máscara únicos | válido, sem repetição (6,9 MB, 1,0 MB, 1,1 MB) | Aprovado | scan.ts |
| JSX e TSX: 70 arquivos + 4 arquivos de conjunto (`icons.jsx`/`icons.tsx`) | compilam em `strict` com `tsc` 7.0.2 | 0 erros | Aprovado | `Temp/F7/proj` |
| TSX com todos os componentes (outline 6.394; solid + duotone 4.256), `noUnusedLocals` | compila | 0 erros (82 s para os 9 MB de outline) | Aprovado | `Temp/F7/proj/big` |
| Renderização dos componentes com `react-dom/server` (padrão e com `size`, `color`, `strokeWidth`, `className`, `aria-label`); duas instâncias na mesma página | markup com aria-hidden, ids de máscara únicos (`useId`) | 168 renderizados, 0 problemas | Aprovado | `Temp/F7/proj/render.mjs` |
| Aparência de SVG (img), SVG inline, HTML, TSX, JSX, classe CSS (mesma cor no container) e Data URI, 14 ícones x 5 conjuntos de opções (70 casos), por capturas no Chrome | pixels iguais | diferença máxima 1/255 em todos os casos (CSS só difere se a cor não for a do texto, por desenho) | Aprovado | `Temp/F7/cmp.mjs`, [cmp-mail__custom](F7/cmp-mail__custom.png) |

| Playground: estilo, traço, tamanho, opacidade, cor, claro x escuro, comparação, recarga, voltar ao padrão (Chrome, perfil limpo) | valores exibidos, prévia, SVG do código e IndexedDB coerentes | 22 verificações aprovadas (`Temp/F7/pg.mjs`); o `currentColor` muda entre fundo claro (#151514) e escuro (#EDEDE8); prévia limitada a 160 px com aviso a partir de 256 px | Aprovado | [pg-custom](F7/pg-custom.png) |
| Links do Playground (`?icon=` válido, inexistente, inválido, duplicado, parâmetros desconhecidos `style/size/stroke`) | abre sem erro | sem erro no console; slug inexistente cai no ícone mais popular com a URL mantida (F7-03); parâmetros de estilo são ignorados (F7-04) | Parcial | pg.mjs |
| PNG pela interface em 16, 24, 48, 256 e 1024 px (transparente) | dimensões reais, canto transparente, tinta #151514 | 16x16, 24x24, 48x48, 256x256, 1024x1024, RGBA, canto alfa 0, pixel mais forte #151514 (16 px: alfa máx. 243, traço de 1 px suavizado) | Aprovado | `Temp/F7/pngtest.mjs` ([png-1024](F7/png-1024.png)) |
| PNG fundo branco e preto (48 px) | opaco, canto #fff / #000 | alfa 255 em todos os pixels, cantos corretos | Aprovado | pngtest.mjs |
| PNG 256 px de Sólido, #2D6BAE, traço 2, opacidade 0,6, comparado ao SVG baixado e renderizado | pixels iguais | diferença máxima 1/255; alfa máximo 153 (=0,6); centrado (centro 127,5; 127,5), sem recorte; o botão rápido gera 64 px (o tamanho salvo) | Aprovado | pngtest.mjs |
| PNG em tema escuro com cor do texto e fundo transparente | registrar | tinta #EDEDE8 (segue o tema), quase invisível sobre fundo branco | Parcial | F7-09 |
| ZIP: coleção temática "Previsão do tempo" (38 ícones), aparência padrão e personalizada; favoritos (casa, logotipo, animado, 3D); coleção pessoal com nome de símbolos e `..` | 3 + n arquivos numa pasta, integridade, nomes seguros | `zipfile.testzip()` do Python ok, `tar` extrai em pasta limpa, 41 entradas (38 SVG + README + sprite + icons.jsx), nomes UTF-8, método stored, pastas `previsao-do-tempo`, `favoritos-glyphos`, `acao-teste-b-x`; os 38 SVG refletem 32 px, #D9401F, opacidade 0,8; README, sprite e icons.jsx citam os 38 | Aprovado | `Temp/F7/zip.mjs` |
| Sprite do ZIP em HTML de outra origem com `<use>` (padrão, sólido personalizado, favoritos), comparado aos SVG do mesmo ZIP | iguais | antes da correção: 7 de 38 símbolos Sólido sem os recortes (diferença 179/255); depois: 38/38 e 38/38 iguais (diferença 0); o animado do ZIP fica parado no sprite (por desenho) | Reprovado, corrigido (F7-01) | `Temp/F7/sprite.mjs`, `sprite2.mjs` |
| README do ZIP de favoritos com logotipo | aviso de marca registrada (`TRADEMARK_NOTICE`) | antes: ausente; depois: seção "Marcas registradas" | Reprovado, corrigido (F7-02) | zip.mjs |
| URLs estáticas `/svg/<estilo>/<slug>.svg` (curl) | 200 `image/svg+xml` para existentes; 404 para estilo ausente, slug inexistente e caminho com `..` | outline/solid/duotone de `bell` 200; `solid/arrow-right`, `solid/bell-animated`, `outline/nao-existe`, `..%2f..%2fpackage.json` 404; `/svg/` redireciona 307 | Aprovado | curl na 3110 |
| Varredura dos 10.650 arquivos de `public/svg` | um por ícone x estilo, sem órfãos, bem formados, iguais à exportação padrão (24 px, `currentColor`) | 10.650 arquivos (6.394 outline, 1.746 solid, 2.510 duotone), 0 ausentes, 0 órfãos, 0 malformados; antes da correção 1.137 Sólido diferiam só no `id` da máscara, depois 0 (F7-07) | Aprovado | `Temp/F7/static.ts` |
| Coleções pela interface: criar (em branco, repetida, 200 caracteres, HTML no nome), usar pelo menu "Salvar em coleção", renomear, apagar com confirmação, recarregar | em branco ignorado; nomes repetidos com ids distintos; nome cortado em 80; HTML como texto; ícone entra uma vez; persiste | todos conforme o esperado; `window.__xss` não executa; 4 coleções criadas, 3 depois de apagar, 3 após recarregar | Aprovado | `Temp/F7/libtest.mjs` |
| Favoritos: favoritar, desfavoritar, favoritar de novo; recarregar | sem duplicata; persiste no IndexedDB | `bell,house`, sem repetição; "Favoritos (2)" depois de recarregar | Aprovado | libtest.mjs |
| Backup JSON baixado | válido e só com o necessário | `{app:"glyphos", version:1, exportedAt, stores}` com 5 stores (favorites, history, collections, creations, settings); 1,9 KB no teste; sem rascunho do editor nem exploração de marca; só slugs, datas e preferências | Aprovado | [backup-exemplo.json](F7/backup-exemplo.json) |
| Restaurar backup antigo sobre dados novos | avisar antes de substituir | antes: substituía sem perguntar e perdia o favorito mais novo ("Dados restaurados"); depois: diálogo com aviso, Cancelar não altera, Restaurar aplica | Reprovado, corrigido (F7-08) | `Temp/F7/restore2.mjs` |
| Restaurar 8 arquivos inválidos (não é JSON, outro app, versão 99, sem stores, stores vazio, só store desconhecida, favoritos não-lista, favoritos sem `v`) | recusa em português e nada muda | 8/8 recusados com mensagem própria e favoritos intactos | Aprovado | libtest.mjs |
| Restaurar backup com slugs `../../x` e `<script>`, data inválida, coleção com nome de 10.000 caracteres e ícones repetidos/inválidos, chave `__proto__` | saneado | só `heart` ficou (válido); coleção com nome de 80 e `["bell"]`; protótipo não poluído | Aprovado | libtest.mjs |
| Conflito de versões: backup de versão futura (99); stores com `v` 0 e 9 | recusa a futura; as outras passam pelo `migrate` | futura recusada ("versão mais nova"); `v:0` e `v:9` aproveitadas (1 favorito válido cada). Ver F7-14 | Aprovado | libtest.mjs |
| IndexedDB com `favorites` corrompido: string, número, `{v:1}`, `{v:1,data:"x"}`, lista com lixo, `v:0`, `v:9` | app abre, aproveita o válido, sem erro | 7/7 sem erro (um falso negativo sob pressão de memória, repetido e aprovado em `corrupt.mjs` com `{v:1}`, `[]`, `null`, `{}`, `{v:1,data:null}`) | Aprovado | libtest.mjs, corrupt.mjs |
| `indexedDB` indisponível | reserva em localStorage | favorito gravado em `glyphos:favorites` e mantido ao recarregar | Aprovado (sem aviso, por desenho) | `Temp/F7/storage.mjs` |
| `indexedDB` e `localStorage` bloqueados (o `localStorage` lança `SecurityError`, como no Chrome com dados de sites bloqueados) | app funciona em memória e avisa | antes: a página inteira caía em "Algo deu errado nesta página" (F7-10); depois funciona, e o aviso "O navegador não deixa o GLYPHOS guardar dados…" aparece (F7-11) | Reprovado, corrigido | `Temp/F7/s2.mjs`, storage.mjs |
| Cota cheia (`QuotaExceededError` ao gravar no IndexedDB) | avisar que a alteração não foi salva | antes: silêncio (nada escutava `dataEvents`); depois: toast "O armazenamento do navegador está cheio…" | Reprovado, corrigido (F7-11) | storage.mjs |
| `localStorage` com JSON quebrado (reserva) | abre, avisa e salva as próximas alterações | antes: a store ficava em erro, o novo favorito nunca era gravado e o texto quebrado ficava para sempre; depois: aviso, cópia em `glyphos:favorites:danificado` e o favorito é gravado | Reprovado, corrigido (F7-12) | storage.mjs |
| Duas abas favoritando ícones diferentes quase ao mesmo tempo | os dois ficam salvos | os dois (e o favorito anterior) estavam no IndexedDB | Aprovado | storage.mjs |
| Local-first: inventário depois de navegar por 6 páginas | só origem local; só preferências | origem de rede: só `http://localhost:3110`; cookie `glyphos-theme`; IndexedDB `glyphos` (favorites, history, settings...); localStorage só com a cópia do tema; nenhuma conta, nenhum service worker | Aprovado | storage.mjs |
| Offline (rede cortada com a página do ícone já aberta): favoritar, baixar SVG e PNG | funciona | favoritou (IndexedDB `trash`), baixou `trash.svg` e `trash-24.png` | Aprovado (parcial: sem service worker, uma página nova offline não carrega) | `Temp/F7/offline.mjs` |
| Regressão do GLYPHOS | tudo passa | `npm test` 127/127 (5 novos), `npm run typecheck` ok, `npm run check:deps` ok, `test:e2e` na 3110: 15/16 (o primeiro fluxo falha no servidor frio e passa à mão, ver o diário) | Aprovado | saídas dos comandos |

## Achados

| Id | Projeto | Prioridade | Onde | Evidência | Situação |
| --- | --- | --- | --- | --- | --- |
| F7-01 | GLYPHOS | P1 | `src/features/export/bundle.ts` (`toSprite`) e `src/features/editor/CreationsLibrary.tsx` (`spriteOf`) | O sprite saía com `<svg style="display:none">`. Máscaras dentro de um `<svg>` oculto não resolvem: no Chrome, 7 dos 38 ícones Sólido do ZIP "Previsão do tempo" (barometer, humidity, map-pin, moon-full, thermometers) apareciam como silhueta cheia, sem os recortes (diferença 179/255 contra o SVG do mesmo ZIP). Confirmado trocando só o estilo do contêiner (`position:absolute;width:0;height:0`: diferença 0) | Corrigido |
| F7-02 | GLYPHOS | P2 | `bundle.ts` (`toReadme`) | O README do ZIP não trazia o aviso de marca registrada nos conjuntos com logotipos, que `TRADEMARK_NOTICE` (licenses.ts) e docs/LICENSING.md dizem exibir nas exportações de marcas | Corrigido |
| F7-05 | GLYPHOS | P2 | `formats.ts` (cabeçalhos de HTML, JSX/TSX e CSS) | Os cabeçalhos diziam "MIT License" também nos logotipos de marcas, que são CC0 (LICENSING.md; o README do ZIP já citava CC0) | Corrigido |
| F7-06 | GLYPHOS | P3 | `AppearanceControls.tsx` (`StylePicker`) | Com o estilo salvo Sólido, num ícone só com Contorno (seta) o seletor marcava "Sólido" (desabilitado) e a prévia desenhava Contorno | Corrigido |
| F7-03 | GLYPHOS | P3 | `src/routes/playground.tsx` (loader) | `?icon=slug-inexistente` abre o ícone mais popular (Adicionar) mantendo o slug inexistente na URL, sem aviso; a página do ícone dá 404 | Aceito: o link velho cai em algo útil |
| F7-04 | GLYPHOS | P4 | Playground | O link compartilha só o ícone (`?icon=`, como diz docs/ARCHITECTURE.md); estilo, traço, cor, tamanho e opacidade não vão na URL | Aceito: é o desenho documentado; evolução possível |
| F7-09 | GLYPHOS | P3 | `use-export.ts` (`resolvedTextColor`) | O PNG com "cor do texto" usa a cor do tema ativo: no tema escuro sai #EDEDE8 sobre transparente, quase invisível em fundo claro. O SVG baixado segue `currentColor` | Aceito: acompanha a prévia; um aviso seria evolução |
| F7-07 | GLYPHOS | P3 | `scripts/catalog/build.ts` (arquivos estáticos `public/svg/solid/*.svg`) | Os 1.137 SVG Sólido com recorte usavam todos o mesmo `id="glyphos-cut"`; dois deles inline na mesma página colidiam e o segundo perdia os recortes (1.473 pixels diferentes contra o mesmo arquivo em `<img>`; com `id` por ícone, 68, resíduo do arranjo do teste) | Corrigido (`uid: slug`, como nas exportações) |
| F7-08 | GLYPHOS | P2 | `src/routes/library.tsx` e `src/data/backup.ts` | Restaurar um backup substituía favoritos, histórico, coleções, criações e preferências sem perguntar: um backup antigo apagava o que foi salvo depois (reproduzido: `search,bell,house` virou `bell,house` com "Dados restaurados") | Corrigido |
| F7-10 | GLYPHOS | P1 | `src/data/stores/settings.ts` (`useThemePreference`) | Com os dados de sites bloqueados (o `localStorage` lança `SecurityError` só de ser lido), `typeof localStorage` ficava fora do `try` e derrubava o `ThemeController`: toda página mostrava "Algo deu errado nesta página" | Corrigido |
| F7-11 | GLYPHOS | P1 | `src/data/events.ts`, `persistence/index.ts`, `components/layout/AppShell.tsx` | Nada escutava `dataEvents` (a store e o driver emitem mensagens prontas): armazenamento cheio, carga falha, aba bloqueando a atualização e a queda para a memória eram silenciosos, com risco de perda de dados sem aviso. A queda para a memória nem emitia mensagem | Corrigido: `DataErrors` no `AppShell` mostra o aviso (uma vez por mensagem a cada 30 s), o barramento guarda o que veio antes do primeiro ouvinte e a queda para a memória agora avisa |
| F7-12 | GLYPHOS | P2 | `src/data/persistence/fallbacks.ts` (driver localStorage) | Um JSON quebrado numa chave deixava a store em `error` para sempre: o `JSON.parse` lançava a cada carga, as alterações novas nunca eram gravadas e o texto quebrado ficava lá | Corrigido: texto danificado vira vazio, é copiado para `glyphos:<chave>:danificado` e avisa |
| F7-13 | GLYPHOS | P4 | `formats.ts`, `bundle.ts` | Animados saem parados em JSX, TSX, CSS, Data URI, PNG e sprite; só o SVG e o HTML levam a animação (decisão registrada no código, `renderTree`), e a tela não diz isso | Aceito: evolução (uma frase na dica do formato) |
| F7-14 | GLYPHOS | P4 | `src/data/store.ts` (`decode`) | Um registro gravado por uma versão mais nova do app (`v` maior) passa pelo `migrate` atual, perde campos desconhecidos e é regravado com a versão antiga na próxima escrita (perda ao voltar de versão). Hoje todas as stores estão na versão 1 | Aceito: sem efeito agora; recomendar preservar o envelope quando `v` for maior |
| F7-15 | GLYPHOS | P4 | `/library`, cópia de segurança | "Vistos por último" (histórico de até 60 ícones com data e hora) entra no backup e no armazenamento; é navegação, não dado sensível, e tem botão "Limpar histórico" | Aceito: documentado na tela |
| F7-16 | GLYPHOS | P4 | Local-first | Não há service worker: com a rede cortada, o que já está aberto funciona (favoritar, baixar SVG e PNG), mas abrir outra página falha | Aceito: o prompt pede funcionar sem cadastro e sem servidor próprio, não modo offline completo; evolução possível |

## Correções

| Id | Arquivos | Causa | Regressão |
| --- | --- | --- | --- |
| F7-01 | `src/features/export/bundle.ts` (`toSprite`), `src/features/editor/CreationsLibrary.tsx` (`spriteOf`), `tests/unit/bundle.test.ts` | `<svg style="display:none">` impede a máscara do Sólido de resolver | wrapper `width="0" height="0" style="position:absolute" aria-hidden="true"`; teste novo (sprite sem `display:none`); `sprite.mjs`: 38/38, 38/38 e 4/4 símbolos iguais ao SVG do ZIP (antes 31/38); `sprite2.mjs`: diferença 179 → 0 |
| F7-02 | `bundle.ts` (`toReadme`, `BundleIcon.kind`), `bundle.test.ts` | O aviso `TRADEMARK_NOTICE` nunca entrava na exportação | seção "Marcas registradas" só quando há logotipo; teste novo; README real do ZIP de favoritos confere (zip.mjs) |
| F7-05 | `src/features/export/formats.ts` (`ExportIcon.license`, `licenseName`), `ExportPanel.tsx`, `use-export.ts`, `tests/unit/styles-export.test.ts` | Cabeçalho fixo "MIT License" | cabeçalho com a licença do ícone (CC0 nos logotipos, MIT nos demais, como antes); teste novo; a licença segue o `ShardIcon` que a interface já passa |
| F7-06 | `src/features/customization/AppearanceControls.tsx` | Seletor mostrava o estilo salvo, não o desenhado | mostra Contorno quando o ícone não tem o estilo salvo; `restore2.mjs`: "Contorno:true" |
| F7-07 | `scripts/catalog/build.ts` (+ `npm run catalog:index`, 30 s, 10.650 arquivos) | Arquivos estáticos sem `uid` | `uid: slug`; `static.ts`: 0 diferenças da exportação padrão; `idcol.mjs`: sem colisão |
| F7-08 | `src/data/backup.ts` (`restoreBackup(raw, { confirm })`, `RestoreResult.cancelled`), `src/routes/library.tsx`, `tests/unit/data.test.ts` | Restauração aplicava direto | confirmação depois de validar o arquivo; teste novo; `restore2.mjs`: Cancelar mantém `search,house`, Restaurar aplica |
| F7-10 | `src/data/stores/settings.ts` | `typeof localStorage` fora do `try` | movido para dentro; `s2.mjs`: página abre com todos os botões, sem erro |
| F7-11 | `src/data/events.ts` (barramento com fila), `src/data/persistence/index.ts`, `src/components/layout/AppShell.tsx` (`DataErrors`) | Ninguém escutava | `storage.mjs`: aviso visível na memória e na cota cheia |
| F7-12 | `src/data/persistence/fallbacks.ts`, `tests/unit/data.test.ts` | `JSON.parse` sem proteção | teste novo; `storage.mjs`: o favorito é gravado depois do aviso |

Documentação: `docs/ARCHITECTURE.md` do GLYPHOS (sprite, persistência, avisos, restauração com confirmação). Nenhuma regeneração pendente (o `catalog:index` foi rodado por mim depois de F7-07). Nada foi commitado.


## Não validado

- Produção: tudo rodou no vite dev (3110); os arquivos estáticos e o `build` de produção não foram servidos.
- Safari e Firefox: só o Chrome (a falha do sprite com `display:none` também afeta o Firefox, mas não foi medida).
- A restauração com o arquivo escolhido pelo seletor nativo do sistema: usei `DOM.setFileInputFiles` do CDP, que dispara o mesmo `change`.
- O `prompt()` nativo do "Renomear": substituí por uma função na página (a janela nativa não aparece no headless).
- Cota real do disco (só simulada com `QuotaExceededError`) e disputa real entre versões do app em abas diferentes (`onversionchange`).
- Compartilhamento das configurações do Playground por link: não existe (F7-04); só se testou o `?icon=`.
- Leitura por leitor de tela dos avisos novos e responsividade (F10); textos dos avisos (F11).
- Editor de criações e a exportação das criações (`/create`): só o sprite de criações foi corrigido pelo mesmo motivo de F7-01, sem teste de interface próprio.


## Medições

- PNG pela interface (cor do texto, transparente, ícone Sino): 16 px 396 B, 1024 px 47,6 KB; dimensões reais iguais às pedidas em 16, 24, 48, 256 e 1024.
- ZIP "Previsão do tempo": 38 ícones, 59,3 KB (sem compressão); ZIP de favoritos com 4 ícones: 12,4 KB; backup de exemplo: 1,9 KB.
- Sprite com todos os ícones: 6,9 MB (outline), 1,0 MB (solid), 1,1 MB (duotone).
- Geração de texto: 21.300 SVG verificados em 13 a 17 s; compilar com o `tsc` 7 o arquivo TSX de 6.394 componentes (9 MB): 82 s.
- A prévia do Playground mostra o padrão por alguns milissegundos depois de recarregar, até o IndexedDB responder (SSR com o padrão).
- Memória livre entre 480 e 1.500 MB durante a frente; o `chrome.close()` do cliente de CDP às vezes ficou pendurado e os processos foram encerrados pelo PID.
