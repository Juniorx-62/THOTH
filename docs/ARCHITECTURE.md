# Arquitetura

## Visão geral

```
┌──────────────────────────────── routes/ (TanStack Start) ────────────────────────────────┐
│  rotas: loader, head e o componente da página, que vem de features/                     │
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

1. **Catálogo** (`src/catalog`): conteúdo que é *código*. São componentes, Orthos UI, animações, modelos de tela e exemplos, versionados no repositório e organizados em *registries* tipados. Nada fica espalhado pelas páginas: as páginas que mostram prévias acessam o catálogo por `src/catalog/index.ts` (`getComponent`, `componentsInCategory`, `recentlyAdded` …); as que só precisam de nomes, descrições e contagens leem o [índice leve](#índice-leve-do-catálogo).
2. **Dados do usuário** (`src/data`): favoritos, histórico, referências, imagens, snippets, token sets e preferências. Ficam persistidos localmente.

## Regras de dependência

As pastas de `src/` dependem umas das outras numa direção só. `npm run check:deps` confere as regras (e a ausência de ciclos) a cada `npm run verify`:

1. `lib/` não importa nada de `src/` fora de `lib/`.
2. `data/` importa só `data/`, `lib/` e `brand/`.
3. `catalog/` não importa `features/`, `components/`, `data/` nem `routes/`.
4. Arquivos copiáveis do catálogo (componentes, telas, efeitos interativos) importam só arquivos relativos do catálogo e os pacotes `react`, `react-dom`, `motion` e `@hugeicons/*`. Definições e registries podem usar `lib/`.
5. `components/ui`, `code`, `preview` e `brand` não importam `features/` nem `routes/` (podem ler `data/`, que fica abaixo). `components/app` é a casca do app e pode compor `features/`.
6. Uma funcionalidade pode usar outra, sem ciclos. Infraestrutura que várias usam sai das funcionalidades: o verificador de acessibilidade está em `lib/a11y-check.ts` e o sandbox em `features/sandbox/`.
7. Nada importa `routes/`, exceto o `routeTree.gen.ts` gerado.

As rotas ficam com o que é de rota (`loader`, `head`, `validateSearch`) e o componente da página; a interface que só a página usa pode morar nela, e vai para `features/` quando for reaproveitada ou passar de cerca de 250 linhas.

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

Se outra aba, numa versão antiga, impede a atualização do banco (`onblocked`), a página fica na memória e avisa por quê, em vez de passar a gravar no localStorage (o que dividiria os dados em dois lugares). Uma versão nova do banco aberta em outra aba fecha esta conexão (`onversionchange`) e pede para recarregar.

O status aparece em Configurações (seção de dados).

### Stores (`src/data/store.ts`)

`createPersistentStore({ key, version, initial, migrate })` cria uma store reativa:

- estado em memória + `useSyncExternalStore` (SSR-safe: o servidor sempre vê `status: 'loading'` e os valores iniciais, então não há divergência na hidratação);
- hidrata do driver na primeira assinatura (ou na primeira escrita, se nada assinou ainda) e escreve no driver com debounce (120 ms);
- toda escrita ainda não gravada fica numa fila e é reaplicada **sobre** o valor salvo sempre que ele é lido: na primeira carga (uma visita registrada ao abrir a página, uma cópia restaurada numa store que ninguém abriu) e ao recarregar porque outra aba gravou. Nenhuma das duas abas perde a sua alteração;
- `flush()` grava na hora o que espera o debounce; fechar ou esconder a página chama `flush()` em todas as stores;
- `accept(dados, versão)` lê um valor vindo de fora (a cópia de segurança) pelo mesmo `migrate`;
- usa um envelope versionado `{ v, data, updatedAt }`, e `migrate` cuida de mudanças de schema;
- sincroniza entre abas via `BroadcastChannel('thoth-sync')`;
- erros (cota cheia, storage bloqueado) viram toasts pelo `dataEvents`, sem que a camada de dados importe a UI;
- o tema também é copiado para `localStorage` (`thoth:theme-preference`), onde o script de inicialização o lê antes do React carregar. Restaurar e apagar tudo mantêm essa cópia em dia.

### Versões e cópia de segurança

Há três níveis de versão, cada um com o seu caminho de migração:

| Nível | Onde | Como muda |
| --- | --- | --- |
| Banco | `DB_VERSION` em `persistence/indexeddb.ts` (hoje 1) | `onupgradeneeded` cria o que faltar; outras abas são avisadas |
| Store | `version` + `migrate` em cada `stores/<domínio>.ts` | `migrate(dados, versãoAntiga)` devolve o formato novo, descarta entradas inválidas ou `undefined` |
| Cópia de segurança | `version` em `backup.ts` (hoje 2) | cada store vai com a sua versão (`{ v, data }`); arquivos da versão 1 (só dados) continuam sendo lidos |

`restoreBackup` confere o arquivo inteiro antes de aplicar qualquer parte: cada store passa pelo seu `migrate` (`accept`), os anexos precisam ser imagens embutidas (`data:image/…`) e, se alguma parte estiver danificada, nada muda. Ela só resolve depois de tudo gravado (`flush`). Os testes de `src/data/*.test.ts` cobrem esses casos.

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
| `kit/index.tsx`, `kit/$kitId.tsx` | `/kit`, `/kit/:id` | Orthos UI; `?group=&q=` |
| `playground/index.tsx`, `playground/$componentId.tsx` | `/playground` → redirect | Área de testes, aba Propriedades (as abas ficam em `features/code-playground/TestAreaModes.tsx`); `?props=` guarda as propriedades alteradas e `?w=&h=` o tamanho da prévia, então o link reabre a mesma configuração. O inspetor fica em `src/features/inspector/` |
| `animations/index.tsx`, `animations/$animationId.tsx` | `/animations` | `?category=` |
| `design-system.tsx` | `/design-system` | `?tab=colors\|typography\|spacing\|appearance` |
| `layouts/index.tsx`, `layouts/$layoutId.tsx` | `/layouts` | |
| `code.tsx` + `code.lazy.tsx` | `/code` | Segunda aba da Área de testes (ADR 0021). `?component=` (com `?props=`) / `?kit=` / `?example=` / `?new=1`; o editor fica no chunk lazy |
| `inspiration.tsx` | `/inspiration` | `?ref=` abre o drawer; `?new=1` abre o formulário |
| `favorites.tsx`, `settings.tsx` | | |

Rotas dinâmicas usam `loader` (404 real via `notFound()` para ids inexistentes) e devolvem `crumb`. O breadcrumb do header combina `staticData.trail` com o `crumb`. Os `loader` e os `head` ficam no pacote de entrada (só o componente é separado por rota), então leem o [índice leve](#índice-leve-do-catálogo), nunca o catálogo inteiro.

### Servidor

| Arquivo | O que faz |
| --- | --- |
| `src/start.ts` | Middleware de requisição: cache de borda só para HTML 200 (`s-maxage=86400`), proteção CSRF das server functions e os cabeçalhos `X-Content-Type-Options`, `Referrer-Policy` e `X-Frame-Options` em toda página. Não há `Content-Security-Policy`, de propósito ([DECISIONS/0004](DECISIONS/0004-sandbox-sem-same-origin.md)) |
| `routes/sitemap[.]xml.ts`, `robots[.]txt.ts`, `llms[.]txt.ts` | Rotas de servidor geradas a partir do catálogo ([SEO.md](SEO.md)) |
| `features/seo/page-heads.ts` | Título, descrição, canonical, Open Graph e JSON-LD de cada página |

## UI kit e o catálogo

Os componentes do catálogo (`src/catalog/components/*/*.tsx`) são **o próprio UI kit do app**: `src/components/ui/index.ts` reexporta 23 deles. Isso significa que:

- o código exibido na biblioteca é exatamente o que roda no app, nesses componentes. O app também tem primitivas próprias, que não estão no catálogo porque dependem dele: `components/ui/Badge.tsx` e `Kbd.tsx` (atalhos que mudam entre Mac e Windows depois da hidratação), `components/code/CodeBlock.tsx` (realce com o Lezer do editor) e `components/app/CommandPalette.tsx` (a busca do app). As peças de mesmo nome no catálogo são para levar a outros projetos;
- cada arquivo importa só `react`, `react-dom` (portais, nos flutuantes), `@hugeicons/react`, `@hugeicons/core-free-icons`, `motion/react` e arquivos do próprio catálogo (`../_shared/floating`, `../dialog/Dialog`…). Para levar um componente a outro projeto, a [camada de exportação](#exportação-react-html-e-markdown-para-ia) segue esses imports e entrega todos os arquivos, nas pastas certas, com o tema;
- as dependências mostradas são detectadas lendo os imports reais (`lib/code/dependencies.ts`).

`definition.tsx` contém os metadados do catálogo: descrição, categoria, tags, a lista `files` (`{ name, path }`, com `path` relativo a `src/catalog`; o texto é carregado sob demanda por `catalog/sources.ts`), schema de controles, variantes, estados, gerador de snippet, referência e notas de acessibilidade. `files` lista todos os arquivos do catálogo que o componente importa, porque o Editor de código só recebe esses (`check:catalog` confere). Nos primeiros lotes, componentes parecidos dividem um `definition.tsx` (por exemplo, `alert` e `avatar` em `badge/definition.tsx`); componentes novos têm o seu, na própria pasta.

### Índice leve do catálogo

`src/catalog/catalog-index.json` guarda nome, descrição, categoria, etiquetas e data de cada componente, animação, tela e exemplo, sem prévias nem código. Ele é **gerado** a partir dos registries (`npm run catalog:index`), e `npm run check:catalog` falha quando fica desatualizado. O menu lateral, a busca global, os `head` e os `loader` das rotas, os favoritos e o histórico leem esse índice (`src/catalog/catalog-index.ts`). Assim, páginas que não mostram prévias (Configurações, Inspirações, Favoritos, Sistema de design) baixam cerca de 68 KB em vez do catálogo inteiro (cerca de 1,3 MB).

## Orthos UI

Componentes em HTML, CSS e JavaScript puro (biblioteca Orthos UI), trazidos por `scripts/import-orthos.mjs`:

```
orthos-ui (só leitura) ──kit:import──► public/kit/orthos.{css,js} + fotos      (servidos como arquivos)
                                     └► src/catalog/kit/items.json            (lista leve, no bundle)
                                     └► src/catalog/kit/data/<id>.json        (detalhe, carregado sob demanda)
