# Desenvolvimento

Como preparar o ambiente, rodar o THOTH, usar os scripts e publicar. Para as verificações, veja [TESTING.md](TESTING.md); para a arquitetura, [ARCHITECTURE.md](ARCHITECTURE.md).

## Requisitos

| Ferramenta | Para quê |
| --- | --- |
| Node.js 22.22 ou mais recente | Tudo: servidor, build e scripts. É a versão mínima do Nitro (`engines` no `package.json`) |
| Bun (opcional) | O `bun.lock` é o lockfile do projeto e é com ele que a Vercel instala. Nenhum script exige Bun |
| Chrome ou Edge | `kit:import`, `kit:thumbs`, `og`, `check:pages` e `check:exports`. Se estiver fora do lugar padrão, defina `CHROME_PATH` |
| Internet | Na primeira execução do `check:exports` (npm install) e para rodar React no Editor de código (esm.sh e jsDelivr) |

## Instalar e rodar

```bash
bun install
```

Sem o Bun, `npm install` também funciona, mas as versões vêm das faixas do `package.json`, não do `bun.lock`.

```bash
npm run dev
```

Abra <http://localhost:3000>. Se a porta estiver ocupada (outra sessão, outro servidor), rode o Vite noutra porta: `node node_modules/vite/bin/vite.js dev --port 3005 --strictPort`. Dois servidores de desenvolvimento dividem `node_modules/.vite`: se aparecer "Failed to fetch dynamically imported module", reinicie o seu.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento com SSR e recarga automática (porta 3000) |
| `npm run build` | Build de produção (cliente e servidor). Não confere tipos: rode `verify` antes |
| `npm run preview` · `npm run start` | Serve o build (`start` roda `.output/server/index.mjs`; `PORT` define a porta) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Testes (`src/**/*.test.ts`) no executor do Node |
| `npm run verify` | O portão antes do push (e o check `verify` de cada PR): tipos, testes, dependências, marca e catálogo |
| `npm run brand` | Regenera logos, ícones, tokens e as cores do manifest a partir de `brand/geometry.ts` e `brand/tokens/source.ts` |
| `npm run catalog:index` | Regenera o índice leve do catálogo (`src/catalog/catalog-index.json`) depois de mudar nomes, descrições, categorias ou etiquetas |
| `npm run og` | Gera a imagem de compartilhamento (`public/og/thoth.jpg`) |
| `npm run export:coverage [-- --faltando]` | Mostra quantas peças de cada tipo têm React e HTML (completo ou estático), lido do `report.json` do `check:exports`. Com `--faltando`, lista as peças sem HTML. Ver [DECISIONS/0027](DECISIONS/0027-toda-peca-em-react-e-html.md) |
| `npm run export:static -- layout:<id> component:<id> […]` | Gera o HTML estático de um modelo de tela ou de um componente sem HTML próprio (`src/features/export/static/<tipo>-<id>.json`): abre a rota `/estatico/<tipo>/<id>` (noindex, fora do sitemap) com as animações instantâneas e movimento reduzido, lê a marcação e compila só as classes usadas com o Tailwind CSS 4, mais os tokens dos dois temas. Telas de seções saem com todas as variações, uma depois da outra. Componentes só se `static-policy.ts` liberar (`component:*` captura todos os liberados). A parte do CSS comum a todas as peças fica uma vez só em `static/_base.css`; `-- --rebase` só reparte de novo os JSON existentes, sem capturar. Precisa do `npm run dev` rodando (ou `THOTH_URL`). Depois, `check:exports --only=<tipo>:<id> --formats=html`. Ver [DECISIONS/0027](DECISIONS/0027-toda-peca-em-react-e-html.md), etapas 6 e 7 |
| `npm run og:pieces -- [id…]` | Gera a imagem de compartilhamento de cada peça (`public/og/<tipo>/<id>.jpg`) e a lista `src/features/seo/og-images.json`. Precisa do `npm run dev` rodando (ou `THOTH_URL`). Rode depois de criar uma peça; sem imagem, a página usa a do site |
| `npm run kit:import <pasta>` | Importa o Orthos UI de uma cópia do Orthos UI (a pasta só é lida) |
| `npm run kit:thumbs [ids]` | Miniaturas do Orthos UI nos dois temas |
| `npm run check:catalog` · `check:deps` · `check:brand` | Partes do `verify`, avulsas |
| `npm run check:pages` · `check:exports` · `check:seo` | Verificações lentas ([TESTING.md](TESTING.md)) |
| `npm run check:contrast` · `check:photos` · `check:snippets` · `check:removals` | Partes do `verify`, avulsas: contraste AA da marca, fotos de `public/fotos`, exemplos de uso contra os componentes reais e exclusões silenciosas no catálogo |
| `npm run animations:thumbs [ids]` | Miniaturas das animações nos dois temas |
| `npm run icons` | Gera os ícones em PNG e o `favicon.ico` a partir de `brand/geometry.ts` |
| `node scripts/evaluate-pieces.mjs` | Junta o inspetor de contratos e o QA no navegador e grava o status de cada componente (`src/features/library/piece-status.json`) |
| `node scripts/qa-shards.mjs <components ou animations> <fatias>` | QA no navegador em fatias paralelas (o `check:pieces` dividido em vários Chromes) |
| `BASE=http://localhost:3001 node scripts/scan-mobile.mjs <components ou animations> [id…]` | Varredura a 360 px, com toque e movimento reduzido: reticências, conteúdo cortado, alvos de toque pequenos e fontes abaixo de 10 px dentro da prévia. Achados são heurísticas; confirme olhando a peça |
| `node scripts/migrate-icons.mjs [caminhos]` | Troca imports do `lucide-react` pelo Hugeicons (código trazido de fora) |

