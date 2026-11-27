# archive/

Código removido do catálogo, guardado só como memória técnica. **Fora do `src/`**: não entra no build, no `tsc` nem no catálogo.

- `recuperados/<commit>-<data>/...` mantém o caminho original da peça, extraída do pai do commit que a removeu (`git show <commit>^:<caminho>`).
- Inventário e decisão de cada peça: [docs/recovery/INVENTARIO-REMOVIDOS.md](../docs/recovery/INVENTARIO-REMOVIDOS.md).
- Para devolver uma peça ao catálogo, copie-a de volta para `src/` e siga [docs/ADDING_CONTENT.md](../docs/ADDING_CONTENT.md). Não é um processo automático.
- Regra: antes de excluir qualquer peça do catálogo, arquive-a aqui e registre no inventário (o `verify` confere isso com `check:removals`).
