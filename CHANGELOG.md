# Changelog

Formato: o que mudou, por categoria. Histórico anterior a 25/11/2026 está no `git log`.

## 2026-11-25
### Correções
- Camada: `isReferenceLogo` movido para `src/data/logo-guard.ts` (`data/` não pode importar `features/`).
### Refatorações
- `features/inspiration/logo.ts` reexporta `isReferenceLogo`.
### Infraestrutura
- Nova pasta `archive/` (fora do build) com 49 peças removidas, recuperadas do Git.
- Documentos de continuidade: `CLAUDE.md`, `RECOVERY.md`, `PROJECT_STATE.md`, `TASKS.md`, `SESSION_LOG.md`.
### Remoções
- Nenhuma.
