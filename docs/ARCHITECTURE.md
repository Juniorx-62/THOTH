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

O status aparece em Configurações (seção de dados).

### Stores (`src/data/store.ts`)

`createPersistentStore({ key, version, initial, migrate })` cria uma store reativa:

- estado em memória + `useSyncExternalStore` (SSR-safe: o servidor sempre vê `status: 'loading'` e os valores iniciais, então não há divergência na hidratação);
- hidrata do driver na primeira assinatura (ou na primeira escrita, se nada assinou ainda) e escreve no driver com debounce (120 ms);
- escritas feitas antes de a carga terminar (registrar uma visita ao abrir a página, restaurar uma cópia de segurança) entram numa fila e são reaplicadas **sobre** o valor salvo, nunca no lugar dele;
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
- cada arquivo importa só `react`, `@hugeicons/react`, `@hugeicons/core-free-icons`, `motion/react` e arquivos do próprio catálogo (`../_shared/floating`, `../dialog/Dialog`…). Para levar um componente a outro projeto, a [camada de exportação](#exportação-react-html-e-markdown-para-ia) segue esses imports e entrega todos os arquivos, nas pastas certas, com o tema;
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

## Exportação: React, HTML e Markdown para IA

Cada componente, item do Kit HTML, animação e modelo de tela pode sair do THOTH em **React** ou em **HTML**, ou virar uma **especificação em Markdown** para uma IA implementar no projeto de destino. Tudo é montado sob demanda a partir do que o catálogo já tem; não há uma segunda cópia do código.

```
src/features/export/
  types.ts         ExportImplementation (arquivos, mídia, dependências, passos, portabilidade) | Unavailable (motivo)
  index.ts         loadExport({ kind, id }, { props, params }) → { react, html }   (carregado sob demanda)
  build.ts         um montador por tipo e formato
  graph.ts         segue os imports relativos dos arquivos do catálogo (fecho transitivo)
  theme.ts         thoth-theme.css: tokens + src/styles/catalog.css, para Tailwind 4
  project.ts       o projeto pronto em volta (Vite + React + TS, ou página HTML)
  counterparts.ts  a única tabela feita à mão: componente React ↔ item do Kit HTML
  markdown.ts      especificação para IA, com perfis por tipo de recurso
  check.ts         "Validar agora": roda a exportação no sandbox, como projeto limpo
  report.json      resultado de scripts/check-exports.mjs (gerado)
  use-export.ts · ExportPanel.tsx · ExportDetails.tsx   estado e interface
```

### O que cada formato entrega

| Recurso | React | HTML |
| --- | --- | --- |
| Componente | Os arquivos reais com as pastas (`src/components/combobox/Combobox.tsx`, `src/components/_shared/floating.ts`), `thoth-theme.css`, "Como usar" com as propriedades atuais e o `App.tsx` de exemplo | O equivalente do Kit HTML, quando existe (`counterparts.ts`), marcado como **equivalente, não idêntico**; senão, indisponível com o motivo |
| Item do Kit HTML | Invólucro: o mesmo HTML, CSS e JS montados pelo React e iniciados por `Orthos.init` | Nativo: HTML, CSS e JS isolados, página pronta e arquivo único |
| Animação | Módulo completo; elemento `<motion.x>` vira componente com `children`; CSS com exemplo em JSX. Trechos que dependem do componente onde entram ficam indisponíveis (o trecho continua visível) | Só as animações em CSS (com a marcação de `html` na definição); as de Motion para React ficam indisponíveis |
| Modelo de tela | A tela e todos os componentes que ela importa, o tema e o exemplo | A tela pronta do Kit HTML equivalente (painel, entrada, pagamento, preços, erro); senão, indisponível |

O `.zip` traz o projeto pronto para rodar (`package.json` com só as dependências declaradas, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/index.css` e as fotos de exemplo, baixadas do próprio THOTH). É o mesmo projeto que a validação compila.

### Portabilidade

Calculada pelo montador, nunca escrita à mão:

| Classe | Quando |
| --- | --- |
| Portátil | Não precisa de nada além dos arquivos (Kit HTML, animações em CSS) |
| Portátil com dependências | Precisa dos pacotes npm e dos arquivos declarados (componentes React: Tailwind 4 + `thoth-theme.css`) |
| Adaptável | Funciona, mas usa fotos de exemplo ou precisa de marcação/valores do projeto |
| Não portátil | Algum import não tem arquivo (o grafo não achou); hoje nenhum recurso cai aqui |

### O tema exportado (`thoth-theme.css`)

Os componentes usam classes de token (`bg-surface`, `text-fg`, `h-control-md`, `inscription`, `animate-scale-in`) que um Tailwind 4 padrão não gera. `theme.ts` monta um arquivo a partir de `brand/tokens/*.css` e de `src/styles/catalog.css` (variantes, animações, utilitários e base da página que os componentes usam; o `app.css` importa o mesmo arquivo, então os dois nunca divergem). Os `--color-*: initial` do app ficam de fora: o tema **acrescenta** as cores do THOTH sem apagar as do projeto. Os nomes que os dois têm (`text-sm`, `rounded-lg`, `shadow-md`, `font-sans`) passam a valer como no THOTH, e o painel avisa.

### Markdown para IA

`exportMarkdown(bundle, { target })` escreve: objetivo, contexto visual (tabela de cores com os valores dos dois temas, lida das classes do código), tecnologia de destino (e se há implementação pronta, equivalente ou nenhuma), comportamento (variações, estados, guia do Kit, tempos e curva das animações), propriedades, responsividade, acessibilidade, dependências, o código de referência e as instruções de implementação. Um **perfil** por tipo de recurso (formulário, sobreposição, navegação, dados, gráfico, aviso, carregamento, ação, mídia, animação, tela) acrescenta o que aquele tipo precisa acertar. Sem implementação no destino, o código do outro formato entra como referência de comportamento.

### Validação

| | Script (`node scripts/check-exports.mjs`) | No app ("Validar agora") |
| --- | --- | --- |
| Onde roda | Projetos npm reais numa pasta temporária, Chrome sem janela | O sandbox do Editor de código (iframe sem `allow-same-origin`) |
| React | Um projeto por exportação; `npm install` só do que os projetos declaram; arquivos e imports; dependências declaradas; classes (o que o THOTH gera, o projeto exportado também gera); `tsc --noEmit` estrito; `vite build` | Só os arquivos exportados; imports pelo caminho real; só os pacotes do `package.json` (do esm.sh); Tailwind só com o `thoth-theme.css`; transpilação pelo sucrase (sem checar tipos) |
| HTML | Página só com os arquivos exportados | Igual, com CSS e JS embutidos no documento |
| Em execução | Renderiza, console, cliques nos controles, acessibilidade básica (`a11y-check.ts`), sem React e sem recursos externos (HTML), sem rolagem lateral em 375 px | Os mesmos |
| Resultado | `report.json` (versionado), mostrado em cada página | Na hora, sem gravar nada |

Status: **Aprovado** (portátil e sem falhas), **Aprovado com dependências** (sem falhas, com dependências declaradas) ou **Com problemas** (algum teste falhou; cada problema vem com o motivo e como resolver). O editor de código continua injetando o tema inteiro do THOTH, de propósito: ele é para experimentar; a validação é para provar que funciona fora.

### Um formato novo

1. Acrescente o formato em `ExportFormat` (`types.ts`) e no seletor (`ExportPanel.tsx`).
2. Escreva os montadores em `build.ts` (um por tipo de recurso; devolva `Unavailable` com o motivo quando não houver implementação) e, se for preciso, o projeto em volta em `project.ts`.
3. Ensine o script de validação a montar e rodar o projeto do formato (`scripts/check-exports.mjs`) e, se fizer sentido, o `check.ts`.
4. O Markdown já aceita qualquer `target` que tenha um rótulo em `TARGET` (`markdown.ts`).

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
