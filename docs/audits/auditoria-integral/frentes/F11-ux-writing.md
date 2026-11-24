# F11: UX Writing transversal (lote L3.9)

Escopo: títulos e descrições dos catálogos, mensagens de erro e sucesso, estados vazios, confirmações, avisos novos (F7-08, F7-10, F7-11 no GLYPHOS; F3 e F9 no THOTH) e `docs/*.md` do Orthos UI e do GLYPHOS. Referência: `docs/TEXTOS.md` do THOTH. Os achados usam a numeração F11-06 em diante, porque F11-01 a F11-05 já existem em `F10-F11-*-telas.md`.

## Diário

- FEITO: GLYPHOS `src/data/events.ts` (`dataLabel`), `store.ts`, `persistence/fallbacks.ts`, `tests/unit/data.test.ts` | `npm run typecheck` limpo, `npm test` 128/128
- FEITO: THOTH `src/data/events.ts` (`dataLabel`), `store.ts`, `backup.ts`, `backup.test.ts` | `npm run typecheck` limpo, `npm test` 56/56 (não mexi em `persistence/fallbacks.ts`, que a F9 está editando)
- FEITO: GLYPHOS `Dialogs.tsx`, `CommandPalette.tsx`, `Explorer.tsx` (aspas e próximo passo) | `npm run typecheck` limpo, `npm test` 128/128
- Catálogo do THOTH e Kit HTML não foram alterados, então `catalog:index` e `check:catalog` não rodaram.

## Achados

| Id | Projeto | Sev. | Onde | Antes | Depois | Status |
| --- | --- | --- | --- | --- | --- | --- |
| F11-06 | GLYPHOS e THOTH | P3 | avisos de dados (`store.ts`, `fallbacks.ts`, `backup.ts`) | A chave interna aparecia na tela: "Os dados salvos de "favorites" neste navegador estavam danificados... A lista começa vazia.", "Não foi possível salvar a última alteração (editor-draft).", "A parte "token-sets" desta cópia de segurança está danificada." | "Seus favoritos salvos neste navegador estavam danificados e foram deixados de lado (uma cópia ficou guardada). Eles recomeçam vazios.", "Não foi possível salvar a última alteração em rascunho do editor. Tente de novo em instantes.", "A parte de conjuntos de tokens desta cópia de segurança está danificada. Nada foi alterado." (função `dataLabel`, com teste) | Corrigido |
| F11-07 | Orthos UI | P4 | título da aba `Orthos UI — Nome` (`site/site.js`, `index.html`, `docs/convencoes.md`) | travessão no título da aba | sem mudança | Aceito: é convenção documentada do Orthos; mudar exige `build.py` e regerar `dist/`. Decisão do dono |
| F11-08 | GLYPHOS | P4 | seletor de ícone do editor (`Dialogs.tsx`), paleta (`CommandPalette.tsx`), grade (`Explorer.tsx`) | `Nada encontrado para "x".` (sem próximo passo, aspas retas; o resto do app usa aspas curvas) | `Nada encontrado para “x”. Tente outra palavra ou um sinônimo.` | Corrigido |
| F11-09 | THOTH | P4 | `ExportPanel.tsx:234`, `settings.tsx:60` | o aviso de erro mostra `Error.message` cru, que pode vir em inglês do navegador ("Não foi possível montar o .zip" + texto técnico) | sem mudança | Aberto (sugestão: texto fixo com a ação "Tente de novo" e o detalhe técnico como texto secundário); arquivos fora da minha janela |

## Varreduras sem achado

Acentuação nas docs dos três projetos e nas descrições do catálogo (298 itens): nada. Inglês em nome e descrição do catálogo: nada. "Erro:" seco: só no relatório copiável de `route-states.tsx` (texto para colar em chamado, aceito). Títulos em caixa alta nas docs: nada. Estados vazios do THOTH e do GLYPHOS: explicam a área e dão o primeiro passo. Avisos F7-08, F7-10, F7-11, F3 e F9 (armazenamento bloqueado ou cheio, restauração com confirmação): claros, em português, com ação.
