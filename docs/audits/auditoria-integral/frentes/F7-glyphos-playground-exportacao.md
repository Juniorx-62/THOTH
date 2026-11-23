# F7 · GLYPHOS: playground, exportações e biblioteca pessoal

Status: **em andamento** (iniciada em 23/11/2026).

## Escopo e método

- Projeto: `C:\Users\4Selet\www\GLYPHOS`, app em `http://localhost:3110`. Portas: CDP 9307, auxiliar 9407. Temporários em `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F7\`; evidências em [F7/](F7/).
- Fora do escopo: catálogo, busca e desenhos (F6); responsividade e acessibilidade (F10); textos (F11); segurança geral (F12); desempenho (F14).

## Diário

- (início) leitura das regras, do prompt e da F6.
- Bloco 1 (formatos de texto, fora do app): gerados com o código real (`formats.ts`, `bundle.ts`) por `Temp/F7/gen.ts` (14 ícones x 5 conjuntos de opções x 6 formatos = 420 arquivos) e `scan.ts` (6.394 ícones x estilos). Compilados com o `tsc` 7.0.2 do projeto (strict) e renderizados com `react-dom/server`; comparados por capturas de tela no Chrome (9307), servido de outra origem (9407). Resultado na tabela de testes.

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


## Correções

## Não validado

## Medições
