# THOTH — Uso do logotipo

## Arquivos

Todos em `brand/logo/`, gerados por `bun run brand`:

| Versão | Símbolo | Horizontal | Vertical | Wordmark |
| --- | --- | --- | --- | --- |
| Cor, para fundos claros | `thoth-symbol.svg` | `thoth-horizontal.svg` | `thoth-vertical.svg` | `thoth-wordmark.svg` |
| Cor, para fundos escuros | `thoth-symbol-inverse.svg` | `thoth-horizontal-inverse.svg` | `thoth-vertical-inverse.svg` | `thoth-wordmark-inverse.svg` |
| Monocromática escura | `thoth-symbol-mono-dark.svg` | `thoth-horizontal-mono-dark.svg` | `thoth-vertical-mono-dark.svg` | `thoth-wordmark-mono-dark.svg` |
| Monocromática clara | `thoth-symbol-mono-light.svg` | `thoth-horizontal-mono-light.svg` | `thoth-vertical-mono-light.svg` | `thoth-wordmark-mono-light.svg` |
| Fundos coloridos | `thoth-symbol-on-color.svg` | `thoth-on-color.svg` | — | — |

Ícones (`brand/icons/`, copiados também para `public/`):

| Arquivo | Uso |
| --- | --- |
| `favicon.svg` | Favicon com geometria reforçada; muda de cor com `prefers-color-scheme` |
| `app-icon.svg` | Ícone de app (512, cantos de 112): fundo carvão `#171717`, crescente papel `#F6F6F0`, losango lavanda `#A668FF` |
| `app-icon-maskable.svg` | Variante sangrada, com o símbolo dentro da zona segura de 80 % |
| `public/*.png` | Fallbacks rasterizados: 32, 180 (Apple), 192, 512 e maskable 512 |

## Escolha da versão

```
Fundo carvão / escuro          → *-inverse   (crescente #F6F6F0 + losango #A668FF)
Fundo papel / claro            → padrão      (crescente #171717 + losango #7036D6)
Fundo colorido                 → *-on-color ou *-mono-light
Foto, vídeo, textura           → *-mono-light ou *-mono-dark (o que contrastar mais)
Impressão em uma cor, gravação → *-mono-dark
```

## Área de proteção

Reserve, em volta do símbolo, **9 dígitos** (cerca de 32 % da largura do símbolo). Nos lockups, a área conta a partir da caixa total.

## Tamanhos mínimos

| Versão | Mínimo digital |
| --- | --- |
| Símbolo | 16 px (use `favicon.svg` abaixo de 32 px) |
| Horizontal | 80 px de largura |
| Vertical | 48 px de largura |
| Wordmark sozinho | 56 px de largura |

## No código

```tsx
import { ThothLogo, ThothSymbol, ThothWordmark } from '~/components/brand/Logo'

<ThothLogo size={20} />                 // lockup horizontal (sidebar)
<ThothSymbol size={22} />               // bicolor, herda currentColor no crescente
<ThothSymbol size={16} tone="mono" />   // tudo em currentColor
```

Os componentes usam tokens (`fill-current`, `fill-accent`) e por isso acompanham o tema automaticamente.

## Não faça

- Não recrie o logo com uma fonte; o wordmark é vetor.
- Não estique, rotacione, contorne ou aplique efeitos.
- Não mude a posição do losango nem o encoste no crescente.
- Não use a versão bicolor sobre lavanda.
- Não coloque o símbolo dentro de outras formas além do tile oficial do ícone de app.
