# 0003 · A exportação usa os arquivos reais

**Contexto.** Cada peça sai do THOTH em React, em HTML ou como especificação para IA.

**Decisão.** A exportação segue os imports reais dos arquivos do catálogo e monta o projeto em volta. O tema exportado (`thoth-theme.css`) é composto dos tokens gerados e de `styles/catalog.css`. A única tabela feita à mão é `counterparts.ts` (React ↔ Kit HTML). `check:exports` valida cada exportação num projeto limpo, com `tsc`, `vite build` e Chrome.

**Consequências.** Não existe segunda cópia do código para manter. As tabelas feitas à mão (`counterparts.ts`, apps de exemplo, `KNOWN_VERSIONS`) são conferidas por `check:catalog`. O `report.json` só muda numa rodada do `check:exports`, e uma sessão por vez deve rodá-lo.
