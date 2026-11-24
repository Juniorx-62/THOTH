# F13: integração e consistência do ecossistema (lote L4.1)

## Diário

- FEITO: `src/data/backup.ts`, `src/routes/settings.tsx`, `src/features/export/ExportPanel.tsx` | F13-05/F13-06: confirmação antes de restaurar e texto fixo nos erros | `src/data/backup.test.ts`, `npm run typecheck` limpo, `npm test` 57/57

## Achados

| Id | Sev. | Onde | Resultado | Status |
| --- | --- | --- | --- | --- |
| F13-01 | - | `public/kit/orthos.css` e `orthos.js` x `orthos-ui/dist` e `src` | SHA-1 idênticos nos quatro pares (css `decf426c`, js `790ef04b`). Kit fiel. | Aprovado |
| F13-02 | P3 | ícones GLYPHOS x Hugeicons | GLYPHOS: grade 24, traço 1,5, cantos redondos, `currentColor`, `data-part` só para derivar Sólido e Duotone. Hugeicons do THOTH: mesmo traço arredondado, tamanho por `size-*`. Compatível em grade e traço; o GLYPHOS entrega SVG, não `IconSvgElement` do Hugeicons: trocar exige um conversor SVG para `IconSvgElement` e decisão do dono. Não há uso cruzado hoje. | Aberto (decisão) |
| F13-03 | P4 | terminologia | THOTH usa "Kit HTML" (13x) e "Modelos de tela" (11x) de forma uniforme nas rotas e docs; "peça" aparece só em docs internas. Orthos chama de "componentes" e GLYPHOS de "ícones". Não verificado por varredura completa dos três projetos. | Sem divergência encontrada na amostra |
| F13-04 | P4 | tokens | `--ac-*` (56 variantes, só no Kit, prefixo `ac`) e tokens do THOTH (Tailwind `@theme`, `src/styles`) são camadas separadas; o Kit exportado leva só `--ac-*`. Sem colisão de nomes. Mapeamento valor a valor não conferido. | Sem divergência encontrada na amostra |
| F13-05 | P2 | `settings.tsx` | Restaurar backup substituía os dados sem perguntar (equivalente ao F7-08 do GLYPHOS). Agora o arquivo escolhido abre o diálogo "Restaurar esta cópia de segurança?" com Cancelar e Restaurar. `git diff` prévio: o arquivo estava sem edição pendente. | Corrigido (a confirmação em si não tem teste automatizado: o projeto só testa `.ts`) |
| F13-06 | P4 | `ExportPanel.tsx` (zip e Markdown), `settings.tsx` (backup e restauração), F11-09 | `Error.message` cru substituído por texto fixo em português; erros próprios da restauração (`BackupError`) mantêm a mensagem já escrita. | Corrigido, teste de regressão em `backup.test.ts` |

Pendências: `python build.py --check`, builds e `check:exports` ficam com o orquestrador.
