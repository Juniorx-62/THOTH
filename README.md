<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/logo/thoth-horizontal-inverse.svg">
    <img src="brand/logo/thoth-horizontal.svg" alt="THOTH" width="260">
  </picture>
</p>

<p align="center"><strong>Frontend Design Laboratory</strong> · componentes, animações, layouts, design tokens, código e referências num só lugar.</p>

---

THOTH é um laboratório pessoal de frontend, local-first. Tudo o que aparece nele funciona: os previews renderizam os componentes reais, o código exibido é o arquivo-fonte de verdade (importado com `?raw`), as animações têm controles ao vivo e o Code Playground executa código num iframe isolado.

## Módulos

| Área | Rota | O que faz |
| --- | --- | --- |
| **Dashboard** | `/` | Contagens reais da biblioteca, histórico recente, favoritos, adicionados recentemente e sugestões baseadas no que você abre |
| **Component Library** | `/components` | 48 componentes em 25 categorias, com preview vivo, variantes, estados, props, código, dependências, referência e favoritos |
| **Playground** | `/playground/:id` | Preview em destaque, painel de propriedades gerado por schema, tema claro/escuro, fundos, larguras de viewport e código ao vivo |
| **Animation Lab** | `/animations` | 37 receitas em 10 categorias, com play/pause/restart, duração, delay, easing (com curva), parâmetros extras e código ao vivo; respeita `prefers-reduced-motion` |
| **Design System Studio** | `/design-system` | Edição de cores (com checagem de contraste WCAG), tipografia, espaçamento, raios, sombras, bordas e opacidade; preview em componentes reais; exporta CSS ou JSON |
| **Layout Gallery** | `/layouts` | 15 telas SaaS/admin responsivas (via container queries), com anatomia e código |
| **Guides** | `/guides` | Padrões que atravessam componentes, com exemplos ao vivo: hierarquia de feedback e os quatro estados de dados |
| **Code Playground** | `/code` | CodeMirror, vários arquivos, execução real em sandbox (HTML/CSS/JS offline; React/TSX via sucrase + esm.sh), console e dependências detectadas, snippets salvos |
| **Inspiration Board** | `/inspiration` | Referências com URL, screenshot (upload, colagem ou URL), categoria, tags, descrição e notas, além de busca, filtros e favoritos |
| **Favorites** · **Settings** | `/favorites` · `/settings` | Favoritos de tudo; tema, movimento, backup/restauração, reset |

Também em toda a aplicação: busca global (⌘K / Ctrl+K), atalhos ao estilo Linear (`g c`, `g a`…, `?` mostra a lista), breadcrumbs, toasts, skeletons, estados vazios e navegação por teclado.

## Stack

React 19 · TypeScript · TanStack Start (SSR, file routes) · Vite 8 · Tailwind CSS 4 · Bun · Motion · Lucide React

Dependências adicionais, cada uma com motivo:

| Pacote | Por quê |
| --- | --- |
| `codemirror` + `@codemirror/*` | Editor real (undo, indentação, busca, autocomplete) no Code Playground |
| `@lezer/*` | O mesmo parser do editor faz o syntax highlighting estático de todos os blocos de código |
| `sucrase` | Transpila TSX/JSX no navegador para executar React no sandbox (carregado sob demanda) |
| `@fontsource-variable/geist(-mono)` | Fontes da marca empacotadas: funcionam offline |
| `nitro` | Adaptador de deploy do TanStack Start (gera o servidor para Node, Vercel e outros) |

Não há bibliotecas de componentes, de gráficos nem de estado: tudo isso foi implementado no projeto.

## Executar

```bash
bun install
```

```bash
bun run dev
```

Abra http://localhost:3000.

```bash
bun run build
```

```bash
bun run preview
```

| Script | Descrição |
| --- | --- |
| `dev` | Servidor de desenvolvimento com SSR e HMR |
| `build` | Build de produção (client + SSR) em `dist/` |
| `preview` | Serve o build de produção |
| `start` | Roda o servidor Node gerado em `.output/` |
| `typecheck` | `tsc --noEmit` |
| `brand` | Regenera logos, ícones e tokens a partir de `brand/geometry.ts` e `brand/tokens/source.ts` |

## Deploy

O build usa o **Nitro**, que detecta o ambiente de hospedagem:

