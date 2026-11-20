# Convenções de desenvolvimento

## Geral

- TypeScript estrito. Sem `any`, exceto nos *registries* heterogêneos, e mesmo ali com comentário.
- Comentários e identificadores em inglês. A documentação e **toda a interface** ficam em português do Brasil, escritas para quem não é da área: siga o guia [TEXTOS.md](TEXTOS.md).
- Rotas (`src/routes`) ficam com o que é de rota (`loader`, `head`, `validateSearch`) e o componente da página. A interface que só a página usa pode morar na rota; vai para `features/` quando for reaproveitada ou passar de cerca de 250 linhas.
- As pastas de `src/` seguem as [regras de dependência](ARCHITECTURE.md#regras-de-dependência), conferidas por `npm run check:deps`.
- Nada de dados de demonstração apresentados como métricas do usuário. Dados de exemplo nas prévias são identificados como tal ("dados de exemplo").
- Nenhum botão sem ação, nenhum controle decorativo.
- Os documentos que continuam valendo (README, `docs/` e skills) não citam contagens do catálogo ("N componentes", "N categorias"): descreva o que existe, não quanto existe. Quando a interface ou o SEO precisam de um número, ele é calculado do catálogo. Números que registram uma medição (auditorias, histórico, resultados de uma verificação) ficam como estão, porque mostram como o projeto estava numa data.

## Estilo

- **Só tokens.** Use `bg-surface`, `text-fg-muted`, `border-border`, `bg-primary`… A paleta padrão do Tailwind foi removida, então uma cor fixa nem compila como utilitário.
- Quando um token não serve, crie um em `brand/tokens/source.ts` e rode `npm run brand`.
- Espaçamento múltiplo de 4 px (`--spacing`). Raio `md` para controles, `xl` para cards e dialogs.
- Texto: só a escala `text-*`, de `text-3xs` a `text-4xl` (48 px), com piso de 12 px: `text-3xs`, `text-2xs` e `text-xs` têm 12 px e só mudam no espaçamento entre letras. Os passos são 12, 14 (`sm`), 16 (`base`), 18 (`md` e `lg`), 24 (`xl`), 32 (`2xl`), 36 (`3xl`) e 48 px (`4xl`). Pesos: 400 no texto, 500 nos rótulos e 600 nos títulos (`<strong>` também fica em 600). Não há nada acima de `text-4xl`: `text-5xl` em diante não gera CSS e o texto cai para o tamanho herdado. **Nada de valores arbitrários** (`text-[11px]`, `leading-[1.1]`, `tracking-[0.08em]`). Cada papel tem um tamanho:

  | Papel | Classe |
  | --- | --- |
  | Título de página (H1, 32 px) | `text-2xl font-semibold` |
  | Título de seção da página inicial (H2, 24 px) | `text-xl font-semibold` |
  | Descrição da página | `text-base` |
  | Título de seção (`SectionHeader`; `level={3}` dentro de outra seção), de diálogo e de cartão de destaque | `text-md` |
  | Título dentro de uma seção (cartão grande, bloco lateral) | `text-base` |
  | Título de cartão da grade, de item de lista e de painel; UI densa, descrições de cartão, tabelas | `text-sm` |
  | Legendas, selos, dicas de campo | `text-xs` |
  | Rótulos técnicos (`.inscription`), metadados e contadores | `text-2xs` |
  | Kbd e micro-contadores, nunca uma frase | `text-3xs` |
  | Código (blocos e editor) | `.code-surface` (14 px) |

  Frase que pode quebrar linha fica em `text-xs` ou maior. Campos de texto levam `pointer-coarse:text-base` (16 px): abaixo de 16 px, o iOS dá zoom na página ao focar o campo.
- Alturas de controle: `h-control-sm/md/lg` (28/32/40 px). Controles lado a lado usam a mesma altura.
- Cards: `p-4`. Seções: um só título (`SectionHeader`); a eyebrow fica reservada ao cabeçalho da página.
- Movimento: curva `ease-emphasized` na entrada, `ease-exit` na saída; nada acima de 400 ms na interface.

## Componentes do catálogo

- Um arquivo por componente, copiável: dependências apenas `react`, `react-dom` (portais), `@hugeicons/react`, `@hugeicons/core-free-icons`, `motion/react` e arquivos do catálogo por caminho relativo (nunca `~/…`). Fora do THOTH, ele funciona com Tailwind CSS 4 e o `thoth-theme.css` que a exportação inclui; `npm run check:exports` prova isso num projeto limpo.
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
npm run verify
```

Teste as mudanças no navegador nos temas claro e escuro, em 375 px e no desktop. O que rodar além disso, e quando, está em [TESTING.md](TESTING.md).
