# 0009 · A validação das exportações roda sozinha no GitHub

Revê a última frase de [0003](0003-exportacao-dos-arquivos-reais.md).

**Contexto.** O `report.json` tinha uma data só e não sabia se a peça mudou depois. Rodar o `check:exports` dependia de alguém lembrar: em novembro de 2026, cinco componentes mudaram depois da validação e o selo continuou "Aprovado".

**Decisão.** Cada resultado guarda a impressão digital do código validado (`src/features/export/fingerprint.ts`: os arquivos do projeto de validação, as mídias e a portabilidade, com fim de linha normalizado). Depois de cada push na `main`, o GitHub Actions (`.github/workflows/exports.yml`) roda `npm run verify` e `check-exports --stale`, que valida só o que mudou, e grava o resultado num commit com o mesmo autor do commit validado. O painel de cada peça compara a impressão digital com a do código da página e mostra "Validação desatualizada" enquanto a nova não chega; o `check:catalog` lista as peças nessa situação.

**Consequências.** Ninguém precisa lembrar de validar, e o selo nunca descreve código que não é o da página. Cada push gera dois deploys: o da mudança e, minutos depois, o do relatório. Antes de publicar, `git pull --rebase` traz o relatório gravado pelo robô. Localmente, `check:exports` serve para conferir (`--no-write`); quem grava é o GitHub. O Chrome do GitHub roda em Linux: uma peça que falhe só lá (largura de texto, por exemplo) é ajustada como qualquer outro problema.

**Revisão (novembro de 2026): conferência antes do merge.** Validar só depois do push deixava código quebrado chegar à `main` e à Vercel antes de qualquer aviso. Agora as mudanças entram por pull request, e `.github/workflows/checks.yml` roda `verify` e `check-exports --stale --no-write` em cada PR. Os dois checks são exigidos na proteção da `main`. O `exports.yml` continua gravando o relatório depois do merge, com as mesmas consequências descritas acima.