```

- O detalhe guarda o Markdown que o próprio site do Orthos UI gera para cada componente. `loadKitDetail` separa dele o HTML, o CSS e o JS recortados, o script da demo e a moldura do site; nada é duplicado no repositório.
- A prévia (`features/kit/KitFrame.tsx`) é um `<iframe srcdoc>` com a biblioteca inteira, para que os estilos e scripts globais do kit nunca toquem o THOTH. É **isolamento de estilo, não de segurança**: o iframe não tem `sandbox` e é da mesma origem, porque o app lê o `contentDocument` para medir a altura e trocar o tema. Por isso só `kit:import` alimenta o `KitFrame`; código de quem usa o THOTH vai sempre para o sandbox do editor ([DECISIONS/0005](DECISIONS/0005-kit-html-em-srcdoc.md)). A altura acompanha o conteúdo e o tema muda sem recarregar. As URLs da biblioteca e das fotos são absolutas a partir da raiz (`/kit/…`), porque o leitor antecipado do Chrome resolve URLs de `srcdoc` pela página pai e ignora o `<base>`.
- As miniaturas (`public/kit/thumbs`) são fotos reais das demos, nos dois temas, geradas por `kit:thumbs`. Itens animados (grupo Movimento e carregadores) trocam a foto pela demo ao vivo enquanto o cartão está na tela. Os que reagem ao ponteiro (lista `GESTURES` em `features/kit/KitParts.tsx`) recebem o mouse sob o cursor, como nos cartões das Animações; com movimento reduzido, todos mostram a foto.

## Inspetor

A Área de testes e a página de cada componente têm um inspetor no estilo do DevTools (`src/features/inspector/`): `overlay-engine.ts` desenha medidas, distâncias e a caixa (margem, borda, espaço interno) sobre a prévia; `controller.ts` guarda a seleção e as edições; `describe.ts` lê cores, contraste e nome acessível (com `lib/a11y-check.ts`); `InspectorPanel.tsx` e `fields.tsx` editam por arraste ou digitação, e **Copiar CSS** gera o CSS das alterações. O campo numérico de arrastar (`components/preview/ScrubInput.tsx`) é o mesmo do painel de propriedades.

## Exportação: React, HTML e Markdown para IA

Cada componente, item do Orthos UI, animação e modelo de tela pode sair do THOTH em **React** ou em **HTML**, ou virar uma **especificação em Markdown** para uma IA implementar no projeto de destino. Tudo é montado sob demanda a partir do que o catálogo já tem; não há uma segunda cópia do código.

```
src/features/export/
  types.ts         ExportImplementation (arquivos, mídia, dependências, passos, portabilidade) | Unavailable (motivo)
  index.ts         loadExport({ kind, id }, { props, params }) → { react, html }   (carregado sob demanda)
  build.ts         um montador por tipo e formato
  graph.ts         segue os imports relativos dos arquivos do catálogo (fecho transitivo)
  theme.ts         thoth-theme.css: tokens + src/styles/catalog.css, para Tailwind 4
  project.ts       o projeto pronto em volta (Vite + React + TS, ou página HTML)
  counterparts.ts  a única tabela feita à mão: componente React ↔ item do Orthos UI
  spec-html.ts     animações fromSpec → CSS (quadros-chave, :hover, :active, mola em linear())
  markdown.ts      especificação para IA, com perfis por tipo de recurso
  check.ts         "Validar agora": roda a exportação no sandbox, como projeto limpo
  report.json      resultado de scripts/check-exports.mjs (gerado)
  use-export.ts · ExportPanel.tsx · ExportDetails.tsx   estado e interface