- **Vercel:** importe o repositório e escolha a predefinição **TanStack Start**. Mantenha build, saída e instalação no padrão: a Vercel instala com Bun (por causa do `bun.lock`), roda `bun run build` e o Nitro gera `.vercel/output` automaticamente.
- **Node (VPS, Docker):** `bun run build` e depois `bun run start` (porta definida por `PORT`).

## Estrutura

```
brand/                      Identidade visual (fonte de verdade da marca)
  geometry.ts               Geometria do símbolo e wordmark (28 dígitos = 1 côvado)
  tokens/source.ts          Tokens → gera colors.css, typography.css, design-tokens.css, tailwind.css, tokens.json
  logo/  icons/             SVGs gerados (+ concepts/ com as direções exploradas)
  guidelines/               brand-guidelines.md, logo-usage.md, visual-language.md
scripts/generate-brand.ts   Gerador de todos os artefatos de marca
public/                     favicon, ícones PNG/SVG, manifest
docs/                       ARCHITECTURE.md, ADDING_CONTENT.md, CONVENTIONS.md
src/
  routes/                   Rotas (TanStack file routes); code.lazy.tsx separa o editor
  catalog/                  Conteúdo estático: registries de componentes, animações, layouts e exemplos
    components/<nome>/      Componente.tsx (código real, copiável) + definition.tsx (metadados, controles, variantes)
    animations/             runtime.ts (easings, playback) + definitions/
    layouts/                screens/ + parts.tsx + registry.ts
    examples/               Projetos iniciais do Code Playground
  data/                     Camada de dados local-first
    persistence/            Drivers: IndexedDB → localStorage → memória
    stores/                 favoritos, histórico, referências (+ imagens), settings, snippets, token sets
    models/token-set.ts     Modelo de token set, conversão para CSS vars, exportação
    backup.ts               Exportar, restaurar e resetar
  components/
    ui/                     UI kit do app (reexporta os componentes do catálogo)
    app/                    Shell: sidebar, header, command palette, atalhos, preferências
    code/  preview/         CodeBlock, CodePanel, PreviewCanvas, ControlField
    brand/                  <ThothSymbol/>, <ThothLogo/>
  features/                 Lógica e partes específicas de cada módulo
  lib/                      Utilitários: busca, cor/contraste, hotkeys, JSX, dependências, highlighter
  styles/                   app.css (Tailwind + tokens + utilitários da marca), code.css
```

A arquitetura completa está em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Dados e persistência

Local-first: favoritos, histórico, referências (com screenshots em IndexedDB), snippets, token sets e preferências ficam no navegador. A UI nunca acessa o storage diretamente. Ela usa *stores* com uma API de domínio, que falam com um `PersistenceDriver`. Para ter um backend no futuro, basta implementar um driver HTTP (veja [ARCHITECTURE.md](docs/ARCHITECTURE.md#backend-futuro)). O backup completo (JSON, com as imagens) fica em **Settings → Data**.

## Como adicionar conteúdo

[docs/ADDING_CONTENT.md](docs/ADDING_CONTENT.md) mostra passo a passo como adicionar:

- novos componentes e categorias
- novas animações
- novos layouts
- exemplos do Code Playground
- referências (pela UI, ou como conteúdo inicial)

## Convenções

[docs/CONVENTIONS.md](docs/CONVENTIONS.md): tokens em vez de cores fixas, componentes copiáveis, acessibilidade, nomenclatura e estrutura de arquivos.

## Marca

Identidade visual completa em [brand/guidelines/brand-guidelines.md](brand/guidelines/brand-guidelines.md).

## Limitações conhecidas

- **Execução de React no Code Playground precisa de internet**: React, Motion, Lucide e o Tailwind do sandbox vêm de esm.sh e jsDelivr. Projetos HTML/CSS/JS rodam offline.
- O posicionamento flutuante (tooltip, popover, menu, select) é próprio: vira de lado e se mantém dentro da viewport, mas não segue elementos dentro de containers com scroll aninhado durante transformações complexas.
- Imagens de referência ocupam a cota de armazenamento do navegador. Elas são reduzidas para no máximo 1600 px em WebP, e o uso aparece em Settings.
- Sem sincronização entre dispositivos (por design, nesta versão); use o backup JSON.
- O bundle principal inclui todo o catálogo (~680 KB minificado). O editor e o transpilador são carregados só no Code Playground.