`bun run <script>` também funciona para todos eles.

## Variáveis de ambiente

| Variável | Uso |
| --- | --- |
| `VITE_SITE_URL` | Endereço público usado no canonical, no sitemap e no Open Graph (padrão: `https://thoth-lab.vercel.app`) |
| `PORT` | Porta do `npm run start` |
| `CHROME_PATH` | Chrome ou Edge fora do lugar padrão |

O arquivo [`.env.example`](../.env.example) lista essas variáveis. Nenhuma é obrigatória: sem arquivo `.env`, o projeto roda com os padrões acima.

## Publicação

O projeto na Vercel publica cada push na `main` (predefinição **TanStack Start**; a Vercel instala com Bun, roda `bun run build`, e o Nitro gera `.vercel/output`). Em servidor Node (VPS, Docker): `npm run build` e `npm run start`.

1. `npm run verify` sem erros.
2. Se mudou algo que aparece nas páginas: `npm run check:pages` no build de produção. Se mudou algo exportado: `npm run check:exports` (pode ser `--only=`) e commit do `report.json`.
3. Push na `main`.
4. Depois do deploy: `npm run check:seo -- https://thoth-lab.vercel.app` ([SEO.md](SEO.md)).

As páginas HTML ficam no cache de borda por 24 h (`src/start.ts`); cada deploy começa com o cache vazio.

## Trabalhando em paralelo

Várias sessões (pessoas ou agentes) no mesmo repositório:

- Combine quem mexe em quais arquivos antes de começar, e quem faz o commit e o push.
- Uma sessão por vez roda `check:exports` sem `--no-write`: ele regrava o `report.json` inteiro.
- Cada sessão usa a sua porta de desenvolvimento e remove configurações temporárias do `.claude/launch.json` antes de terminar.
- `.playwright-mcp/` (registros do Playwright) fica fora do Git.

## Skills do Claude Code

`.claude/skills/` tem as skills do projeto: `thoth-standards` (referência), `component-creator`, `animation-creator`, `layout-creator`, `html-kit-creator` e `element-auditor`. Elas leem a documentação por caminho: ao renomear ou mover um documento de `docs/`, atualize as skills no mesmo commit.