```

### O que cada formato entrega

| Recurso | React | HTML |
| --- | --- | --- |
| Componente | Os arquivos reais com as pastas (`src/components/combobox/Combobox.tsx`, `src/components/_shared/floating.ts`), `thoth-theme.css`, "Como usar" com as propriedades atuais e o `App.tsx` de exemplo | O equivalente do Orthos UI, quando existe (`counterparts.ts`), marcado como **equivalente, não idêntico**; senão, indisponível com o motivo |
| Item do Orthos UI | Invólucro: o mesmo HTML, CSS e JS montados pelo React e iniciados por `Orthos.init` | Nativo: HTML, CSS e JS isolados, página pronta e arquivo único |
| Animação | Módulo completo; elemento `<motion.x>` vira componente com `children`; CSS com exemplo em JSX. Trechos que dependem do componente onde entram ficam indisponíveis (o trecho continua visível) | As animações em CSS (com a marcação de `html` na definição) e as `fromSpec`, cujo CSS é **gerado** dos mesmos valores (`spec-html.ts`); as demais de Motion para React ficam indisponíveis até ganharem porte (decisão 0027) |
| Modelo de tela | A tela e todos os componentes que ela importa, o tema e o exemplo | A tela pronta do Orthos UI equivalente (painel, entrada, pagamento, preços, erro); senão, indisponível |

O `.zip` traz o projeto pronto para rodar (`package.json` com só as dependências declaradas, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/index.css` e as fotos de exemplo, baixadas do próprio THOTH). É o mesmo projeto que a validação compila.

