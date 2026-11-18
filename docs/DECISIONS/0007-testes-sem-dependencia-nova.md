# 0007 · Testes com o executor do Node e um portão antes do push

**Contexto.** Cada push na `main` publica na Vercel, e o `vite build` não confere tipos. Os defeitos de dados das auditorias de novembro de 2026 teriam sido pegos por testes simples.

**Decisão.**

- `npm test` usa o `node:test`, com `scripts/lib/register-ts.mjs` resolvendo os aliases `~/` e `@brand/` e os imports sem extensão. Nenhuma dependência nova: o Vitest foi considerado, mas não foi preciso.
- `npm run verify` roda, em menos de um minuto, tipos, testes, regras de dependência, marca e catálogo. Ele vem antes de cada push.
- As verificações lentas (`check:pages`, `check:exports`, `check:seo`) continuam manuais ([TESTING](../TESTING.md)).

**Consequências.** Código que precisa do Vite (`import.meta.glob`, `?raw`) não é testado no `node:test`: ele é conferido por scripts que carregam o catálogo pelo Vite (`check:catalog`, `check:exports`).
