# Convenções de desenvolvimento

## Geral

- TypeScript estrito. Sem `any`, exceto nos *registries* heterogêneos, e mesmo ali com comentário.
- Comentários e identificadores em inglês. A documentação e **toda a interface** ficam em português do Brasil, escritas para quem não é da área: siga o guia [TEXTOS.md](TEXTOS.md).
- Páginas (`src/routes`) ficam finas e compõem `features/` e `components/`.
- Nada de dados de demonstração apresentados como métricas do usuário. Dados de exemplo nas prévias são identificados como tal ("dados de exemplo").
- Nenhum botão sem ação, nenhum controle decorativo.

## Estilo

- **Só tokens.** Use `bg-surface`, `text-fg-muted`, `border-border`, `bg-primary`… A paleta padrão do Tailwind foi removida, então uma cor fixa nem compila como utilitário.
- Quando um token não serve, crie um em `brand/tokens/source.ts` e rode `bun run brand`.
- Espaçamento múltiplo de 4 px (`--spacing`). Raio `md` para controles, `xl` para cards e dialogs.
- Texto: `text-sm` (13 px) na UI densa e descrições de card, `text-base` (14 px) no corpo, `text-2xs` + `tracking-inscription` (ou `.inscription`) em rótulos técnicos, `text-3xs` só em kbd e micro-contadores. **Nada de tamanhos arbitrários** (`text-[11px]`, `tracking-[0.08em]`).
- Alturas de controle: `h-control-sm/md/lg` (28/32/40 px). Controles lado a lado usam a mesma altura.
- Cards: `p-4`. Seções: um só título (`SectionHeader`); a eyebrow fica reservada ao cabeçalho da página.
- Movimento: curva `ease-emphasized` na entrada, `ease-exit` na saída; nada acima de 400 ms na interface.

## Componentes do catálogo

- Um arquivo por componente, copiável: dependências apenas `react`, `@hugeicons/react`, `@hugeicons/core-free-icons`, `motion/react`.
- Ícones do Hugeicons (conjunto gratuito, traço arredondado): `<HugeiconsIcon icon={Search01Icon} className="size-4" aria-hidden />`. Ícones guardados em dados têm o tipo `IconSvgElement`, de `@hugeicons/react`. Código antigo com `lucide-react` se converte com `node scripts/migrate-icons.mjs`.
- Props controladas (`value` + `onValueChange`, `checked` + `onCheckedChange`, `open` + `onOpenChange`).
- `className` sempre aceito e aplicado por último.
- Elementos nativos sempre que possível (`<button>`, `<dialog>`, `<input type=checkbox>`, `<fieldset>`).

## Acessibilidade

- Todo controle tem nome acessível. Botões só de ícone usam `aria-label` e, no desktop, `Tooltip`.
- Navegação por teclado segue o WAI-ARIA APG (setas em tabs, menus e listbox; Esc fecha overlays e devolve o foco).
- Erros: texto + ícone + `aria-invalid`/`aria-describedby`, nunca só cor.
- Contraste mínimo AA (verifique no Sistema de design).
- Movimento: nada essencial depende de animação; respeite `data-motion="reduce"`.
- Gráficos SVG têm título e uma tabela oculta com os dados.

## Dados

- A UI usa apenas as funções de repositório das stores (`toggleFavorite`, `createReference`…), nunca o driver direto.
- Mudou o formato persistido? Incremente `version` e trate a mudança em `migrate`.
- Valores lidos do storage são dados do usuário: valide antes de usar (`isTokenSet`, `restoreBackup`).

## Nomenclatura

| Item | Padrão | Exemplo |
| --- | --- | --- |
| Componentes React | PascalCase | `PreviewCanvas.tsx` |
| Hooks e utilitários | kebab-case no arquivo, camelCase no export | `use-media-query.ts` → `useMediaQuery` |
| Ids do catálogo | kebab-case | `data-table`, `fade-up` |
| Tokens | namespace Tailwind | `--color-fg-muted`, `--radius-lg` |
| Rotas | arquivo = segmento | `components/$componentId.tsx` |

## Antes de commitar

```bash
bun run typecheck
```

```bash
bun run build
```

Teste as mudanças no navegador nos temas claro e escuro, em 375 px e no desktop.