### Relação com a peça (decisão 0027)

Cada formato diz como o código se relaciona com a peça (`relation` em `types.ts`), no selo do painel de código, no aviso acima dos arquivos e no `report.json`:

| Relação | Selo | Quando |
| --- | --- | --- |
| `native` | (nenhum) | Escrito para a tecnologia, inclusive os portes à mão do THOTH |
| `generated` | Gerado | Derivado da mesma fonte declarativa que o outro formato (`fromSpec` → CSS) |
| `wrapper` | Invólucro | O Orthos UI montado pelo React |
| `counterpart` | Equivalente | A peça do Orthos UI com o mesmo padrão (`counterparts.ts`) |
| `static` | Estático | Estrutura e visual no estado inicial, sem comportamento |

`npm run export:coverage` conta "HTML completo" (native, generated, counterpart) separado de "HTML estático". O `check-exports` grava a relação em cada resultado e a atualiza nos resultados mantidos de uma execução parcial.

Nas animações, o `check-exports` também confere o **movimento reduzido**: com `prefers-reduced-motion: reduce`, 500 ms depois de abrir, nenhuma animação de transform rodando (Web Animations, CSS) e nenhum elemento com o transform mudando entre duas amostras (Motion e requestAnimationFrame escrevem o estilo).

### Portabilidade

