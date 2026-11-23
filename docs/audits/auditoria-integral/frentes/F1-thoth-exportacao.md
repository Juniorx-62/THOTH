# F1 · THOTH · exportações

Situação: em andamento (memória de trabalho do agente; atualizado ao longo da frente).

## Escopo e método

- Projeto: THOTH (`C:\Users\4Selet\www\THOTH`), app em http://localhost:3000.
- Portas: CDP 9301, servidor auxiliar 9401. Temporários: `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F1\`.

## Diário

- Início: leitura das regras, do prompt e do RELATORIO.md.
- Pipeline lido: check-exports.mjs (grava os arquivos de impl.files com zip!==false + assets copiados de public/, um node_modules COMPARTILHADO em react/, tsc, vite build, Chrome por http em <slug>.localhost). Não testa: createZip (zip.ts), file://, Markdown, comportamento real dos data-ac, nem instalação isolada por projeto (CSS @import não entra na checagem de deps).
- Harness `F1/dump.mjs` (vite ssrLoadModule, igual ao check): 289 peças, 440 implementações, 578 Markdowns. Todas as seções presentes, código de referência idêntico, sem undefined/NaN, nenhum caminho absoluto no HTML. Única referência a mídia inexistente: compare-slider usage.tsx (A-04) → corrigido em definition.tsx (usa a foto da demo, como o sandbox).
- ZIPs da amostra gerados como a UI (createZip + fotos baixadas de localhost:3000) em F1/out/zip (29 arquivos). Próximo: extrair, npm install isolado, build, Chrome.
- 28 ZIPs extraídos com tar (bsdtar) e Expand-Archive (.NET): contagem de arquivos = arquivos + fotos esperados em todos. Install+build isolados rodando em segundo plano (`F1/install-build.sh`, log em `F1/install-build.log`).
- Testes novos: `src/features/export/zip.test.ts` (createZip lido como um descompactador: nomes UTF-8, conteúdo, CRC-32, texto e binário) e, em `assets.test.ts`, varredura de fotos citadas em components/ e animations/ (falha com a versão antiga do compare-slider; passa com a nova).
- Varredura do HTML de todas as 151 implementações: nenhum caminho absoluto; só kit:logo-loader usa fetch (apenas com data-src .svg; a demo não usa) — testar por file://.
- Install isolado leva ~90 s por projeto (rede). Memória caiu a ~400 MB; o build do component-data-table falhou por falta de memória do processo (`memory allocation ... failed`, rolldown) — ambiental, refazer depois.
- Nova tentativa sequencial com checagem de memória (`F1/retry.sh`): data-table, notification-center, kit-react-dialog, kit-react-gallery e auth-screens passaram (install 0, build 0). Num layout-profile-cards um install abortado deixou `@hugeicons/core-free-icons` sem `dist/types` (TS7016): culpa do ambiente, não da exportação (o mesmo pacote está completo nos outros projetos). Refeito do zero depois do reinício do Windows (08:34), junto com o kit-react-tabs.
- Scripts prontos: `F1/run-chrome.mjs` (dist/HTML por http em <slug>.localhost:9401 e HTML por file://, rola a página para carregar fotos lazy, console, requisições falhas, imagens quebradas, Orthos.init, mudança de estado após cliques, 375 px) e `F1/ui-check.mjs` (UI real: Copiar para IA, Copiar Markdown, Baixar .md, Baixar .zip).
