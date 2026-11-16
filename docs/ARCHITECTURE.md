# Arquitetura

## Visão geral

```
┌──────────────────────────────── routes/ (TanStack Start) ────────────────────────────────┐
│  páginas finas: leem o catálogo e as stores, compõem features/                           │
└───────────────┬──────────────────────────────┬───────────────────────────┬───────────────┘
                │                              │                           │
        features/<módulo>              components/ (app, ui,         lib/ (busca, cor,
        lógica + partes do módulo       code, preview, brand)        hotkeys, código)
                │                              │
     ┌──────────┴───────────┐        ┌─────────┴─────────┐
     │ catalog/ (estático)  │        │ data/ (do usuário) │
     │ registries + código  │        │ stores → driver    │
     └──────────────────────┘        └─────────┬─────────┘
                                               │
                                IndexedDB → localStorage → memória
```

Há duas fontes de dados, e elas não se misturam:

1. **Catálogo** (`src/catalog`): conteúdo que é *código*. São componentes, Kit HTML, animações, modelos de tela e exemplos, versionados no repositório e organizados em *registries* tipados. Nada fica espalhado pelas páginas: as páginas acessam o catálogo por `src/catalog/index.ts` (`getComponent`, `componentsInCategory`, `recentlyAdded` …).
2. **Dados do usuário** (`src/data`): favoritos, histórico, referências, imagens, snippets, token sets e preferências. Ficam persistidos localmente.

## Camada de dados

### Drivers (`src/data/persistence`)

```ts
interface PersistenceDriver {
  get<T>(key): Promise<T | undefined>
  set<T>(key, value): Promise<void>
  delete(key): Promise<void>
  keys(): Promise<string[]>
}
interface AssetStore { put(id, blob); get(id); delete(id); keys() }
```

`getBackend()` escolhe, uma vez por página, o melhor driver disponível:

| Ordem | Driver | Observação |
| --- | --- | --- |
| 1 | IndexedDB (`thoth` → stores `kv`, `assets`) | Padrão; guarda os blobs das imagens |
| 2 | localStorage | Sem imagens (`degraded`) |
| 3 | Memória | Nada persiste; o app avisa com um toast |

O status aparece no rodapé da sidebar e em Settings.

### Stores (`src/data/store.ts`)

`createPersistentStore({ key, version, initial, migrate })` cria uma store reativa:

- estado em memória + `useSyncExternalStore` (SSR-safe: o servidor sempre vê `status: 'loading'` e os valores iniciais, então não há divergência na hidratação);
- hidrata do driver na primeira assinatura e escreve no driver com debounce (120 ms);
- usa um envelope versionado `{ v, data, updatedAt }`, e `migrate` cuida de mudanças de schema;
- sincroniza entre abas via `BroadcastChannel('thoth-sync')`;
- erros (cota cheia, storage bloqueado) viram toasts pelo `dataEvents`, sem que a camada de dados importe a UI.

Cada domínio expõe uma **API de repositório**, e é só ela que a UI chama:

| Store | API |
| --- | --- |
| `favorites` | `toggleFavorite`, `useIsFavorite`, `removeFavoritesFor` |
| `history` | `recordView`, `clearHistory` |
| `references` | `createReference`, `updateReference`, `deleteReference`, `storeReferenceImage`, `useAssetUrl` |
| `settings` | `updateSettings`, `useSettings` |
| `snippets` | `saveDraft`, `saveSnippet`, `deleteSnippet` |
| `token-sets` | `duplicateTokenSet`, `updateTokenSet`, `importTokenSet`, `setActiveTokenSet` |

### Backend futuro

Para trocar o local-first por um servidor, sem reescrever a UI:

1. Implemente `PersistenceDriver` com `fetch` (`GET/PUT /api/kv/:key`) e `AssetStore` com upload (`PUT /api/assets/:id`).
2. Retorne-os em `getBackend()`.
3. Para domínios que precisarem de consultas no servidor (ex.: busca de referências), substitua o corpo das funções do repositório em `stores/<domínio>.ts`. As assinaturas continuam as mesmas.

O catálogo pode virar uma API alterando apenas `src/catalog/index.ts`.

## Rotas

TanStack Start, com file routes em `src/routes` (`routeTree.gen.ts` é gerado automaticamente).

| Arquivo | Rota | Detalhes |
| --- | --- | --- |
| `__root.tsx` | — | Documento HTML, `<head>`, script de tema sem flash, `AppShell` |
| `index.tsx` | `/` | Início: o que é o THOTH, como funciona, vitrine ao vivo e o espaço pessoal |
| `components/index.tsx`, `components/$componentId.tsx` | `/components`, `/components/:id` | `?category=&q=` validados |
| `kit/index.tsx`, `kit/$kitId.tsx` | `/kit`, `/kit/:id` | Kit HTML; `?group=&q=` |
| `playground/index.tsx`, `playground/$componentId.tsx` | `/playground` → redirect | Área de testes; `?props=` guarda as propriedades alteradas e `?w=&h=` o tamanho da prévia, então o link reabre a mesma configuração. O inspetor fica em `src/features/inspector/` |
| `animations/index.tsx`, `animations/$animationId.tsx` | `/animations` | `?category=` |
| `design-system.tsx` | `/design-system` | `?tab=colors\|typography\|spacing\|appearance` |
| `layouts/index.tsx`, `layouts/$layoutId.tsx` | `/layouts` | |
| `code.tsx` + `code.lazy.tsx` | `/code` | `?component=` / `?kit=` / `?example=` / `?new=1`; o editor fica no chunk lazy |
| `inspiration.tsx` | `/inspiration` | `?ref=` abre o drawer; `?new=1` abre o formulário |
| `favorites.tsx`, `settings.tsx` | | |