Calculada pelo montador, nunca escrita à mão:

| Classe | Quando |
| --- | --- |
| Portátil | Não precisa de nada além dos arquivos (Orthos UI, animações em CSS) |
| Portátil com dependências | Precisa dos pacotes npm e dos arquivos declarados (componentes React: Tailwind 4 + `thoth-theme.css`) |
| Adaptável | Funciona, mas usa fotos de exemplo ou precisa de marcação/valores do projeto |
| Não portátil | Algum import não tem arquivo (o grafo não achou); hoje nenhum recurso cai aqui |

### O tema exportado (`thoth-theme.css`)

Os componentes usam classes de token (`bg-surface`, `text-fg`, `h-control-md`, `inscription`, `animate-scale-in`) que um Tailwind 4 padrão não gera. `theme.ts` monta um arquivo a partir de `brand/tokens/*.css` e de `src/styles/catalog.css` (variantes, animações, utilitários e base da página que os componentes usam; o `app.css` importa o mesmo arquivo, então os dois nunca divergem). Os `--color-*: initial` do app ficam de fora: o tema **acrescenta** as cores do THOTH sem apagar as do projeto. Os nomes que os dois têm (`text-sm`, `rounded-lg`, `shadow-md`, `font-sans`) passam a valer como no THOTH, e o painel avisa.

### Barra de ações, "Copiar para IA" e a aba "Prompt para IA"

Toda página de peça (componente React, Orthos UI, animação e modelo de tela) tem a **mesma barra de ações**, `src/features/library/PieceActions.tsx`, com os mesmos nomes e na mesma ordem: **Pegar o código** (vai ao painel de código, `#codigo`), **Copiar para IA**, **Testar** (Área de testes nos componentes, editor no Orthos UI, painel Ajustes nas animações, tela cheia nos modelos de tela), favoritar e o menu **…** (prompt completo, bancada e comparar nos componentes, reportar problema).

O prompt tem dois tamanhos, gerados por `exportMarkdown(bundle, { size })`:
- **Resumo** (`size: 'short'`, o que "Copiar para IA" copia): objetivo, estrutura, comportamento, propriedades, dependências e a lista de arquivos, sem código, dizendo o tamanho do completo. Fica entre 2 e 4 mil caracteres.
- **Completo** (`size: 'full'`, o padrão da função): a especificação inteira com o código de referência. O de uma tela passa de 100 mil caracteres; fica no menu "…" e na aba.

A aba **Prompt para IA** do painel de código mostra os dois (Resumo e "Completo, com o código"), com o tamanho, e copia o que estiver aberto. O destino (React ou HTML) segue a aba React/HTML escolhida. Fora das páginas de peça, a Área de testes usa `CopyPrompt.tsx` com o resumo e o **Estúdio** usa `studio-prompt.ts`.

`scripts/check-prompts.mjs` gera e confere o texto de todos os itens nos dois tamanhos (seções obrigatórias, nenhum placeholder, nenhum caminho local; o resumo sem código e com até 12 mil caracteres); `--dump=pasta` grava os textos para leitura.

### Conteúdo do prompt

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

- **Portão antes do push** (`npm run verify`, menos de um minuto): tipos, testes, regras de dependência, marca e catálogo. Os detalhes de cada verificação, o que cobrem e quando rodar estão em [TESTING.md](TESTING.md).
- **Acessibilidade na prévia** (`lib/a11y-check.ts`): a cada mudança no DOM da prévia, confere nomes de controles, rótulos de campos, `alt`, foco escondido em `aria-hidden`, `tabindex` positivo e ids repetidos. Não substitui um teste com leitor de tela.
- **Varredura de páginas** (`scripts/check-pages.mjs`): abre todas as rotas num Chrome sem janela (`scripts/lib/chrome.mjs`, cliente CDP sem dependências), no desktop e no celular, e aponta erros no console e conteúdo mais largo que a tela.

