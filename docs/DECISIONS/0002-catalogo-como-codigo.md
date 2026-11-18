# 0002 · O catálogo é código

**Contexto.** O valor do THOTH é mostrar peças que funcionam de verdade, com o código que roda.

**Decisão.**

- Componentes, animações, telas e exemplos são código versionado, registrado em registries tipados. Não há banco de conteúdo.
- O código mostrado é o próprio arquivo-fonte, carregado sob demanda (`catalog/sources.ts`).
- Componentes do catálogo são copiáveis: importam só arquivos relativos do catálogo e `react`, `react-dom`, `motion` e `@hugeicons/*` (`check:deps` confere).
- O que as páginas sem prévia precisam (nomes, descrições, contagens) vem de um índice leve **gerado** a partir dos registries (`catalog-index.json`), conferido por `check:catalog`.

**Consequências.** Uma peça nova aparece sozinha na busca, nas contagens e no SEO depois de `npm run catalog:index`. O índice nunca é editado à mão, e esquecer de gerá-lo faz o `verify` falhar.