Rotas dinâmicas usam `loader` (404 real via `notFound()` para ids inexistentes) e devolvem `crumb`. O breadcrumb do header combina `staticData.trail` com o `crumb`.

## UI kit e o catálogo

Os componentes do catálogo (`src/catalog/components/*/*.tsx`) são **o próprio UI kit do app**: `src/components/ui/index.ts` os reexporta. Isso significa que:

- o código exibido na biblioteca é exatamente o que roda no app;
- cada arquivo é autocontido (importa só `react`, `@hugeicons/react`, `@hugeicons/core-free-icons`, `motion/react` e, nos flutuantes, `../_shared/floating`), então pode ser copiado para outro projeto;
- as dependências mostradas são detectadas lendo os imports reais (`lib/code/dependencies.ts`).

`definition.tsx` contém apenas os metadados do catálogo: descrição, categoria, tags, schema de controles, variantes, estados, gerador de snippet, referência e notas de acessibilidade.

## Kit HTML

Componentes em HTML, CSS e JavaScript puro (biblioteca Orthos UI), trazidos por `scripts/import-orthos.mjs`:

```
orthos-ui (só leitura) ──kit:import──► public/kit/orthos.{css,js} + fotos      (servidos como arquivos)
                                     └► src/catalog/kit/items.json            (lista leve, no bundle)
                                     └► src/catalog/kit/data/<id>.json        (detalhe, carregado sob demanda)
```

- O detalhe guarda o Markdown que o próprio site do Orthos UI gera para cada componente. `loadKitDetail` separa dele o HTML, o CSS e o JS recortados, o script da demo e a moldura do site; nada é duplicado no repositório.
- A prévia (`features/kit/KitFrame.tsx`) é um `<iframe srcdoc>` com a biblioteca inteira, para que os estilos e scripts globais do kit nunca toquem o THOTH. A altura acompanha o conteúdo e o tema muda sem recarregar. As URLs da biblioteca e das fotos são absolutas a partir da raiz (`/kit/…`), porque o leitor antecipado do Chrome resolve URLs de `srcdoc` pela página pai e ignora o `<base>`.
- As miniaturas (`public/kit/thumbs`) são fotos reais das demos, nos dois temas, geradas por `kit:thumbs`. Itens animados (grupo Movimento e carregadores) trocam a foto pela demo ao vivo enquanto o cartão está na tela.

## Verificação automática

- **Acessibilidade na prévia** (`features/library/a11y-check.ts`): a cada mudança no DOM da prévia, confere nomes de controles, rótulos de campos, `alt`, foco escondido em `aria-hidden`, `tabindex` positivo e ids repetidos. Não substitui um teste com leitor de tela.
- **Varredura de páginas** (`scripts/check-pages.mjs`): abre todas as rotas num Chrome sem janela (`scripts/lib/chrome.mjs`, cliente CDP sem dependências), no desktop e no celular, e aponta erros no console e conteúdo mais largo que a tela.

## Tokens e temas

```
brand/tokens/source.ts ──(bun run brand)──► colors.css · typography.css · design-tokens.css   (CSS puro)
                                         └► tailwind.css (@theme: registra os utilitários)
                                         └► tokens.json
```

- Os nomes seguem os namespaces do Tailwind 4 (`--color-*`, `--text-*`, `--radius-*`, `--shadow-*`, `--spacing`). Os utilitários referenciam variáveis, então **sobrescrever uma variável numa subárvore muda tudo dentro dela**. É assim que:
  - `[data-theme='light']` cria um preview claro dentro do app escuro;
  - o Sistema de design aplica um token set inteiro como `style` inline no canvas.
- A paleta padrão do Tailwind é removida (`--color-*: initial`): só existem cores da marca.

## Editor de código: isolamento

- `<iframe sandbox="allow-scripts allow-modals" srcdoc=…>` **sem** `allow-same-origin`: o código roda numa origem opaca, sem acesso ao DOM, cookies, localStorage ou IndexedDB do THOTH.
- A saída volta só via `postMessage`. O app aceita mensagens apenas se `event.source === iframe.contentWindow` e se tiverem a marca `__thoth`.
- React/TSX: o sucrase transpila para CommonJS no app (com erros de compilação mostrados com linha e coluna). No iframe, um `require` mínimo resolve arquivos locais e módulos ESM de esm.sh (versões fixadas nas mesmas que o THOTH usa).
- HTML/CSS/JS: documento composto com os tokens como CSS vars; funciona offline.

## Movimento e acessibilidade

- `PreferencesProvider` resolve tema e movimento (`system` / `reduce` / `full`), define `data-theme` e `data-motion` no `<html>` e configura `MotionConfig`.
- Com `data-motion="reduce"`, um bloco CSS zera transições e animações, **exceto** em `[data-allow-motion]`. A página de cada animação só liga essa exceção depois que o usuário aperta Reproduzir.
- Na lista de animações, cada cartão toca a demo quando entra na tela (`IntersectionObserver`) e repete enquanto o mouse está em cima; demos de mouse, clique e rolagem ficam interativas sob o cursor. Com movimento reduzido, nada toca sozinho.
- Overlays usam `<dialog>` nativo (foco preso, fundo inerte, Esc). Menus, listbox, tabs e combobox seguem os padrões WAI-ARIA APG.

## Performance

- O editor (CodeMirror) e o transpilador (sucrase) ficam fora do bundle principal (`code.lazy.tsx` + `import('sucrase')`).
- Os highlights são memorizados por bloco, e a busca percorre o catálogo sem índice (< 1 ms).
- As imagens são reduzidas no upload (máx. 1600 px, WebP 0,86) e servidas como object URLs revogadas ao desmontar.