## Tokens e temas

```
brand/tokens/source.ts ──(npm run brand)──► colors.css · typography.css · design-tokens.css   (CSS puro)
                                         └► tailwind.css (@theme: registra os utilitários)
                                         └► tokens.json · cores do manifest.webmanifest
```

- Os nomes seguem os namespaces do Tailwind 4 (`--color-*`, `--text-*`, `--radius-*`, `--shadow-*`, `--spacing`). Os utilitários referenciam variáveis, então **sobrescrever uma variável numa subárvore muda tudo dentro dela**. É assim que:
  - `[data-theme='light']` cria um preview claro dentro do app escuro;
  - o Sistema de design aplica um token set inteiro como `style` inline no canvas.
- A paleta padrão do Tailwind é removida (`--color-*: initial`): só existem cores da marca.
- Os gerados não são editados à mão: `npm run check:brand` (parte do `verify`) falha quando um deles diverge da fonte. A cor do navegador (`theme-color`), a pintura antes do React e a imagem de compartilhamento também leem `colors` de `source.ts`.

## Editor de código: isolamento

O sandbox fica em `features/sandbox/sandbox.ts`, usado pelo Editor de código e pelo "Validar agora" (`features/export/check.ts`). Os atributos de cada iframe estão em constantes nomeadas: `SANDBOX_PLAYGROUND` (`allow-scripts allow-modals`) e `SANDBOX_VALIDATION` (`allow-scripts`).

- `<iframe sandbox="allow-scripts allow-modals" srcdoc=…>` **sem** `allow-same-origin`: o código roda numa origem opaca, sem acesso ao DOM, cookies, localStorage ou IndexedDB do THOTH.
- A saída volta só via `postMessage`. O app aceita mensagens apenas se `event.source === iframe.contentWindow` e se tiverem a marca `__thoth`.
- React/TSX: o sucrase transpila para CommonJS no app (com erros de compilação mostrados com linha e coluna). No iframe, um `require` mínimo resolve arquivos locais e módulos ESM de esm.sh (versões fixadas nas mesmas que o THOTH usa).
- HTML/CSS/JS: documento composto com os tokens como CSS vars; funciona offline.

## Movimento e acessibilidade

- `PreferencesProvider` resolve tema e movimento (`system` / `reduce` / `full`), define `data-theme` e `data-motion` no `<html>` e configura `MotionConfig`.
- Com `data-motion="reduce"`, um bloco CSS zera transições e animações, **exceto** em `[data-allow-motion]`. A página de cada animação só liga essa exceção depois que o usuário aperta Reproduzir.
- Na lista de animações, cada cartão toca a demo quando entra na tela (`IntersectionObserver`) e repete enquanto o mouse está em cima. Demos de mouse, clique, arraste e rolagem ficam interativas sob o cursor, e também as automáticas que declaram `gestures` (um letreiro que se arrasta); as outras ficam inertes sob o link do cartão (regra em [ADDING_CONTENT.md](ADDING_CONTENT.md#regra-se-a-demo-reage-ao-mouse-ela-reage-também-no-cartão-da-lista)). Com movimento reduzido, nada toca sozinho.
- Overlays usam `<dialog>` nativo (foco preso, fundo inerte, Esc). Menus, listbox, tabs e combobox seguem os padrões WAI-ARIA APG.

## Performance

- O editor (CodeMirror) e o transpilador (sucrase) ficam fora do bundle principal (`code.lazy.tsx` + `import('sucrase')`).
- Os highlights são memorizados por bloco, e a busca percorre o índice leve sem estrutura extra (< 1 ms).
- Páginas sem prévias não baixam o catálogo (veja o [índice leve](#índice-leve-do-catálogo)); nas listas, as prévias só montam perto da tela (`components/preview/LazyMount.tsx`).
- As imagens são reduzidas no upload (máx. 1600 px, WebP 0,86) e servidas como object URLs revogadas ao desmontar.
